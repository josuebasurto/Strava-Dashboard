import React, { useEffect, useState } from 'react';
import { StravaActivity } from '../types';
import Stats from './Stats';
import CalendarView from './CalendarView';
import ActivityMap from './ActivityMap';
import ActivityChart from './ActivityChart';
import Weather from './Weather';
import { Activity, Map as MapIcon, Calendar as CalendarIcon, BarChart3, HeartPulse, CloudSun, Settings, User } from 'lucide-react';

export default function Dashboard({ token }: { token: string }) {
  const [activities, setActivities] = useState<StravaActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedActivity, setSelectedActivity] = useState<StravaActivity | null>(null);
  const [birthDate, setBirthDate] = useState<string>(localStorage.getItem('user_birthdate') || '');
  const [altitude, setAltitude] = useState<string>(localStorage.getItem('user_altitude') || '');
  const [showSettings, setShowSettings] = useState(false);
  const [hoverData, setHoverData] = useState<any | null>(null);
  const [weatherData, setWeatherData] = useState<any | null>(null);

  useEffect(() => {
    fetchActivities();
  }, [token]);

  // Reset weather data when activity changes
  useEffect(() => {
    setWeatherData(null);
  }, [selectedActivity]);

  const handleSaveBirthDate = (e: React.ChangeEvent<HTMLInputElement>) => {
    const date = e.target.value;
    setBirthDate(date);
    localStorage.setItem('user_birthdate', date);
  };

  const handleSaveAltitude = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setAltitude(val);
    localStorage.setItem('user_altitude', val);
  };

  const getWeatherImage = (desc: string) => {
    const lowerDesc = desc.toLowerCase();
    if (lowerDesc.includes('despejado')) return 'https://images.unsplash.com/photo-1601297183305-6df142704ea2?q=80&w=2574&auto=format&fit=crop';
    if (lowerDesc.includes('nublado')) return 'https://images.unsplash.com/photo-1534088568595-a066f410cbda?q=80&w=2574&auto=format&fit=crop';
    if (lowerDesc.includes('niebla')) return 'https://images.unsplash.com/photo-1485236715568-ddc5ee6ca227?q=80&w=2574&auto=format&fit=crop';
    if (lowerDesc.includes('lluvia') || lowerDesc.includes('chubascos')) return 'https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?q=80&w=2574&auto=format&fit=crop';
    if (lowerDesc.includes('nieve')) return 'https://images.unsplash.com/photo-1478265409131-1f65c88f965c?q=80&w=2574&auto=format&fit=crop';
    if (lowerDesc.includes('tormenta')) return 'https://images.unsplash.com/photo-1605727216801-e27ce1d0ce49?q=80&w=2574&auto=format&fit=crop';
    return 'https://images.unsplash.com/photo-1502224562085-639556652f33?q=80&w=2669&auto=format&fit=crop';
  };

  const calculateAge = () => {
    if (!birthDate) return null;
    const today = new Date();
    const birthDateObj = new Date(birthDate);
    let age = today.getFullYear() - birthDateObj.getFullYear();
    const m = today.getMonth() - birthDateObj.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDateObj.getDate())) {
      age--;
    }
    return age;
  };

  const age = calculateAge();

  const fetchActivities = async () => {
    try {
      const res = await fetch('/api/activities?per_page=100', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setActivities(data);
        if (data.length > 0) {
          setSelectedActivity(data[0]);
        }
      }
    } catch (err) {
      console.error('Failed to fetch activities', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (activities.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-2xl shadow-sm border border-slate-200">
        <Activity className="w-12 h-12 text-slate-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-slate-900">No hay actividades</h3>
        <p className="text-slate-500">No se encontraron actividades en tu cuenta de Strava.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Settings Panel */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-orange-100 rounded-lg">
            <User className="w-5 h-5 text-orange-600" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">Perfil del Atleta</h3>
            <p className="text-sm text-slate-500">Configura tus datos para métricas precisas</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <label htmlFor="birthdate" className="text-sm font-medium text-slate-700">
              Fecha de nacimiento:
            </label>
            <input
              type="date"
              id="birthdate"
              value={birthDate}
              onChange={handleSaveBirthDate}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            />
          </div>
        </div>
      </div>

      {/* Top Stats Row */}
      <Stats activities={activities} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Calendar & List */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex-shrink-0">
            <div className="flex items-center gap-2 mb-4">
              <CalendarIcon className="w-5 h-5 text-orange-500" />
              <h2 className="text-lg font-semibold text-slate-900">Calendario</h2>
            </div>
            <CalendarView activities={activities} onSelectActivity={setSelectedActivity} selectedId={selectedActivity?.id} />
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col h-[380px]">
            <div className="flex items-center gap-2 mb-4">
              <Activity className="w-5 h-5 text-orange-500" />
              <h2 className="text-lg font-semibold text-slate-900">Actividades Recientes</h2>
            </div>
            <div className="overflow-y-auto flex-1 pr-2 space-y-2">
              {activities.map((activity) => (
                <button
                  key={activity.id}
                  onClick={() => setSelectedActivity(activity)}
                  className={`w-full text-left p-3 rounded-xl transition-colors ${
                    selectedActivity?.id === activity.id
                      ? 'bg-orange-50 border border-orange-200'
                      : 'hover:bg-slate-50 border border-transparent'
                  }`}
                >
                  <div className="font-medium text-slate-900 truncate">{activity.name}</div>
                  <div className="text-sm text-slate-500 flex justify-between mt-1">
                    <span>{new Date(activity.start_date).toLocaleDateString()}</span>
                    <span>{(activity.distance / 1000).toFixed(2)} km</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Details of Selected Activity */}
        <div className="lg:col-span-2 space-y-6">
          {selectedActivity ? (
            <>
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 p-6 rounded-xl relative overflow-hidden">
                  {weatherData && (
                    <div className="absolute inset-0 z-0">
                      <img 
                        src={getWeatherImage(weatherData.desc)} 
                        alt="Weather background" 
                        className="w-full h-full object-cover opacity-50"
                        style={{ filter: 'brightness(0.5)' }}
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-black/30"></div>
                    </div>
                  )}
                  <div className="relative z-10 w-full flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className={`text-2xl font-bold ${weatherData ? 'text-white' : 'text-slate-900'}`}>{selectedActivity.name}</h2>
                      <p className={weatherData ? 'text-slate-200' : 'text-slate-500'}>
                        {new Date(selectedActivity.start_date).toLocaleDateString('es-ES', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                    <div className="flex gap-4">
                      <div className="text-center sm:text-right">
                        <div className={`text-sm ${weatherData ? 'text-slate-300' : 'text-slate-500'}`}>Distancia</div>
                        <div className={`text-xl font-semibold ${weatherData ? 'text-white' : 'text-slate-900'}`}>
                          {(selectedActivity.distance / 1000).toFixed(2)} <span className={`text-sm font-normal ${weatherData ? 'text-slate-300' : 'text-slate-500'}`}>km</span>
                        </div>
                      </div>
                      <div className="text-center sm:text-right">
                        <div className={`text-sm ${weatherData ? 'text-slate-300' : 'text-slate-500'}`}>Tiempo</div>
                        <div className={`text-xl font-semibold ${weatherData ? 'text-white' : 'text-slate-900'}`}>
                          {Math.floor(selectedActivity.moving_time / 60)}<span className={`text-sm font-normal ${weatherData ? 'text-slate-300' : 'text-slate-500'}`}>m</span> {selectedActivity.moving_time % 60}<span className={`text-sm font-normal ${weatherData ? 'text-slate-300' : 'text-slate-500'}`}>s</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="relative z-10 w-full mt-4 flex justify-end">
                    <div className="flex flex-col items-end gap-1 bg-white/10 backdrop-blur-sm p-3 rounded-lg border border-white/20">
                      <div className="flex items-center gap-2">
                        <label htmlFor="altitude" className={`text-sm font-medium ${weatherData ? 'text-white' : 'text-slate-700'}`}>
                          Altitud del lugar (MSNM):
                        </label>
                        <input
                          type="number"
                          id="altitude"
                          value={altitude}
                          onChange={handleSaveAltitude}
                          placeholder="Ej. 1500"
                          className={`border rounded-lg px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 w-24 ${weatherData ? 'bg-white/20 border-white/30 text-white placeholder-white/50' : 'border-slate-300 focus:border-orange-500'}`}
                        />
                      </div>
                      <span className={`text-xs ${weatherData ? 'text-slate-300' : 'text-blue-600'}`}>Ajusta la altitud para métricas más precisas de este lugar.</span>
                    </div>
                  </div>
                </div>

                <div className="h-[500px] rounded-xl overflow-hidden border border-slate-200 mb-6">
                  <ActivityMap activity={selectedActivity} hoverData={hoverData} age={age} />
                </div>

                <div className="grid grid-cols-1 gap-6">
                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <BarChart3 className="w-5 h-5 text-orange-500" />
                        <h3 className="font-semibold text-slate-900">Métricas de Actividad</h3>
                      </div>
                      {!age && (
                        <span className="text-xs text-orange-600 bg-orange-100 px-2 py-1 rounded-full">
                          Añade tu fecha de nacimiento para ver zonas de FC
                        </span>
                      )}
                    </div>
                    <ActivityChart activityId={selectedActivity.id} token={token} age={age} onHover={setHoverData} />
                  </div>
                  
                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                    <div className="flex items-center gap-2 mb-4">
                      <CloudSun className="w-5 h-5 text-blue-500" />
                      <h3 className="font-semibold text-slate-900">Clima</h3>
                    </div>
                    <Weather activity={selectedActivity} onWeatherLoaded={setWeatherData} />
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-12 text-center h-full flex flex-col items-center justify-center">
              <MapIcon className="w-16 h-16 text-slate-200 mb-4" />
              <p className="text-slate-500 text-lg">Selecciona una actividad para ver los detalles</p>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-12 py-6 text-center border-t border-slate-200">
        <p className="text-sm text-slate-400">
          Run Run Run (c) 2026 by Josue Basurto with AI Studio by Google
        </p>
      </footer>
    </div>
  );
}
