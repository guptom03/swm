"use server";

import { aiAssistedWasteAnalysis } from "@/ai/flows/ai-assisted-waste-analysis";
import { suggestCleanupRoutes } from "@/ai/flows/suggest-cleanup-routes";
import { z } from "zod";

const wasteAnalysisInput = z.object({
  lat: z.number(),
  lng: z.number(),
});

export async function getWasteAnalysis(lat: number, lng: number) {
  const validatedInput = wasteAnalysisInput.parse({ lat, lng });
  return await aiAssistedWasteAnalysis({
    latitude: validatedInput.lat,
    longitude: validatedInput.lng,
  });
}

const cleanupRouteInput = z.object({
  alerts: z.array(z.object({
    lat: z.number(),
    lng: z.number(),
  }))
});

export async function getCleanupRoute(alerts: {lat: number, lng: number}[]) {
  const validatedInput = cleanupRouteInput.parse({ alerts });
  return await suggestCleanupRoutes({
    alertLocations: validatedInput.alerts,
  });
}
