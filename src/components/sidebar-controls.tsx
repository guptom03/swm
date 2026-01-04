"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
  Bot,
  ClipboardList,
  Map,
  Plus,
  Trash,
  X,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import type { Alert, City } from "@/lib/types";
import { Skeleton } from "./ui/skeleton";

interface SidebarControlsProps {
  cities: City[];
  selectedCityId: string;
  onCityChange: (cityId: string) => void;
  onInitializeData: () => void;
  onClearData: () => void;
  onSimulateAlert: () => void;
  onGetCleanupPlan: () => void;
  cleanupRoute: string;
  isRouteLoading: boolean;
  alerts: Alert[];
  onDeleteAlert: (id: string) => void;
}

export function SidebarControls({
  cities,
  selectedCityId,
  onCityChange,
  onInitializeData,
  onClearData,
  onSimulateAlert,
  onGetCleanupPlan,
  cleanupRoute,
  isRouteLoading,
  alerts,
  onDeleteAlert,
}: SidebarControlsProps) {
  return (
    <div className="space-y-6">
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader className="p-4">
          <CardTitle className="text-gray-400 text-xs font-bold uppercase tracking-wider">Location</CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          <Select value={selectedCityId} onValueChange={onCityChange}>
            <SelectTrigger>
              <SelectValue placeholder="Select a city" />
            </SelectTrigger>
            <SelectContent>
              {cities.map((city) => (
                <SelectItem key={city.id} value={city.id}>
                  {city.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>
      
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader className="p-4">
          <CardTitle className="text-gray-400 text-xs font-bold uppercase tracking-wider">AI Control Unit</CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0 space-y-2">
           <Button
            className="w-full justify-center bg-primary hover:bg-primary/90 font-bold shadow-lg shadow-red-900/20"
            onClick={onSimulateAlert}
          >
            <Plus className="mr-2" /> SIMULATE WASTE DETECTION
          </Button>
          <Button
            className="w-full justify-center bg-accent hover:bg-accent/90 font-bold border border-blue-400"
            onClick={onGetCleanupPlan}
            disabled={isRouteLoading}
          >
            <Bot className="mr-2" /> GENERATE SMART CLEANUP PLAN
          </Button>
        </CardContent>
      </Card>
      
      {(isRouteLoading || cleanupRoute) && (
          <Card className="bg-blue-900/20 border border-blue-800">
            <CardHeader className="p-4">
              <CardTitle className="flex items-center gap-2 text-sm text-blue-400">
                <Bot /> GEMINI CLEANUP STRATEGY
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0 text-sm text-gray-300">
              {isRouteLoading ? (
                <div className="space-y-2">
                  <Skeleton className="h-4 w-full bg-gray-800" />
                  <Skeleton className="h-4 w-5/6 bg-gray-800" />
                  <Skeleton className="h-4 w-2/3 bg-gray-800" />
                </div>
              ) : (
                <p className="leading-relaxed">{cleanupRoute}</p>
              )}
            </CardContent>
          </Card>
        )}

      <Card className="bg-gray-800 border-gray-700">
        <CardHeader className="p-4">
          <CardTitle className="text-gray-400 text-xs font-bold uppercase tracking-wider">Active Alerts ({alerts.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          <ScrollArea className="h-40">
            <div className="space-y-3 pr-2">
              {alerts.length === 0 ? (
                <p className="text-sm text-gray-500 italic text-center py-4">No incidents recorded...</p>
              ) : (
                alerts.map(alert => (
                  <div key={alert.id} className="flex items-center justify-between p-2 bg-red-900/20 border-l-4 border-red-500 rounded text-xs">
                     <div>
                      <p className="font-bold text-red-400">Alert #{alert.id.substring(0, 4)}</p>
                      <p className="text-gray-500">
                        {new Date(alert.timestamp).toLocaleString()}
                      </p>
                    </div>
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-gray-500 hover:text-white" onClick={() => onDeleteAlert(alert.id)}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      <Separator className="my-4 border-gray-700" />
      
      <div className="space-y-2">
         <Button
            variant="outline"
            className="w-full justify-start text-sm"
            onClick={onInitializeData}
          >
            <Map className="mr-2" /> Initialize Demo Data
          </Button>
          <Button
            variant="ghost"
            className="w-full justify-start text-sm text-gray-400 hover:text-white"
            onClick={onClearData}
          >
            <Trash className="mr-2" /> Clear All Data
          </Button>
      </div>

    </div>
  );
}
