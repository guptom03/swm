"use client";

import {
  APIProvider,
  Map,
  AdvancedMarker,
} from "@vis.gl/react-google-maps";
import { Trash2 } from "lucide-react";
import type { Alert, Bin } from "@/lib/types";

const mapStyles: google.maps.MapTypeStyle[] = [];


interface MapViewProps {
  center: { lat: number; lng: number };
  bins: Bin[];
  alerts: Alert[];
  onMarkerClick: (id: string, type: "bin" | "alert") => void;
  onMapClick: (e: google.maps.MapMouseEvent) => void;
}

const BinMarker = ({ onClick }: { onClick: () => void }) => (
  <button onClick={onClick} className="transform transition-transform hover:scale-110">
    <Trash2 className="w-5 h-5 text-blue-600 drop-shadow-lg" />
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
      <div className="w-full h-full flex items-center justify-center bg-gray-100">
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
