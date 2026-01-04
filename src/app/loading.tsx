import { Skeleton } from "@/components/ui/skeleton";
import { Recycle } from "lucide-react";

export default function Loading() {
  return (
    <div className="flex min-h-screen">
      <div className="w-72 border-r border-gray-800 p-4 flex flex-col gap-8 bg-gray-950">
        <div className="flex items-center justify-center gap-2 font-headline font-bold text-lg text-primary">
            <Recycle className="w-6 h-6" />
            <h1>WasteWise AI</h1>
        </div>
        <div className="space-y-4">
            <Skeleton className="h-10 w-full bg-gray-800" />
            <Skeleton className="h-10 w-full bg-gray-800" />
            <Skeleton className="h-10 w-full bg-gray-800" />
        </div>
         <div className="space-y-4">
            <Skeleton className="h-4 w-24 mb-2 bg-gray-800" />
            <Skeleton className="h-20 w-full bg-gray-800" />
        </div>
        <div className="space-y-4">
            <Skeleton className="h-10 w-full bg-gray-800" />
            <Skeleton className="h-24 w-full bg-gray-800" />
        </div>
      </div>
      <div className="flex-1 bg-background" />
    </div>
  );
}
