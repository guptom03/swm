"use client";

import { MapView } from "@/components/map-view";
import { Button } from "@/components/ui/button";
import { CITIES, DEMO_DATA } from "@/lib/data";
import type { Bin } from "@/lib/types";
import { Circle, MapPin, Trash2 } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { MainLayout } from "@/components/main-layout";
import { useUser } from "@/firebase";
import { useRouter } from "next/navigation";

const StatCard = ({ title, value, icon }: { title: string, value: number, icon: React.ReactNode }) => (
    <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-4 flex flex-col">
        <div className="flex items-center gap-2 text-gray-300">
            {icon}
            <h3 className="text-sm font-semibold">{title}</h3>
        </div>
        <p className="text-4xl font-bold mt-2 text-white">{value}</p>
    </div>
);

export default function Home() {
    const { user, isUserLoading } = useUser();
    const router = useRouter();
    const [bins] = React.useState<Bin[]>(() => {
        const allBins: Bin[] = [];
        let i = 0;
        for (const cityId in DEMO_DATA) {
            allBins.push(...DEMO_DATA[cityId as keyof typeof DEMO_DATA].bins.map(b => ({ ...b, id: `bin-${i++}` })));
        }
        return allBins;
    });

    const stats = React.useMemo(() => {
        return {
            total: bins.length,
            active: bins.filter(b => b.status === 'active').length,
            inactive: bins.filter(b => b.status === 'inactive' || b.status === 'maintenance').length,
        };
    }, [bins]);

    // This effect handles redirection for LOGGED-IN users.
    // If the user is not logged in, they will remain on this public page.
    React.useEffect(() => {
        if (!isUserLoading && user) {
            // If the user is logged in, redirect them away from the public landing page.
            // Let the role-based routing from the previous implementation handle where they go.
            // For simplicity, we'll redirect to /dashboard and let that page decide.
            // In a more complex app, you might check roles here.
            router.replace('/dashboard'); 
        }
    }, [user, isUserLoading, router]);

    return (
        <MainLayout>
            <div className="relative w-full h-screen">
                <div className="absolute inset-0 z-0">
                    <MapView center={CITIES[0].center} bins={bins} alerts={[]} onMapClick={() => {}} onMarkerClick={() => {}} />
                </div>

                <div className="absolute inset-0 z-10 bg-black/30"></div>

                <div className="absolute inset-0 z-20 flex flex-col">
                    <header className="p-4 flex justify-between items-center">
                        <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                           <Trash2 /> WasteWise AI
                        </h1>
                        <Link href="/login">
                            <Button variant="secondary">
                                Login / Sign Up
                            </Button>
                        </Link>
                    </header>
                    <main className="flex-1 flex flex-col justify-center items-center text-center p-4">
                        <div className="max-w-2xl">
                             <h2 className="text-5xl font-extrabold text-white drop-shadow-lg">
                                Intelligent Waste Management for Smarter Cities
                            </h2>
                            <p className="text-lg mt-4 text-gray-200 drop-shadow-md">
                                Real-time monitoring and AI-powered analytics to keep our communities clean.
                            </p>
                        </div>
                       
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12 max-w-4xl w-full">
                            <StatCard title="Total Bins Monitored" value={stats.total} icon={<MapPin />} />
                            <StatCard title="Active Bins" value={stats.active} icon={<Circle className="text-green-400" />} />
                            <StatCard title="Inactive / Maintenance" value={stats.inactive} icon={<Circle className="text-red-400" />} />
                        </div>
                    </main>
                </div>
            </div>
        </MainLayout>
    );
}