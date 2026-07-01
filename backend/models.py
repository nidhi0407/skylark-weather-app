from sqlalchemy import Column, Integer, String, Float, DateTime, Text
from sqlalchemy.sql import func

from database import Base


class WeatherRequest(Base):
    """
    A single stored weather lookup: what the user typed, what location it
    resolved to, the date range requested, and the temperature/forecast
    data pulled back from Open-Meteo for that range.
    """

    __tablename__ = "weather_requests"

    id = Column(Integer, primary_key=True, index=True)

    # What the user actually typed in (zip, city name, landmark, etc.)
    location_query = Column(String, nullable=False)

    # What the geocoder resolved it to
    resolved_name = Column(String, nullable=False)
    country = Column(String, nullable=True)
    admin1 = Column(String, nullable=True)  # state/region, if available
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)

    # Requested date range (stored as ISO strings, e.g. "2026-07-05")
    start_date = Column(String, nullable=False)
    end_date = Column(String, nullable=False)

    # JSON-encoded list of per-day temperature/forecast data
    temperature_data = Column(Text, nullable=False)

    # Free-text field the user can edit -- gives UPDATE something meaningful to change
    notes = Column(String, nullable=True, default="")

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
