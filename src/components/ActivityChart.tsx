import React, { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, ReferenceLine } from 'recharts';
import { Maximize2, Minimize2 } from 'lucide-react';
import { ActivityStreams } from '../types';

interface ActivityChartProps {
  activityId: number;
  token: string;
  age: number | null;
  onHover?: (dataPoint: any | null) => void;
}

export default function ActivityChart({ activityId, token, age, onHover }: ActivityChartProps) {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [visibleLines, setVisibleLines] = useState({
    hr: true,
    speed: true,
    altitude: true
  });

  useEffect(() => {
    const fetchStreams = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/activities/${activityId}/streams`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (!res.ok) throw new Error('Failed to fetch streams');
        const streams: ActivityStreams = await res.json();

        if (streams.time) {
          const formattedData = streams.time.data.map((timeInSeconds, index) => {
            const minutes = Math.floor(timeInSeconds / 60);
            
            const dataPoint: any = {
              time: `${minutes}m`,
            };

            if (streams.heartrate?.data[index]) {
              dataPoint.hr = streams.heartrate.data[index];
            }
            
            if (streams.velocity_smooth?.data[index]) {
              // Convert m/s to km/h
              dataPoint.speed = Number((streams.velocity_smooth.data[index] * 3.6).toFixed(1));
            }
            
            if (streams.altitude?.data[index]) {
              dataPoint.altitude = Math.round(streams.altitude.data[index]);
            }

            if (streams.latlng?.data[index]) {
              dataPoint.latlng = streams.latlng.data[index];
            }

            if (streams.temp?.data[index]) {
              dataPoint.temp = streams.temp.data[index];
            }

            return dataPoint;
          });
          
          setData(formattedData);
        } else {
          setError('No hay datos de tiempo para esta actividad.');
        }
      } catch (err) {
        console.error(err);
        setError('Error al cargar los datos de la actividad.');
      } finally {
        setLoading(false);
      }
    };

    fetchStreams();
  }, [activityId, token]);

  if (loading) {
    return (
      <div className="h-64 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (error || data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-slate-500 text-sm">
        {error || 'No hay datos disponibles.'}
      </div>
    );
  }

  const handleLegendClick = (e: any) => {
    const { dataKey } = e;
    setVisibleLines(prev => ({ ...prev, [dataKey as keyof typeof visibleLines]: !prev[dataKey as keyof typeof visibleLines] }));
  };

  const handleMouseMove = (state: any) => {
    if (state && state.activePayload && state.activePayload.length > 0) {
      if (onHover) onHover(state.activePayload[0].payload);
    } else {
      if (onHover) onHover(null);
    }
  };

  const handleMouseLeave = () => {
    if (onHover) onHover(null);
  };

  const chartContent = (
    <div className={`w-full ${isFullscreen ? 'h-[80vh]' : 'h-64'}`}>
      {isFullscreen && (
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-slate-900">Métricas de Actividad</h3>
          <button onClick={() => setIsFullscreen(false)} className="p-2 bg-slate-100 rounded-full hover:bg-slate-200">
            <Minimize2 className="w-5 h-5 text-slate-600" />
          </button>
        </div>
      )}
      {!isFullscreen && (
        <div className="flex justify-end mb-2">
          <button onClick={() => setIsFullscreen(true)} className="p-1.5 bg-slate-100 rounded-md hover:bg-slate-200" title="Pantalla completa">
            <Maximize2 className="w-4 h-4 text-slate-600" />
          </button>
        </div>
      )}
      <ResponsiveContainer width="100%" height={isFullscreen ? "90%" : "100%"}>
        <LineChart 
          data={data} 
          margin={{ top: 5, right: 5, left: -20, bottom: 5 }}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis 
            dataKey="time" 
            tick={{ fontSize: 10, fill: '#64748b' }} 
            axisLine={false} 
            tickLine={false} 
            minTickGap={30}
          />
          
          {/* Left Axis for Heart Rate */}
          <YAxis 
            yAxisId="left"
            domain={['auto', 'auto']} 
            tick={{ fontSize: 10, fill: '#ef4444' }} 
            axisLine={false} 
            tickLine={false} 
            width={30}
          />
          
          {/* Right Axis for Speed */}
          <YAxis 
            yAxisId="right"
            orientation="right"
            domain={['auto', 'auto']} 
            tick={{ fontSize: 10, fill: '#3b82f6' }} 
            axisLine={false} 
            tickLine={false} 
            width={30}
          />

          {/* Hidden Axis for Altitude to scale it properly without cluttering */}
          <YAxis 
            yAxisId="alt"
            orientation="right"
            domain={['dataMin - 100', 'dataMax + 100']} 
            hide={true}
          />

          <Tooltip 
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            labelStyle={{ color: '#64748b', fontSize: '12px', marginBottom: '4px' }}
          />
          <Legend 
            wrapperStyle={{ fontSize: '12px', cursor: 'pointer' }}
            iconType="circle"
            onClick={handleLegendClick}
          />
          
          {age && visibleLines.hr && (
            <>
              <ReferenceLine yAxisId="left" y={(220 - age) * 0.5} stroke="#84cc16" strokeDasharray="3 3" label={{ position: 'insideTopLeft', value: '50% (Seguridad)', fill: '#84cc16', fontSize: 10 }} />
              <ReferenceLine yAxisId="left" y={(220 - age) * 0.6} stroke="#eab308" strokeDasharray="3 3" label={{ position: 'insideTopLeft', value: '60% (Peso)', fill: '#eab308', fontSize: 10 }} />
              <ReferenceLine yAxisId="left" y={(220 - age) * 0.7} stroke="#f97316" strokeDasharray="3 3" label={{ position: 'insideTopLeft', value: '70% (Aeróbica)', fill: '#f97316', fontSize: 10 }} />
              <ReferenceLine yAxisId="left" y={(220 - age) * 0.8} stroke="#ec4899" strokeDasharray="3 3" label={{ position: 'insideTopLeft', value: '80% (Anaeróbica)', fill: '#ec4899', fontSize: 10 }} />
              <ReferenceLine yAxisId="left" y={(220 - age) * 0.9} stroke="#ef4444" strokeDasharray="3 3" label={{ position: 'insideTopLeft', value: '90% (Peligro)', fill: '#ef4444', fontSize: 10 }} />
              <ReferenceLine yAxisId="left" y={220 - age} stroke="#b91c1c" strokeDasharray="3 3" label={{ position: 'insideTopLeft', value: '100% (MFC)', fill: '#b91c1c', fontSize: 10 }} />
            </>
          )}

          {visibleLines.hr && (
            <Line 
              yAxisId="left"
              name="Frecuencia Cardíaca (bpm)"
              type="monotone" 
              dataKey="hr" 
              stroke="#ef4444" 
              strokeWidth={2} 
              dot={false} 
              activeDot={{ r: 4, fill: '#ef4444', stroke: '#fff', strokeWidth: 2 }} 
            />
          )}
          
          {visibleLines.speed && (
            <Line 
              yAxisId="right"
              name="Velocidad (km/h)"
              type="monotone" 
              dataKey="speed" 
              stroke="#3b82f6" 
              strokeWidth={2} 
              dot={false} 
              activeDot={{ r: 4, fill: '#3b82f6', stroke: '#fff', strokeWidth: 2 }} 
            />
          )}

          {visibleLines.altitude && (
            <Line 
              yAxisId="alt"
              name="Altitud (m)"
              type="monotone" 
              dataKey="altitude" 
              stroke="#10b981" 
              strokeWidth={2} 
              dot={false} 
              activeDot={{ r: 4, fill: '#10b981', stroke: '#fff', strokeWidth: 2 }} 
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );

  if (isFullscreen) {
    return (
      <div className="fixed inset-0 z-[100] bg-white p-8 flex flex-col">
        {chartContent}
      </div>
    );
  }

  return chartContent;
}
