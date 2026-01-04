import type { Timestamp } from "firebase/firestore";

export type Bin = {
  id: string;
  lat: number;
  lng: number;
  status: "active" | "maintenance" | "inactive";
};

export type Alert = {
  id:string;
  lat: number;
  lng: number;
  timestamp: string;
};

export type Report = {
  id: string;
  userId: string;
  title: string;
  description: string;
  location: string;
  status: "open" | "in_progress" | "closed";
  createdAt: Timestamp;
}

export type City = {
  name: string;
  id: "delhi" | "mumbai" | "bangalore" | "chennai" | "kolkata";
  center: {
    lat: number;
    lng: number;
  };
};

export type DemoData = {
  bins: Omit<Bin, "id">[];
  alerts: Omit<Alert, "id" | "timestamp">[];
};
