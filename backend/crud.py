import json
from typing import Optional

from sqlalchemy.orm import Session

import models
import schemas
import weather


def create_weather_request(db: Session, payload: schemas.WeatherRequestCreate) -> models.WeatherRequest:
    location = weather.resolve_location(payload.location_query)
    temp_data = weather.get_temperature_range(
        location["latitude"], location["longitude"], payload.start_date, payload.end_date
    )

    record = models.WeatherRequest(
        location_query=payload.location_query,
        resolved_name=location["name"],
        country=location.get("country"),
        admin1=location.get("admin1"),
        latitude=location["latitude"],
        longitude=location["longitude"],
        start_date=payload.start_date.isoformat(),
        end_date=payload.end_date.isoformat(),
        temperature_data=json.dumps(temp_data),
        notes=payload.notes or "",
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


def get_weather_request(db: Session, request_id: int) -> Optional[models.WeatherRequest]:
    return db.query(models.WeatherRequest).filter(models.WeatherRequest.id == request_id).first()


def get_all_weather_requests(db: Session, skip: int = 0, limit: int = 100) -> list[models.WeatherRequest]:
    return (
        db.query(models.WeatherRequest)
        .order_by(models.WeatherRequest.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


def update_weather_request(
    db: Session, request_id: int, payload: schemas.WeatherRequestUpdate
) -> Optional[models.WeatherRequest]:
    record = get_weather_request(db, request_id)
    if not record:
        return None

    # If the date range changed, re-fetch temperature data so it stays accurate
    date_range_changed = False
    if payload.start_date is not None and payload.start_date.isoformat() != record.start_date:
        record.start_date = payload.start_date.isoformat()
        date_range_changed = True
    if payload.end_date is not None and payload.end_date.isoformat() != record.end_date:
        record.end_date = payload.end_date.isoformat()
        date_range_changed = True

    if payload.notes is not None:
        record.notes = payload.notes

    if date_range_changed:
        from datetime import date as date_cls
        start = date_cls.fromisoformat(record.start_date)
        end = date_cls.fromisoformat(record.end_date)
        if end < start:
            raise ValueError("end_date cannot be before start_date")
        temp_data = weather.get_temperature_range(record.latitude, record.longitude, start, end)
        record.temperature_data = json.dumps(temp_data)

    db.commit()
    db.refresh(record)
    return record


def delete_weather_request(db: Session, request_id: int) -> bool:
    record = get_weather_request(db, request_id)
    if not record:
        return False
    db.delete(record)
    db.commit()
    return True


def to_out_schema(record: models.WeatherRequest) -> dict:
    """Convert a DB row into the shape the API returns (parses the JSON blob back out)."""
    return {
        "id": record.id,
        "location_query": record.location_query,
        "resolved_name": record.resolved_name,
        "country": record.country,
        "admin1": record.admin1,
        "latitude": record.latitude,
        "longitude": record.longitude,
        "start_date": record.start_date,
        "end_date": record.end_date,
        "temperature_data": json.loads(record.temperature_data),
        "notes": record.notes,
        "created_at": record.created_at.isoformat() if record.created_at else None,
        "updated_at": record.updated_at.isoformat() if record.updated_at else None,
    }
