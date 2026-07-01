import type {
  CurrentWeather,
  LocationMatch,
  WeatherRequestOut,
  CompareResult,
  DayTemperature,
} from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

class ApiClientError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch (e) {
    // Network-level failure -- backend probably isn't running
    throw new ApiClientError(
      "Can't reach the weather server. Is the backend running on localhost:8000?",
      0
    );
  }

  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.detail) detail = body.detail;
    } catch {
      // response wasn't JSON -- fall back to generic message
    }
    throw new ApiClientError(detail, res.status);
  }

  if (res.status === 204) return undefined as unknown as T;
  return res.json() as Promise<T>;
}

export { ApiClientError };

export function getCurrentWeather(location: string) {
  return request<{ location: LocationMatch; current: CurrentWeather }>(
    `/api/weather/current?location=${encodeURIComponent(location)}`
  );
}

export function getForecast(location: string, days = 5) {
  return request<{ location: LocationMatch; forecast: DayTemperature[] }>(
    `/api/weather/forecast?location=${encodeURIComponent(location)}&days=${days}`
  );
}

export function createRequest(payload: {
  location_query: string;
  start_date: string;
  end_date: string;
  notes?: string;
}) {
  return request<WeatherRequestOut>("/api/requests", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function listRequests() {
  return request<WeatherRequestOut[]>("/api/requests");
}

export function updateRequest(
  id: number,
  payload: { start_date?: string; end_date?: string; notes?: string }
) {
  return request<WeatherRequestOut>(`/api/requests/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deleteRequest(id: number) {
  return request<void>(`/api/requests/${id}`, { method: "DELETE" });
}

export function exportRequestUrl(id: number, format: string) {
  return `${API_BASE}/api/requests/${id}/export?format=${format}`;
}

export function compareLocations(home: string, destination: string, days = 5) {
  return request<CompareResult>(
    `/api/compare?home=${encodeURIComponent(home)}&destination=${encodeURIComponent(
      destination
    )}&days=${days}`
  );
}
