export interface StravaActivity {
  id: number;
  name: string;
  distance: number;
  moving_time: number;
  elapsed_time: number;
  total_elevation_gain: number;
  type: string;
  sport_type: string;
  start_date: string;
  start_date_local: string;
  timezone: string;
  utc_offset: number;
  start_latlng: [number, number];
  end_latlng: [number, number];
  map: {
    id: string;
    summary_polyline: string;
    resource_state: number;
  };
  average_speed: number;
  max_speed: number;
  average_heartrate?: number;
  max_heartrate?: number;
}

export interface ActivityStreams {
  latlng?: { data: [number, number][] };
  heartrate?: { data: number[] };
  time?: { data: number[] };
  distance?: { data: number[] };
  altitude?: { data: number[] };
  velocity_smooth?: { data: number[] };
  temp?: { data: number[] };
}

export interface WeatherData {
  hourly: {
    time: string[];
    temperature_2m: number[];
    weathercode: number[];
    relative_humidity_2m: number[];
    cloud_cover: number[];
    wind_speed_10m: number[];
    wind_direction_10m: number[];
    precipitation: number[];
    surface_pressure: number[];
    apparent_temperature: number[];
  };
}
