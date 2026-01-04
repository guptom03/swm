"use client";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Bin } from "@/lib/types";
import { Bot, RefreshCw } from "lucide-react";
import { Skeleton } from "./ui/skeleton";

interface DetailsPanelProps {
  bin: Bin | null;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  analysisResult: string;
  isAnalysisLoading: boolean;
  onRefreshAnalysis: () => void;
}

export function DetailsPanel({
  bin,
  isOpen,
  onOpenChange,
  analysisResult,
  isAnalysisLoading,
  onRefreshAnalysis,
}: DetailsPanelProps) {
  if (!bin) return null;

  const getStatusVariant = (status: Bin['status']) => {
    switch (status) {
      case 'active':
        return 'default';
      case 'maintenance':
        return 'secondary';
      case 'inactive':
        return 'destructive';
      default:
        return 'outline';
    }
  }

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="w-[400px] sm:w-[540px] flex flex-col bg-gray-950 border-gray-800">
        <SheetHeader>
          <SheetTitle className="font-headline text-red-400 uppercase tracking-widest">Bin Details</SheetTitle>
          <SheetDescription>
            Detailed information and AI analysis for the selected bin.
          </SheetDescription>
        </SheetHeader>
        <div className="flex-1 py-4 space-y-4 overflow-y-auto">
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-lg">Bin ID: {bin.id.substring(0, 8)}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p><strong>Latitude:</strong> {bin.lat.toFixed(5)}</p>
              <p><strong>Longitude:</strong> {bin.lng.toFixed(5)}</p>
              <div className="flex items-center gap-2">
                <strong>Status:</strong> <Badge variant={getStatusVariant(bin.status)}>{bin.status}</Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg text-blue-400">
                <Bot /> GEMINI AI ANALYSIS
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-sm text-gray-300 min-h-[80px]">
                {isAnalysisLoading ? (
                   <div className="space-y-2">
                    <Skeleton className="h-4 w-full bg-gray-800" />
                    <Skeleton className="h-4 w-full bg-gray-800" />
                    <Skeleton className="h-4 w-5/6 bg-gray-800" />
                  </div>
                ) : (
                  <p className="leading-relaxed">{analysisResult}</p>
                )}
              </div>
               <Button variant="outline" size="sm" onClick={onRefreshAnalysis} disabled={isAnalysisLoading}>
                <RefreshCw className={`mr-2 h-4 w-4 ${isAnalysisLoading ? "animate-spin" : ""}`} />
                Refresh Analysis
              </Button>
            </CardContent>
          </Card>
        </div>
        <SheetFooter>
          <Button onClick={() => onOpenChange(false)} variant="secondary">Close</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
