import React, { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, Polyline, useMap, Marker, Tooltip as LeafletTooltip } from 'react-leaflet';
import polyline from '@mapbox/polyline';
import L from 'leaflet';
import { StravaActivity } from '../types';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icon in react-leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface ActivityMapProps {
  activity: StravaActivity;
  hoverData?: any;
  age?: number | null;
}

function MapBounds({ positions }: { positions: [number, number][] }) {
  const map = useMap();

  useEffect(() => {
    if (positions.length > 0) {
      const bounds = L.latLngBounds(positions);
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [map, positions]);

  return null;
}

export default function ActivityMap({ activity, hoverData, age }: ActivityMapProps) {
  const [positions, setPositions] = useState<[number, number][]>([]);
  const markerRef = useRef<L.Marker>(null);

  useEffect(() => {
    if (activity.map?.summary_polyline) {
      const decoded = polyline.decode(activity.map.summary_polyline);
      setPositions(decoded);
    } else {
      setPositions([]);
    }
  }, [activity]);

  useEffect(() => {
    if (markerRef.current) {
      if (hoverData && hoverData.latlng) {
        markerRef.current.openTooltip();
      } else {
        markerRef.current.closeTooltip();
      }
    }
  }, [hoverData]);

  const getHeartRateZone = (hr: number) => {
    if (!age) return 'N/A';
    const maxHr = 220 - age;
    const percentage = hr / maxHr;
    if (percentage >= 0.9) return 'Peligro (90-100%)';
    if (percentage >= 0.8) return 'Anaeróbica (80-90%)';
    if (percentage >= 0.7) return 'Aeróbica (70-80%)';
    if (percentage >= 0.6) return 'Peso (60-70%)';
    if (percentage >= 0.5) return 'Seguridad (50-60%)';
    return 'Reposo (<50%)';
  };

  if (!activity.map?.summary_polyline || positions.length === 0) {
    return (
      <div className="h-full w-full flex items-center justify-center bg-slate-100 text-slate-500">
        No hay datos de mapa disponibles para esta actividad.
      </div>
    );
  }

  return (
    <MapContainer
      center={positions[0]}
      zoom={13}
      scrollWheelZoom={false}
      style={{ height: '100%', width: '100%', zIndex: 10 }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Polyline positions={positions} color="#FC4C02" weight={4} opacity={0.8} />
      
      {hoverData && hoverData.latlng && (
        <Marker position={hoverData.latlng} ref={markerRef}>
          <LeafletTooltip direction="top" offset={[0, -20]} opacity={1} permanent>
            <div className="text-xs space-y-1 p-1">
              <div className="font-semibold border-b pb-1 mb-1">Datos en {hoverData.time}</div>
              {hoverData.speed !== undefined && <div><span className="text-slate-500">Vel:</span> {hoverData.speed} km/h</div>}
              {hoverData.altitude !== undefined && <div><span className="text-slate-500">Alt:</span> {hoverData.altitude} m</div>}
              {hoverData.hr !== undefined && <div><span className="text-slate-500">FC:</span> {hoverData.hr} bpm</div>}
              {hoverData.hr !== undefined && age && <div><span className="text-slate-500">Zona:</span> {getHeartRateZone(hoverData.hr)}</div>}
              {hoverData.temp !== undefined && <div><span className="text-slate-500">Temp:</span> {hoverData.temp} °C</div>}
            </div>
          </LeafletTooltip>
        </Marker>
      )}

      <MapBounds positions={positions} />
    </MapContainer>
  );
}
