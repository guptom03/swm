import type { City, DemoData } from "./types";

export const CITIES: City[] = [
  { name: "Delhi", id: "delhi", center: { lat: 28.6139, lng: 77.209 } },
  { name: "Mumbai", id: "mumbai", center: { lat: 19.076, lng: 72.8777 } },
  { name: "Bangalore", id: "bangalore", center: { lat: 12.9716, lng: 77.5946 } },
  { name: "Chennai", id: "chennai", center: { lat: 13.0827, lng: 80.2707 } },
  { name: "Kolkata", id: "kolkata", center: { lat: 22.5726, lng: 88.3639 } },
];

export const DEMO_DATA: Record<City["id"], DemoData> = {
  delhi: {
    bins: [
      { lat: 28.6315, lng: 77.2167, status: "active" },
      { lat: 28.6142, lng: 77.2022, status: "active" },
      { lat: 28.6358, lng: 77.2245, status: "maintenance" },
      { lat: 28.612, lng: 77.2311, status: "inactive" },
      { lat: 28.6562, lng: 77.241, status: "active" },
    ],
    alerts: [
      { lat: 28.6315, lng: 77.2167 },
      { lat: 28.6142, lng: 77.2022 },
    ],
  },
  mumbai: {
    bins: [
      { lat: 19.076, lng: 72.8777, status: "active" },
      { lat: 19.0213, lng: 72.8424, status: "active" },
      { lat: 19.091, lng: 72.862, status: "maintenance" },
      { lat: 19.11, lng: 72.85, status: "active" },
      { lat: 18.922, lng: 72.8347, status: "inactive" },
    ],
    alerts: [
      { lat: 19.076, lng: 72.8777 }, 
      { lat: 19.0213, lng: 72.8424 }
    ],
  },
  bangalore: {
    bins: [
      { lat: 12.9716, lng: 77.5946, status: "active" },
      { lat: 12.979, lng: 77.594, status: "maintenance" },
      { lat: 12.96, lng: 77.6, status: "active" },
      { lat: 12.98, lng: 77.6, status: "inactive" },
      { lat: 12.965, lng: 77.58, status: "active" },
    ],
    alerts: [
      { lat: 12.9716, lng: 77.5946 },
      { lat: 12.96, lng: 77.6 }
    ],
  },
  chennai: {
    bins: [
      { lat: 13.0827, lng: 80.2707, status: "active" },
      { lat: 13.06, lng: 80.28, status: "active" },
      { lat: 13.09, lng: 80.27, status: "maintenance" },
      { lat: 13.05, lng: 80.26, status: "active" },
      { lat: 13.08, lng: 80.25, status: "inactive" },
    ],
    alerts: [
      { lat: 13.0827, lng: 80.2707 }, 
      { lat: 13.06, lng: 80.28 }
    ],
  },
  kolkata: {
    bins: [
      { lat: 22.5726, lng: 88.3639, status: "active" },
      { lat: 22.56, lng: 88.37, status: "maintenance" },
      { lat: 22.58, lng: 88.36, status: "active" },
      { lat: 22.565, lng: 88.365, status: "inactive" },
      { lat: 22.57, lng: 88.35, status: "active" },
    ],
    alerts: [
      { lat: 22.5726, lng: 88.3639 }, 
      { lat: 22.58, lng: 88.36 }
    ],
  },
};
