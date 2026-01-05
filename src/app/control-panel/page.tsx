"use client";

import * as React from "react";
import { SidebarControls } from "@/components/sidebar-controls";
import { MapView } from "@/components/map-view";
import { DetailsPanel } from "@/components/details-panel";
import type { Alert, Bin, City } from "@/lib/types";
import { CITIES, DEMO_DATA } from "@/lib/data";
import { useToast } from "@/hooks/use-toast";
import { getWasteAnalysis, getCleanupRoute } from "@/app/actions";
import { nanoid } from "nanoid";

export default function ControlPanelPage() {
  const [bins, setBins] = React.useState<Bin[]>([]);
  const [alerts, setAlerts] = React.useState<Alert[]>([]);
  const [selectedCity, setSelectedCity] = React.useState<City>(CITIES[0]);
  const [selectedBin, setSelectedBin] = React.useState<Bin | null>(null);
  const [isPanelOpen, setIsPanelOpen] = React.useState(false);
  const [analysisResult, setAnalysisResult] = React.useState<string>("");
  const [isAnalysisLoading, setIsAnalysisLoading] = React.useState(false);
  const [cleanupRoute, setCleanupRoute] = React.useState<string>("");
  const [isRouteLoading, setIsRouteLoading] = React.useState(false);
  const { toast } = useToast();

  React.useEffect(() => {
    handleInitializeData(CITIES[0].id);
  }, []);

  const handleCityChange = (cityId: string) => {
    const city = CITIES.find((c) => c.id === cityId);
    if (city) {
      setSelectedCity(city);
      handleInitializeData(city.id);
    }
  };

  const handleInitializeData = (cityId: keyof typeof DEMO_DATA) => {
    const cityData = DEMO_DATA[cityId];
    setBins(cityData.bins.map((b) => ({ ...b, id: nanoid() })));
    setAlerts(cityData.alerts.map((a) => ({ ...a, id: nanoid(), timestamp: new Date().toISOString() })));
    setCleanupRoute("");
    toast({
      title: "Demo Data Loaded",
      description: `Initialized data for ${CITIES.find(c => c.id === cityId)?.name}.`,
    });
  };

  const handleInitializeAllData = () => {
    let allBins: Bin[] = [];
    let allAlerts: Alert[] = [];
    
    Object.keys(DEMO_DATA).forEach(cityId => {
      const cityData = DEMO_DATA[cityId as keyof typeof DEMO_DATA];
      allBins.push(...cityData.bins.map(b => ({ ...b, id: nanoid() })));
      allAlerts.push(...cityData.alerts.map(a => ({ ...a, id: nanoid(), timestamp: new Date().toISOString() })));
    });

    setBins(allBins);
    setAlerts(allAlerts);
    setCleanupRoute("");
    toast({
      title: "All Demo Data Loaded",
      description: `Initialized data for all cities.`,
    });
  };

  const handleClearData = () => {
    setBins([]);
    setAlerts([]);
    setCleanupRoute("");
    toast({
      title: "Data Cleared",
      description: "All bins and alerts have been removed.",
    });
  };

  const handleGetAnalysis = async (bin: Bin) => {
    setIsAnalysisLoading(true);
    setAnalysisResult("");
    try {
      const result = await getWasteAnalysis(bin.lat, bin.lng);
      setAnalysisResult(result.analysis);
    } catch (error) {
      console.error("Error getting AI analysis:", error);
      toast({
        variant: "destructive",
        title: "Analysis Failed",
        description: "Could not get AI-powered waste analysis.",
      });
      setAnalysisResult("Error: Could not retrieve analysis.");
    } finally {
      setIsAnalysisLoading(false);
    }
  };

  const handleGetCleanupPlan = async () => {
    if (alerts.length === 0) {
      toast({
        title: "No Alerts",
        description: "There are no active alerts to generate a cleanup plan for.",
      });
      return;
    }
    setIsRouteLoading(true);
    setCleanupRoute("");
    try {
      const result = await getCleanupRoute(alerts.map(a => ({ lat: a.lat, lng: a.lng })));
      setCleanupRoute(result.cleanupRoute);
      toast({
        title: "Cleanup Plan Generated",
        description: "AI-suggested cleanup route is now available.",
      });
    } catch (error) {
      console.error("Error getting cleanup route:", error);
      toast({
        variant: "destructive",
        title: "Plan Generation Failed",
        description: "Could not generate a cleanup route.",
      });
    } finally {
      setIsRouteLoading(false);
    }
  };

  const handleMarkerClick = (id: string, type: "bin" | "alert") => {
    if (type === "bin") {
      const bin = bins.find((b) => b.id === id);
      if (bin) {
        setSelectedBin(bin);
        setIsPanelOpen(true);
        handleGetAnalysis(bin);
      }
    } else {
      const alert = alerts.find(a => a.id === id);
       if (alert) {
         toast({
            title: `Alert #${alert.id.substring(0,4)}`,
            description: `Waste overflow detected at ${new Date(alert.timestamp).toLocaleTimeString()}`,
         });
       }
    }
  };

  const handleMapClick = (e: google.maps.MapMouseEvent) => {
    if (e.latLng) {
      const newBin: Bin = {
        id: nanoid(),
        lat: e.latLng.lat(),
        lng: e.latLng.lng(),
        status: "active",
      };
      setBins(prev => [...prev, newBin]);
      toast({
        title: "Bin Added",
        description: `New bin created at the clicked location.`,
      });
    }
  }

  const handleDeleteAlert = (id: string) => {
    setAlerts(alerts.filter(a => a.id !== id));
    toast({
      title: "Alert Resolved",
      description: `Alert has been marked as resolved and removed.`,
    });
  }

  const handleSimulateWaste = () => {
    const city = selectedCity;
    const lat = city.center.lat + (Math.random() - 0.5) * 0.05;
    const lng = city.center.lng + (Math.random() - 0.5) * 0.05;
    const newAlert: Alert = {
        id: nanoid(),
        lat,
        lng,
        timestamp: new Date().toISOString(),
    };
    setAlerts(prev => [...prev, newAlert]);
    toast({
        title: "Waste Alert Simulated!",
        description: `New alert generated in ${city.name}.`,
    });
  }

  return (
    <>
      <div className="flex-1 flex flex-col bg-gray-900 text-white">
        <header className="p-6 border-b border-gray-800 flex justify-between items-center bg-gray-950">
          <div>
             <h1 className="text-2xl font-bold text-red-500 tracking-tight">SYSTEM CONTROL PANEL</h1>
            <p className="text-gray-400 text-sm">Simulation and Testing Environment</p>
          </div>
        </header>
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6 p-6">
          <div className="lg:col-span-1">
            <SidebarControls
              cities={CITIES}
              selectedCityId={selectedCity.id}
              onCityChange={handleCityChange}
              onInitializeData={handleSimulateWaste}
              onInitializeAllData={handleInitializeAllData}
              onClearData={handleClearData}
              onGetCleanupPlan={handleGetCleanupPlan}
              cleanupRoute={cleanupRoute}
              isRouteLoading={isRouteLoading}
              alerts={alerts}
              onDeleteAlert={handleDeleteAlert}
              showSimulateAll={true}
              isControlPanel={true}
            />
          </div>
          <div className="lg:col-span-3 min-h-[400px] lg:min-h-0 rounded-xl overflow-hidden border border-gray-700">
            <MapView
              center={selectedCity.center}
              bins={bins}
              alerts={alerts}
              onMarkerClick={handleMarkerClick}
              onMapClick={handleMapClick}
            />
          </div>
        </div>
      </div>
      {selectedBin && (
        <DetailsPanel
          bin={selectedBin}
          isOpen={isPanelOpen}
          onOpenChange={setIsPanelOpen}
          analysisResult={analysisResult}
          isAnalysisLoading={isAnalysisLoading}
          onRefreshAnalysis={() => handleGetAnalysis(selectedBin)}
        />
      )}
    </>
  );
}
    