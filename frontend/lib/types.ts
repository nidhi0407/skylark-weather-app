export interface DayTemperature {
  date: string;
  temp_max_c: number | null;
  temp_min_c: number | null;
  precipitation_probability: number | null;
  weather_code: number | null;
  weather_description: string | null;
  source: string;
}

export interface CurrentWeather {
  temperature_c: number | null;
  windspeed_kmh: number | null;
  weather_code: number | null;
  weather_description: string | null;
  time: string | null;
  timezone: string | null;
}

export interface LocationMatch {
  name: string;
  country: string | null;
  admin1: string | null;
  latitude: number;
  longitude: number;
}

export interface WeatherRequestOut {
  id: number;
  location_query: string;
  resolved_name: string;
  country: string | null;
  admin1: string | null;
  latitude: number;
  longitude: number;
  start_date: string;
  end_date: string;
  temperature_data: DayTemperature[];
  notes: string;
  created_at: string | null;
  updated_at: string | null;
}

export interface CompareResult {
  home: LocationMatch;
  destination: LocationMatch;
  home_current: CurrentWeather;
  destination_forecast: DayTemperature[];
  destination_historical_avg_max_c: number | null;
  temp_delta_c: number | null;
  pack_suggestions: string[];
}

export interface ApiError {
  detail: string;
}
