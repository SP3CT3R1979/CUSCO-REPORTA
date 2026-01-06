import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Incidencia, Severidad } from '../types';

// Fix Leaflet icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const CUSCO_CENTER: [number, number] = [-13.5319, -71.9675];

interface PickerProps {
  onLocationSelect: (lat: number, lon: number) => void;
  initialPos?: { lat: number; lon: number } | null;
}

const LocationMarker = ({ onLocationSelect, initialPos }: PickerProps) => {
  const [position, setPosition] = useState<L.LatLng | null>(initialPos ? L.latLng(initialPos.lat, initialPos.lon) : null);
  const map = useMap();

  useEffect(() => {
    if (initialPos) {
      const latlng = L.latLng(initialPos.lat, initialPos.lon);
      setPosition(latlng);
      map.flyTo(latlng, 16);
    }
  }, [initialPos, map]);

  useMapEvents({
    click(e) {
      setPosition(e.latlng);
      onLocationSelect(e.latlng.lat, e.latlng.lng);
    },
  });

  return position === null ? null : (
    <Marker position={position} />
  );
};

export const MapPicker: React.FC<PickerProps> = ({ onLocationSelect, initialPos }) => (
  <MapContainer center={CUSCO_CENTER} zoom={14} className="h-full w-full">
    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
    <LocationMarker onLocationSelect={onLocationSelect} initialPos={initialPos} />
  </MapContainer>
);

export const PublicMap: React.FC<{ incidents: Incidencia[] }> = ({ incidents }) => (
  <MapContainer center={CUSCO_CENTER} zoom={13} className="h-full w-full">
    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
    {incidents.filter(i => i.ubicacion).map(inc => (
      <Marker key={inc.id} position={[inc.ubicacion!.lat, inc.ubicacion!.lon]}>
        <Popup>
          <div className="p-1">
            <h4 className="font-bold text-xs">{inc.titulo}</h4>
            <p className="text-[10px] m-0">{inc.distrito}</p>
            <span className="text-[9px] bg-gray-100 px-1 rounded">{inc.estado}</span>
          </div>
        </Popup>
      </Marker>
    ))}
  </MapContainer>
);