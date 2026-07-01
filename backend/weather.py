"""
Thin client around Open-Meteo's free APIs. No API key required for any of these.

Docs:
  Geocoding:   https://open-meteo.com/en/docs/geocoding-api
  Forecast:    https://open-meteo.com/en/docs/
  Historical:  https://open-meteo.com/en/docs/historical-weather-api
  Air quality: https://open-meteo.com/en/docs/air-quality-api
"""
from datetime import date, timedelta
from typing import Optional

import httpx
from fastapi import HTTPException

GEOCODE_URL = "https://geocoding-api.open-meteo.com/v1/search"
FORECAST_URL = "https://api.open-meteo.com/v1/forecast"
ARCHIVE_URL = "https://archive-api.open-meteo.com/v1/archive"
AIR_QUALITY_URL = "https://air-quality-api.open-meteo.com/v1/air-quality"

# WMO Weather interpretation codes -> (description, emoji)
WEATHER_CODES = {
    0: ("Clear sky", "☀️"),
    1: ("Mainly clear", "🌤️"),
    2: ("Partly cloudy", "⛅"),
    3: ("Overcast", "☁️"),
    45: ("Fog", "🌫️"),
    48: ("Depositing rime fog", "🌫️"),
    51: ("Light drizzle", "🌦️"),
    53: ("Moderate drizzle", "🌦️"),
    55: ("Dense drizzle", "🌧️"),
    56: ("Light freezing drizzle", "🌧️"),
    57: ("Dense freezing drizzle", "🌧️"),
    61: ("Slight rain", "🌦️"),
    63: ("Moderate rain", "🌧️"),
    65: ("Heavy rain", "🌧️"),
    66: ("Light freezing rain", "🌨️"),
    67: ("Heavy freezing rain", "🌨️"),
    71: ("Slight snow fall", "🌨️"),
    73: ("Moderate snow fall", "❄️"),
    75: ("Heavy snow fall", "❄️"),
    77: ("Snow grains", "❄️"),
    80: ("Slight rain showers", "🌦️"),
    81: ("Moderate rain showers", "🌧️"),
    82: ("Violent rain showers", "⛈️"),
    85: ("Slight snow showers", "🌨️"),
    86: ("Heavy snow showers", "❄️"),
    95: ("Thunderstorm", "⛈️"),
    96: ("Thunderstorm with slight hail", "⛈️"),
    99: ("Thunderstorm with heavy hail", "⛈️"),
}


def weather_code_description(code: Optional[int]) -> str:
    if code is None:
        return "Unknown"
    desc, emoji = WEATHER_CODES.get(code, ("Unknown", "❓"))
    return f"{emoji} {desc}"


def geocode(query: str, count: int = 5) -> list[dict]:
    """
    Resolve a free-text location (city, zip/postal code, landmark, etc.)
    into candidate lat/lon matches. Returns [] if nothing matches --
    callers should treat that as a 404 "location not found".
    """
    try:
        resp = httpx.get(
            GEOCODE_URL,
            params={
                "name": query,
                "count": count,
                "language": "en",
                "format": "json",
            },
            timeout=20,
        )
        resp.raise_for_status()
    except httpx.HTTPError as e:
        raise HTTPException(
            status_code=502,
            detail=f"Geocoding service error: {e}",
        )

    data = resp.json()
    results = data.get("results", [])

    return [
        {
            "name": r["name"],
            "country": r.get("country"),
            "admin1": r.get("admin1"),
            "latitude": r["latitude"],
            "longitude": r["longitude"],
        }
        for r in results
    ]

def resolve_location(query: str) -> dict:
    """
    Resolve either:
    - City / ZIP / Landmark
    - GPS coordinates in the form: latitude,longitude
    """

    query = query.strip()

    # Check if the input looks like GPS coordinates
    try:
        if "," in query:
            lat_str, lon_str = query.split(",", 1)
            lat = float(lat_str.strip())
            lon = float(lon_str.strip())

            # Basic coordinate validation
            if -90 <= lat <= 90 and -180 <= lon <= 180:
                return {
                    "name": "Current Location",
                    "country": None,
                    "admin1": None,
                    "latitude": lat,
                    "longitude": lon,
                }
    except ValueError:
        # Not coordinates, continue with normal geocoding
        pass

    # Normal geocoding for city, ZIP, landmark, etc.
    matches = geocode(query, count=5)

    if not matches:
        raise HTTPException(
            status_code=404,
            detail=(
                "Location not found. Please enter a valid city, ZIP/postal code, "
                "landmark, or GPS coordinates (latitude,longitude)."
            ),
        )

    return matches[0]


def get_current_weather(lat: float, lon: float) -> dict:
    try:
        resp = httpx.get(
            FORECAST_URL,
            params={
                "latitude": lat,
                "longitude": lon,
                "current_weather": True,
                "timezone": "auto",
            },
            timeout=20,
        )
        resp.raise_for_status()

    except httpx.HTTPError:
        raise HTTPException(
            status_code=502,
            detail="Unable to retrieve current weather. Please try again in a moment.",
        )

    data = resp.json()
    current = data.get("current_weather", {})

    return {
        "temperature_c": current.get("temperature"),
        "windspeed_kmh": current.get("windspeed"),
        "weather_code": current.get("weathercode"),
        "weather_description": weather_code_description(current.get("weathercode")),
        "time": current.get("time"),
        "timezone": data.get("timezone"),
    }


def get_forecast_daily(lat: float, lon: float, days: int = 5) -> list[dict]:
    """5-day (default) forecast: daily high/low, precipitation chance, UV index."""
    days = max(1, min(days, 16))

    try:
        resp = httpx.get(
            FORECAST_URL,
            params={
                "latitude": lat,
                "longitude": lon,
                "daily": (
                    "weathercode,"
                    "temperature_2m_max,"
                    "temperature_2m_min,"
                    "precipitation_probability_max,"
                    "uv_index_max"
                ),
                "forecast_days": days,
                "timezone": "auto",
            },
            timeout=20,
        )
        resp.raise_for_status()

    except httpx.HTTPError:
        raise HTTPException(
            status_code=502,
            detail="Unable to retrieve the weather forecast. Please try again in a moment.",
        )

    daily = resp.json().get("daily", {})
    return _zip_daily(daily, source="forecast", include_uv=True)


def get_historical_daily(lat: float, lon: float, start: date, end: date) -> list[dict]:
    """Historical observed daily temperatures for a past date range."""
    try:
        resp = httpx.get(
            ARCHIVE_URL,
            params={
                "latitude": lat,
                "longitude": lon,
                "start_date": start.isoformat(),
                "end_date": end.isoformat(),
                "daily": "weathercode,temperature_2m_max,temperature_2m_min,"
                         "precipitation_probability_max",
                "timezone": "auto",
            },
            timeout=20,
        )
        resp.raise_for_status()
    except httpx.HTTPError as e:
        raise HTTPException(status_code=502, detail=f"Historical weather service error: {e}")

    daily = resp.json().get("daily", {})
    return _zip_daily(daily, source="historical", include_uv=False)


def _zip_daily(daily: dict, source: str, include_uv: bool) -> list[dict]:
    dates = daily.get("time", [])
    tmax = daily.get("temperature_2m_max", [])
    tmin = daily.get("temperature_2m_min", [])
    precip = daily.get("precipitation_probability_max", [])
    codes = daily.get("weathercode", [])
    uv = daily.get("uv_index_max", []) if include_uv else []

    out = []
    for i, d in enumerate(dates):
        out.append({
            "date": d,
            "temp_max_c": tmax[i] if i < len(tmax) else None,
            "temp_min_c": tmin[i] if i < len(tmin) else None,
            "precipitation_probability": precip[i] if i < len(precip) else None,
            "weather_code": codes[i] if i < len(codes) else None,
            "weather_description": weather_code_description(codes[i] if i < len(codes) else None),
            "uv_index_max": uv[i] if i < len(uv) else None,
            "source": source,
        })
    return out


def get_air_quality(lat: float, lon: float) -> dict:
    try:
        resp = httpx.get(
            AIR_QUALITY_URL,
            params={"latitude": lat, "longitude": lon, "current": "us_aqi,pm2_5"},
            timeout=20,
        )
        resp.raise_for_status()
    except httpx.HTTPError:
        raise HTTPException(
            status_code=502,
            detail="Unable to retrieve air quality information at the moment. Please try again shortly.",
        )

    current = resp.json().get("current", {})
    return {
        "us_aqi": current.get("us_aqi"),
        "pm2_5": current.get("pm2_5"),
    }

def get_temperature_range(lat: float, lon: float, start: date, end: date) -> list[dict]:
    """
    Fetches daily temperature/forecast data across a date range that may span
    the past, present, and near future -- combining the historical archive
    API and the forecast API as needed, since neither covers both.
    """
    today = date.today()
    results: list[dict] = []

    if end < today:
        # Entirely in the past
        results.extend(get_historical_daily(lat, lon, start, end))
    elif start > today:
        # Entirely in the future -- fetch enough forecast days to cover it
        days_needed = (end - today).days + 1
        forecast = get_forecast_daily(lat, lon, days=days_needed)
        results.extend([d for d in forecast if start.isoformat() <= d["date"] <= end.isoformat()])
    else:
        # Spans past-through-future: combine both
        if start < today:
            results.extend(get_historical_daily(lat, lon, start, today - timedelta(days=1)))
        days_needed = (end - today).days + 1
        forecast = get_forecast_daily(lat, lon, days=days_needed)
        results.extend([d for d in forecast if d["date"] <= end.isoformat()])

    return results