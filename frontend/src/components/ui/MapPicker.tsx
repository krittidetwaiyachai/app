import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix default marker icon issue
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Create red marker icon for complaint locations
export const redMarkerIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
  iconRetinaUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

interface MapPickerProps {
  latitude?: number | null;
  longitude?: number | null;
  onLocationChange: (lat: number, lng: number) => void;
}

function LocationMarker({ onLocationChange, initialLat, initialLng }: { 
  onLocationChange: (lat: number, lng: number) => void;
  initialLat?: number | null;
  initialLng?: number | null;
}) {
  const [position, setPosition] = useState<[number, number] | null>(
    initialLat && initialLng ? [initialLat, initialLng] : null
  );

  useMapEvents({
    click(e: { latlng: { lat: number; lng: number } }) {
      const { lat, lng } = e.latlng;
      setPosition([lat, lng]);
      onLocationChange(lat, lng);
    },
  });

  return position === null ? null : (
    <Marker position={position} />
  );
}

export function MapPicker({ latitude, longitude, onLocationChange }: MapPickerProps) {
  const [hasLocation, setHasLocation] = useState(false);
  const defaultCenter: [number, number] = [13.7563, 100.5018]; // Bangkok

  useEffect(() => {
    // Try to get user's current location
    if (navigator.geolocation && !latitude && !longitude) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude: lat, longitude: lng } = position.coords;
          onLocationChange(lat, lng);
          setHasLocation(true);
        },
        () => {
          // Use default location if geolocation fails
          setHasLocation(true);
        }
      );
    } else {
      setHasLocation(true);
    }
  }, []);

  const center: [number, number] = latitude && longitude 
    ? [latitude, longitude] 
    : defaultCenter;

  if (!hasLocation) {
    return (
      <div className="w-full h-64 bg-slate-100 rounded-xl flex items-center justify-center">
        <div className="text-slate-500">กำลังโหลดแผนที่...</div>
      </div>
    );
  }

  return (
    <div className="w-full h-64 rounded-xl overflow-hidden border-2 border-slate-200">
      <MapContainer
        center={center}
        zoom={latitude && longitude ? 15 : 13}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <LocationMarker
          onLocationChange={onLocationChange}
          initialLat={latitude}
          initialLng={longitude}
        />
      </MapContainer>
    </div>
  );
}

