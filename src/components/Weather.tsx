import React, { useEffect, useState } from 'react';
import { StravaActivity, WeatherData } from '../types';
import { Cloud, CloudRain, CloudSnow, CloudSun, Sun, Wind, Droplets, Gauge } from 'lucide-react';

interface WeatherProps {
  activity: StravaActivity;
  onWeatherLoaded?: (weather: WeatherState) => void;
}

interface WeatherState {
  temp: number;
  apparentTemp: number;
  icon: React.ReactNode;
  desc: string;
  humidity: number;
  windSpeed: number;
  windDir: number;
  precipitation: number;
  pressure: number;
  clouds: number;
}

export default function Weather({ activity, onWeatherLoaded }: WeatherProps) {
  const [weather, setWeather] = useState<WeatherState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchWeather = async () => {
      if (!activity.start_latlng || activity.start_latlng.length !== 2) {
        setError('No hay ubicación para esta actividad.');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const [lat, lon] = activity.start_latlng;
        const date = activity.start_date_local;
        
        const res = await fetch(`/api/weather?lat=${lat}&lon=${lon}&date=${date}`);
        if (!res.ok) throw new Error('Failed to fetch weather');
        const data: WeatherData = await res.json();

        // Find the closest hour
        const activityHour = new Date(activity.start_date_local).getHours();
        
        if (data.hourly && data.hourly.temperature_2m && data.hourly.temperature_2m.length > activityHour) {
          const temp = data.hourly.temperature_2m[activityHour];
          const apparentTemp = data.hourly.apparent_temperature?.[activityHour] ?? temp;
          const code = data.hourly.weathercode[activityHour];
          const humidity = data.hourly.relative_humidity_2m?.[activityHour] ?? 0;
          const windSpeed = data.hourly.wind_speed_10m?.[activityHour] ?? 0;
          const windDir = data.hourly.wind_direction_10m?.[activityHour] ?? 0;
          const precipitation = data.hourly.precipitation?.[activityHour] ?? 0;
          const pressure = data.hourly.surface_pressure?.[activityHour] ?? 0;
          const clouds = data.hourly.cloud_cover?.[activityHour] ?? 0;
          
          const weatherState = {
            temp,
            apparentTemp,
            humidity,
            windSpeed,
            windDir,
            precipitation,
            pressure,
            clouds,
            ...getWeatherInfo(code)
          };
          setWeather(weatherState);
          if (onWeatherLoaded) {
            onWeatherLoaded(weatherState);
          }
        } else {
          setError('No hay datos del clima para esta hora.');
        }
      } catch (err) {
        console.error(err);
        setError('Error al cargar el clima.');
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();
  }, [activity]);

  const getWeatherInfo = (code: number) => {
    // WMO Weather interpretation codes (https://open-meteo.com/en/docs)
    if (code === 0) return { icon: <Sun className="w-10 h-10 text-yellow-500" />, desc: 'Despejado' };
    if (code >= 1 && code <= 3) return { icon: <CloudSun className="w-10 h-10 text-slate-400" />, desc: 'Parcialmente nublado' };
    if (code >= 45 && code <= 48) return { icon: <Cloud className="w-10 h-10 text-slate-400" />, desc: 'Niebla' };
    if (code >= 51 && code <= 67) return { icon: <CloudRain className="w-10 h-10 text-blue-400" />, desc: 'Lluvia' };
    if (code >= 71 && code <= 77) return { icon: <CloudSnow className="w-10 h-10 text-sky-200" />, desc: 'Nieve' };
    if (code >= 80 && code <= 82) return { icon: <CloudRain className="w-10 h-10 text-blue-500" />, desc: 'Chubascos' };
    if (code >= 95 && code <= 99) return { icon: <CloudRain className="w-10 h-10 text-purple-500" />, desc: 'Tormenta' };
    
    return { icon: <Cloud className="w-10 h-10 text-slate-400" />, desc: 'Desconocido' };
  };

  const getWindDirection = (degrees: number) => {
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    return directions[Math.round(degrees / 45) % 8];
  };

  if (loading) {
    return (
      <div className="h-48 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error || !weather) {
    return (
      <div className="h-48 flex items-center justify-center text-slate-500 text-sm">
        {error || 'No hay datos disponibles.'}
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="flex flex-col md:flex-row items-center justify-between mb-6 gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-blue-50 rounded-2xl">
            {weather.icon}
          </div>
          <div>
            <div className="text-4xl font-bold text-slate-900">
              {Math.round(weather.temp)}°C
            </div>
            <div className="text-slate-500 font-medium">
              {weather.desc}
            </div>
          </div>
        </div>
        <div className="text-center md:text-right">
          <div className="text-sm text-slate-500">Sensación térmica</div>
          <div className="text-xl font-semibold text-slate-700">{Math.round(weather.apparentTemp)}°C</div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="bg-white p-3 rounded-xl border border-slate-100 flex items-center gap-3">
          <Droplets className="w-5 h-5 text-blue-400" />
          <div>
            <div className="text-xs text-slate-500">Humedad</div>
            <div className="font-semibold text-slate-700">{weather.humidity}%</div>
          </div>
        </div>
        
        <div className="bg-white p-3 rounded-xl border border-slate-100 flex items-center gap-3">
          <Wind className="w-5 h-5 text-teal-400" />
          <div>
            <div className="text-xs text-slate-500">Viento ({getWindDirection(weather.windDir)})</div>
            <div className="font-semibold text-slate-700">{weather.windSpeed} <span className="text-xs font-normal">km/h</span></div>
          </div>
        </div>

        <div className="bg-white p-3 rounded-xl border border-slate-100 flex items-center gap-3">
          <Cloud className="w-5 h-5 text-slate-400" />
          <div>
            <div className="text-xs text-slate-500">Nubes</div>
            <div className="font-semibold text-slate-700">{weather.clouds}%</div>
          </div>
        </div>

        <div className="bg-white p-3 rounded-xl border border-slate-100 flex items-center gap-3">
          <CloudRain className="w-5 h-5 text-indigo-400" />
          <div>
            <div className="text-xs text-slate-500">Precipitación</div>
            <div className="font-semibold text-slate-700">{weather.precipitation} <span className="text-xs font-normal">mm</span></div>
          </div>
        </div>

        <div className="bg-white p-3 rounded-xl border border-slate-100 flex items-center gap-3">
          <Gauge className="w-5 h-5 text-orange-400" />
          <div>
            <div className="text-xs text-slate-500">Presión</div>
            <div className="font-semibold text-slate-700">{Math.round(weather.pressure)} <span className="text-xs font-normal">hPa</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
