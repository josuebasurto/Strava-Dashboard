import React from 'react';
import { StravaActivity } from '../types';
import { Activity, Map, Timer, TrendingUp } from 'lucide-react';

interface StatsProps {
  activities: StravaActivity[];
}

export default function Stats({ activities }: StatsProps) {
  const totalDistance = activities.reduce((sum, act) => sum + act.distance, 0) / 1000;
  const totalTime = activities.reduce((sum, act) => sum + act.moving_time, 0);
  const totalElevation = activities.reduce((sum, act) => sum + act.total_elevation_gain, 0);
  
  const sportsCount = activities.reduce((acc, act) => {
    acc[act.sport_type] = (acc[act.sport_type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return `${h}h ${m}m`;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex items-center gap-4">
        <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center shrink-0">
          <Map className="w-6 h-6 text-orange-500" />
        </div>
        <div>
          <p className="text-sm font-medium text-slate-500">Distancia Total</p>
          <p className="text-2xl font-bold text-slate-900">{totalDistance.toFixed(1)} <span className="text-sm font-normal text-slate-500">km</span></p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex items-center gap-4">
        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center shrink-0">
          <Timer className="w-6 h-6 text-blue-500" />
        </div>
        <div>
          <p className="text-sm font-medium text-slate-500">Tiempo Total</p>
          <p className="text-2xl font-bold text-slate-900">{formatTime(totalTime)}</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex items-center gap-4">
        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center shrink-0">
          <TrendingUp className="w-6 h-6 text-green-500" />
        </div>
        <div>
          <p className="text-sm font-medium text-slate-500">Desnivel Positivo</p>
          <p className="text-2xl font-bold text-slate-900">{Math.round(totalElevation)} <span className="text-sm font-normal text-slate-500">m</span></p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex items-center gap-4">
        <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center shrink-0">
          <Activity className="w-6 h-6 text-purple-500" />
        </div>
        <div>
          <p className="text-sm font-medium text-slate-500">Actividades</p>
          <p className="text-2xl font-bold text-slate-900">{activities.length}</p>
        </div>
      </div>
    </div>
  );
}
