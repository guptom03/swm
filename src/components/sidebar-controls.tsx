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
  Trash2,
  X,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import type { Alert, City } from "@/lib/types";
import {
  SidebarHeader,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
} from "./ui/sidebar";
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
    <>
      <SidebarHeader className="border-b">
        <div className="p-2 space-y-2">
          <SidebarGroupLabel className="h-auto p-0 text-foreground">
            Location
          </SidebarGroupLabel>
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
        </div>
      </SidebarHeader>

      <SidebarContent className="p-2">
        <SidebarGroup>
          <SidebarGroupLabel>Data Controls</SidebarGroupLabel>
          <div className="space-y-2">
            <Button
              variant="outline"
              className="w-full justify-start"
              onClick={onInitializeData}
            >
              <Map className="mr-2" /> Initialize Demo
            </Button>
            <Button
              className="w-full justify-start"
              onClick={onSimulateAlert}
            >
              <Plus className="mr-2" /> Simulate Alert
            </Button>
            <Button
              variant="destructive"
              className="w-full justify-start"
              onClick={onClearData}
            >
              <Trash className="mr-2" /> Clear Data
            </Button>
          </div>
        </SidebarGroup>

        <Separator className="my-4" />

        <SidebarGroup>
          <SidebarGroupLabel>Active Alerts ({alerts.length})</SidebarGroupLabel>
           <ScrollArea className="h-40">
            <div className="space-y-2 pr-4">
              {alerts.length === 0 ? (
                <p className="text-sm text-muted-foreground p-2">No active alerts.</p>
              ) : (
                alerts.map(alert => (
                  <div key={alert.id} className="flex items-center justify-between p-2 bg-muted/50 rounded-md">
                     <div className="text-sm">
                      <p className="font-medium">Alert #{alert.id.substring(0, 4)}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(alert.timestamp).toLocaleString()}
                      </p>
                    </div>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => onDeleteAlert(alert.id)}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        </SidebarGroup>

        <Separator className="my-4" />
        
        <SidebarGroup>
           <Button
            className="w-full bg-accent text-accent-foreground hover:bg-accent/90"
            onClick={onGetCleanupPlan}
            disabled={isRouteLoading}
          >
            <ClipboardList className="mr-2" /> Generate Cleanup Plan
          </Button>
          {(isRouteLoading || cleanupRoute) && (
            <Card className="mt-4">
              <CardHeader className="p-4">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Bot /> AI Cleanup Strategy
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0 text-sm text-muted-foreground">
                {isRouteLoading ? (
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                    <Skeleton className="h-4 w-2/3" />
                  </div>
                ) : (
                  <p>{cleanupRoute}</p>
                )}
              </CardContent>
            </Card>
          )}
        </SidebarGroup>
      </SidebarContent>
    </>
  );
}
