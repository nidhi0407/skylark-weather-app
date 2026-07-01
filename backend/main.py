"""
Weather App API - AI Engineer Intern Technical Assessment (Full Stack, Tech Assessment #2)
Built by: SRINIDHI 

About PM Accelerator:
The Product Manager Accelerator Program is designed to support PM professionals
through every stage of their career - from students looking to break into product
management, to Directors looking to take on a leadership role. Our program has
helped hundreds of students land their dream jobs, whether they were breaking into
tech, changing careers, switching product domains, or getting promoted.
See: https://www.linkedin.com/company/product-manager-accelerator/

Run with:  uvicorn main:app --reload
Docs at:   http://localhost:8000/docs
"""
from datetime import date, timedelta
from typing import Optional

from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import ValidationError
from sqlalchemy.orm import Session

import crud
import export
import models
import schemas
import weather
from database import engine, get_db, Base

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Weather App API",
    description="AI Engineer Intern Assessment — Full Stack Weather App backend",
    version="1.0.0",
)

# Allow the Next.js frontend (any localhost port during dev) to call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten this to your deployed frontend origin in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {
        "message": "Weather App API is running",
        "docs": "/docs",
        "about": "Built for the PM Accelerator AI Engineer Intern technical assessment",
    }


# ---------------------------------------------------------------------------
# Direct weather lookups (current + 5-day forecast) -- no DB persistence
# ---------------------------------------------------------------------------

@app.get("/api/weather/current")
def current_weather(location: str = Query(..., min_length=1)):
    try:
        loc = weather.resolve_location(location)
        current = weather.get_current_weather(loc["latitude"], loc["longitude"])
        return {"location": loc, "current": current}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Unexpected error: {e}")


@app.get("/api/weather/forecast")
def five_day_forecast(location: str = Query(..., min_length=1), days: int = Query(5, ge=1, le=16)):
    try:
        loc = weather.resolve_location(location)
        forecast = weather.get_forecast_daily(loc["latitude"], loc["longitude"], days=days)
        return {"location": loc, "forecast": forecast}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Unexpected error: {e}")


@app.get("/api/weather/geocode")
def geocode_location(query: str = Query(..., min_length=1)):
    """Returns candidate location matches -- lets the frontend show a picker for ambiguous input."""
    matches = weather.geocode(query)
    return {"matches": matches}


# ---------------------------------------------------------------------------
# CRUD: persisted weather requests (location + date range -> stored temps)
# ---------------------------------------------------------------------------

@app.post("/api/requests", response_model=schemas.WeatherRequestOut, status_code=201)
def create_request(payload: schemas.WeatherRequestCreate, db: Session = Depends(get_db)):
    record = crud.create_weather_request(db, payload)
    return crud.to_out_schema(record)


@app.get("/api/requests", response_model=list[schemas.WeatherRequestOut])
def list_requests(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    records = crud.get_all_weather_requests(db, skip=skip, limit=limit)
    return [crud.to_out_schema(r) for r in records]


@app.get("/api/requests/{request_id}", response_model=schemas.WeatherRequestOut)
def get_request(request_id: int, db: Session = Depends(get_db)):
    record = crud.get_weather_request(db, request_id)
    if not record:
        raise HTTPException(status_code=404, detail=f"No request found with id {request_id}")
    return crud.to_out_schema(record)


@app.put("/api/requests/{request_id}", response_model=schemas.WeatherRequestOut)
def update_request(request_id: int, payload: schemas.WeatherRequestUpdate, db: Session = Depends(get_db)):
    try:
        record = crud.update_weather_request(db, request_id, payload)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    if not record:
        raise HTTPException(status_code=404, detail=f"No request found with id {request_id}")
    return crud.to_out_schema(record)


@app.delete("/api/requests/{request_id}", status_code=204)
def delete_request(request_id: int, db: Session = Depends(get_db)):
    deleted = crud.delete_weather_request(db, request_id)
    if not deleted:
        raise HTTPException(status_code=404, detail=f"No request found with id {request_id}")
    return Response(status_code=204)


# ---------------------------------------------------------------------------
# Export
# ---------------------------------------------------------------------------

@app.get("/api/requests/{request_id}/export")
def export_request(request_id: int, format: str = Query(..., pattern="^(json|csv|md|xml|pdf)$"), db: Session = Depends(get_db)):
    record = crud.get_weather_request(db, request_id)
    if not record:
        raise HTTPException(status_code=404, detail=f"No request found with id {request_id}")

    data = crud.to_out_schema(record)
    exporter_fn, media_type, ext = export.EXPORTERS[format]
    content = exporter_fn(data)

    filename = f"weather_request_{request_id}.{ext}"
    return Response(
        content=content,
        media_type=media_type,
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


# ---------------------------------------------------------------------------
# Differentiator: home vs. destination trip comparison
# ---------------------------------------------------------------------------

@app.get("/api/compare", response_model=schemas.CompareResult)
def compare_locations(
    home: str = Query(..., min_length=1),
    destination: str = Query(..., min_length=1),
    days: int = Query(5, ge=1, le=16),
):
    """
    The core differentiator feature: compares current weather at home to the
    forecast at a destination, plus how that forecast stacks up against last
    year's weather for the same dates, and turns it into plain-language
    packing suggestions.
    """
    home_loc = weather.resolve_location(home)
    dest_loc = weather.resolve_location(destination)

    home_current = weather.get_current_weather(home_loc["latitude"], home_loc["longitude"])
    dest_forecast = weather.get_forecast_daily(dest_loc["latitude"], dest_loc["longitude"], days=days)

    # Compare against the same date range last year, for context
    today = date.today()
    last_year_start = today.replace(year=today.year - 1)
    last_year_end = last_year_start + timedelta(days=days - 1)
    try:
        historical = weather.get_historical_daily(
            dest_loc["latitude"], dest_loc["longitude"], last_year_start, last_year_end
        )
        highs = [d["temp_max_c"] for d in historical if d.get("temp_max_c") is not None]
        historical_avg = round(sum(highs) / len(highs), 1) if highs else None
    except HTTPException:
        historical_avg = None

    dest_avg_forecast = None
    forecast_highs = [d["temp_max_c"] for d in dest_forecast if d.get("temp_max_c") is not None]
    if forecast_highs:
        dest_avg_forecast = round(sum(forecast_highs) / len(forecast_highs), 1)

    temp_delta = None
    if dest_avg_forecast is not None and home_current.get("temperature_c") is not None:
        temp_delta = round(dest_avg_forecast - home_current["temperature_c"], 1)

    suggestions = []
    if any((d.get("precipitation_probability") or 0) >= 50 for d in dest_forecast):
        suggestions.append("🌂 Pack a rain jacket or umbrella — rain is likely during your trip")
    if any((d.get("uv_index_max") or 0) >= 6 for d in dest_forecast):
        suggestions.append("🧴 Pack sunscreen — high UV expected")
    if temp_delta is not None:
        if temp_delta <= -5:
            suggestions.append(f"🧥 Pack warm layers — destination is about {abs(temp_delta)}°C colder than home right now")
        elif temp_delta >= 5:
            suggestions.append(f"👕 Pack light clothing — destination is about {temp_delta}°C warmer than home right now")
    if historical_avg is not None and dest_avg_forecast is not None:
        diff = round(dest_avg_forecast - historical_avg, 1)
        if abs(diff) >= 3:
            direction = "warmer" if diff > 0 else "colder"
            suggestions.append(f"📊 This trip looks {abs(diff)}°C {direction} than the same dates last year")
    if not suggestions:
        suggestions.append("✅ No major weather surprises expected — pack normally")

    return schemas.CompareResult(
        home=home_loc,
        destination=dest_loc,
        home_current=home_current,
        destination_forecast=dest_forecast,
        destination_historical_avg_max_c=historical_avg,
        temp_delta_c=temp_delta,
        pack_suggestions=suggestions,
    )
