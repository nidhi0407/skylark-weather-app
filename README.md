# Skylark — Weather & Trip Planning App

Built by **SRINIDHI** for the PM Accelerator AI Engineer Intern
technical assessment (Full Stack — Tech Assessment #1 + #2).

## About Product Manager Accelerator

The Product Manager Accelerator Program is designed to support PM
professionals through every stage of their careers. From students looking to
break into product management to Directors looking to take on a leadership
role, our program has helped hundreds of students land their dream jobs.
[LinkedIn](https://www.linkedin.com/company/product-manager-accelerator/)

## What this is

A full-stack weather app with a twist: instead of just showing you the
forecast, it lets you compare your home location to a destination you're
planning to travel to, and turns that comparison into plain-language packing
suggestions (rain gear, sunscreen, warm layers) based on live forecast data,
precipitation probability, UV index, and how this year compares to the same
dates last year.

**Stack:**
- **Backend:** FastAPI + SQLite (SQLAlchemy), Open-Meteo API (no key required)
- **Frontend:** Next.js 14 (App Router) + TypeScript + Tailwind CSS

## Features

- Search any location (city, zip/postal code, GPS coordinates, landmark) for current weather + 5-day forecast
- "Use my location" via browser geolocation
- Full CRUD: save a location + date range lookup to the database, read it back, edit notes/dates, delete it
- Location validation via geocoding, with a clear error if nothing matches
- Date range validation (no inverted ranges, no absurdly large ranges, no dates beyond forecast availability)
- Export any saved lookup to JSON, CSV, Markdown, XML, or PDF
- **Differentiator:** `/api/compare` — home vs. destination trip comparison with a visual temperature bar and generated packing suggestions
- Graceful error handling throughout (bad location, backend unreachable, invalid dates) — no raw stack traces reach the user

## Project structure

```
weather-app/
├── backend/          FastAPI + SQLite
│   ├── main.py        API routes
│   ├── models.py       DB schema
│   ├── schemas.py       Request/response validation
│   ├── weather.py        Open-Meteo client
│   ├── crud.py             DB operations
│   ├── export.py            JSON/CSV/MD/XML/PDF export
│   └── requirements.txt
└── frontend/         Next.js
    ├── app/            Root layout + page
    ├── components/      UI components
    └── lib/               API client + types
```

## How to run it

### 1. Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

Backend runs at `http://localhost:8000`. Interactive API docs at
`http://localhost:8000/docs`.

### 2. Frontend

In a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:3000`. It expects the backend at
`http://localhost:8000` (configurable via `.env.local` → `NEXT_PUBLIC_API_URL`).

## Notes on design choices

- **Open-Meteo over a keyed weather API** — zero setup friction for anyone
  cloning this repo; no secrets to manage or leak.
- **SQLite** — no external DB server needed to evaluate this locally; the
  `.db` file is created automatically on first run.
- **Date-range-aware fetching** — `weather.py`'s `get_temperature_range()`
  automatically splits a requested date range across Open-Meteo's historical
  archive API and forecast API depending on whether the dates are in the
  past, future, or straddle today.
