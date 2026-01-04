"use client";

import {
  APIProvider,
  Map,
  AdvancedMarker,
} from "@vis.gl/react-google-maps";
import { Trash2 } from "lucide-react";
import type { Alert, Bin } from "@/lib/types";

const mapStyles: google.maps.MapTypeStyle[] = [
    { elementType: "geometry", stylers: [{ color: "#212121" }] },
    { elementType: "labels.icon", stylers: [{ visibility: "off" }] },
    { elementType: "labels.text.fill", stylers: [{ color: "#757575" }] },
    { elementType: "labels.text.stroke", stylers: [{ color: "#212121" }] },
    { featureType: "administrative", elementType: "geometry", stylers: [{ color: "#757575" }] },
    { featureType: "administrative.country", elementType: "labels.text.fill", stylers: [{ color: "#9e9e9e" }] },
    { featureType: "administrative.land_parcel", stylers: [{ visibility: "off" }] },
    { featureType: "administrative.locality", elementType: "labels.text.fill", stylers: [{ color: "#bdbdbd" }] },
    { featureType: "poi", elementType: "labels.text.fill", stylers: [{ color: "#757575" }] },
    { featureType: "poi.park", elementType: "geometry", stylers: [{ color: "#181818" }] },
    { featureType: "poi.park", elementType: "labels.text.fill", stylers: [{ color: "#616161" }] },
    { featureType: "poi.park", elementType: "labels.text.stroke", stylers: [{ color: "#1b1b1b" }] },
    { featureType: "road", elementType: "geometry.fill", stylers: [{ color: "#2d2d2d" }] },
    { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#8a8a8a" }] },
    { featureType: "road.arterial", elementType: "geometry", stylers: [{ color: "#373737" }] },
    { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#3c3c3c" }] },
    { featureType: "road.highway.controlled_access", elementType: "geometry", stylers: [{ color: "#4e4e4e" }] },
    { featureType: "road.local", elementType: "labels.text.fill", stylers: [{ color: "#616161" }] },
    { featureType: "transit", elementType: "labels.text.fill", stylers: [{ color: "#757575" }] },
    { featureType: "water", elementType: "geometry", stylers: [{ color: "#000000" }] },
    { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#3d3d3d" }] },
];


interface MapViewProps {
  center: { lat: number; lng: number };
  bins: Bin[];
  alerts: Alert[];
  onMarkerClick: (id: string, type: "bin" | "alert") => void;
  onMapClick: (e: google.maps.MapMouseEvent) => void;
}

const BinMarker = ({ onClick }: { onClick: () => void }) => (
  <button onClick={onClick} className="transform transition-transform hover:scale-110">
    <Trash2 className="w-5 h-5 text-blue-500 drop-shadow-lg" />
  </button>
);

const AlertMarker = ({ onClick }: { onClick: () => void }) => (
  <button onClick={onClick} className="relative transform transition-transform hover:scale-110">
     <div className="w-6 h-6 rounded-full bg-red-500/50 flex items-center justify-center animate-pulse">
       <div className="w-3 h-3 rounded-full bg-red-500" />
     </div>
  </button>
);


export function MapView({ center, bins, alerts, onMarkerClick, onMapClick }: MapViewProps) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  if (!apiKey) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-900">
        <p className="text-destructive font-semibold">Google Maps API Key is missing.</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full">
      <APIProvider apiKey={apiKey}>
        <Map
          key={`${center.lat}-${center.lng}`}
          center={center}
          zoom={12}
          mapId="waste-wise-map"
          styles={mapStyles}
          onClick={onMapClick}
          gestureHandling="greedy"
          disableDefaultUI={true}
        >
          {bins.map((bin) => (
            <AdvancedMarker
              key={`bin-${bin.id}`}
              position={{ lat: bin.lat, lng: bin.lng }}
              onClick={() => onMarkerClick(bin.id, "bin")}
            >
              <BinMarker onClick={() => onMarkerClick(bin.id, 'bin')} />
            </AdvancedMarker>
          ))}
          {alerts.map((alert) => (
             <AdvancedMarker
              key={`alert-${alert.id}`}
              position={{ lat: alert.lat, lng: alert.lng }}
              onClick={() => onMarkerClick(alert.id, "alert")}
            >
              <AlertMarker onClick={() => onMarkerClick(alert.id, 'alert')} />
            </AdvancedMarker>
          ))}
        </Map>
      </APIProvider>
    </div>
  );
}
