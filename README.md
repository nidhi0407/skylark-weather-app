# 🌤 Skylark Weather

A full-stack weather application built with **FastAPI**, **Next.js**, **TypeScript**, and **SQLite**.

Built as part of the **PM Accelerator AI Engineer Internship Technical Assessment**.

---

## Overview

Skylark Weather is more than a weather dashboard.

Beyond current weather and forecasts, it helps users make travel decisions by comparing weather between two locations, providing historical context, and generating packing suggestions based on expected conditions.

---

## Features

- 🌍 Search weather by city, ZIP code, landmark, or GPS coordinates
- 📍 Use current location with browser geolocation
- 🌡 Current weather conditions
- 📅 5-day weather forecast
- 💾 Save weather lookups
- ✏️ Update and delete saved requests
- 📤 Export saved reports as:
  - CSV
  - JSON
  - XML
  - Markdown
  - PDF
- ✈️ Compare weather between home and destination
- 🎒 Smart packing suggestions based on forecast
- 📖 Interactive Swagger API documentation

---

## Tech Stack

### Frontend

- Next.js
- TypeScript
- Tailwind CSS
- Lucide Icons

### Backend

- FastAPI
- SQLAlchemy
- SQLite
- Pydantic

### External APIs

- Open-Meteo Forecast API
- Open-Meteo Geocoding API
- Open-Meteo Historical Weather API

---

## Project Structure

```
weather-app/
│
├── backend/
│   ├── main.py
│   ├── weather.py
│   ├── crud.py
│   ├── export.py
│   ├── database.py
│   └── ...
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── lib/
│   └── ...
│
└── README.md
```

---

## API Endpoints

| Method | Endpoint | Description |
|---------|----------|-------------|
| GET | `/api/weather/current` | Current weather |
| GET | `/api/weather/forecast` | Forecast |
| GET | `/api/compare` | Compare two locations |
| POST | `/api/requests` | Save lookup |
| GET | `/api/requests` | List saved lookups |
| PUT | `/api/requests/{id}` | Update lookup |
| DELETE | `/api/requests/{id}` | Delete lookup |
| GET | `/api/requests/{id}/export` | Export report |

---

## Running Locally

### Backend

```bash
cd backend

pip install -r requirements.txt

uvicorn main:app --reload
```

### Frontend

```bash
cd frontend

npm install

npm run dev
```

---

## Why I Built This

Most weather applications stop at displaying data.

For this project, I wanted to explore how weather information could become actionable. The trip comparison feature combines current weather, forecasts, historical weather, and simple decision logic to generate practical packing suggestions, making the application useful for travel planning rather than simply reporting temperatures.

---

## Future Improvements

- AI-generated travel recommendations
- Weather alerts and notifications
- Air quality dashboard
- Interactive weather maps
- User authentication
- Cloud deployment

---

## Author

**Srinidhi Akkanapragada**

Built for the PM Accelerator AI Engineer Internship Technical Assessment.
