from datetime import date, timedelta
from typing import Optional, List

from pydantic import BaseModel, Field, field_validator, model_validator

# How far back Open-Meteo's free archive API reliably covers, and how far
# ahead the free forecast API reliably covers. Used to give clear validation
# errors instead of a confusing failed API call.
MAX_PAST_DAYS = 365 * 5
MAX_FUTURE_DAYS = 16
MAX_RANGE_DAYS = 31


class WeatherRequestCreate(BaseModel):
    location_query: str = Field(..., min_length=1, max_length=200)
    start_date: date
    end_date: date
    notes: Optional[str] = ""

    @field_validator("location_query")
    @classmethod
    def strip_location(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("Location cannot be empty")
        return v

    @model_validator(mode="after")
    def validate_date_range(self) -> "WeatherRequestCreate":
        today = date.today()

        if self.end_date < self.start_date:
            raise ValueError("end_date cannot be before start_date")

        if (self.end_date - self.start_date).days > MAX_RANGE_DAYS:
            raise ValueError(f"Date range cannot exceed {MAX_RANGE_DAYS} days")

        if self.start_date < today - timedelta(days=MAX_PAST_DAYS):
            raise ValueError("start_date is too far in the past for historical data")

        if self.end_date > today + timedelta(days=MAX_FUTURE_DAYS):
            raise ValueError(
                f"end_date cannot be more than {MAX_FUTURE_DAYS} days in the future "
                f"(forecast data isn't available further out)"
            )

        return self


class WeatherRequestUpdate(BaseModel):
    """
    Only notes and the date range are user-editable after creation.
    Location and resolved temperature data are re-fetched if the date
    range changes; editing raw temperature numbers directly isn't allowed
    since that would corrupt data provenance.
    """
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    notes: Optional[str] = None

    @model_validator(mode="after")
    def validate_range_if_present(self) -> "WeatherRequestUpdate":
        if self.start_date and self.end_date and self.end_date < self.start_date:
            raise ValueError("end_date cannot be before start_date")
        return self


class DayTemperature(BaseModel):
    date: str
    temp_max_c: Optional[float] = None
    temp_min_c: Optional[float] = None
    precipitation_probability: Optional[float] = None
    weather_code: Optional[int] = None
    weather_description: Optional[str] = None
    source: str  # "historical" or "forecast"


class WeatherRequestOut(BaseModel):
    id: int
    location_query: str
    resolved_name: str
    country: Optional[str] = None
    admin1: Optional[str] = None
    latitude: float
    longitude: float
    start_date: str
    end_date: str
    temperature_data: List[DayTemperature]
    notes: Optional[str] = ""
    created_at: Optional[str] = None
    updated_at: Optional[str] = None

    class Config:
        from_attributes = True


class LocationMatch(BaseModel):
    name: str
    country: Optional[str] = None
    admin1: Optional[str] = None
    latitude: float
    longitude: float


class CompareResult(BaseModel):
    home: LocationMatch
    destination: LocationMatch
    home_current: dict
    destination_forecast: List[DayTemperature]
    destination_historical_avg_max_c: Optional[float] = None
    temp_delta_c: Optional[float] = None
    pack_suggestions: List[str]
