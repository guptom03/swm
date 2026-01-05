"use client";

import { Button } from "@/components/ui/button";
import {
  Bot,
  Trash,
  X,
  LogOut,
  Code,
  ShieldCheck,
  Users,
  Globe,
  PlusCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Alert, City } from "@/lib/types";
import { Skeleton } from "./ui/skeleton";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./ui/accordion";
import { getAuth, signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { useUser, setDocumentNonBlocking } from "@/firebase";
import { doc, getDoc } from "firebase/firestore";
import { useFirestore } from "@/firebase";
import React from "react";
import { useToast } from "@/hooks/use-toast";
import { UserManagement } from "./user-management";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";


interface SidebarControlsProps {
  cities: City[];
  selectedCityId: string;
  onCityChange: (cityId: string) => void;
  onInitializeData: () => void;
  onInitializeAllData?: () => void;
  onClearData: () => void;
  onGetCleanupPlan: () => void;
  cleanupRoute: string;
  isRouteLoading: boolean;
  alerts: Alert[];
  onDeleteAlert: (id: string) => void;
  showSimulateAll?: boolean;
  isControlPanel?: boolean;
}

export function SidebarControls({
  cities,
  selectedCityId,
  onCityChange,
  onInitializeData,
  onInitializeAllData,
  onClearData,
  onGetCleanupPlan,
  cleanupRoute,
  isRouteLoading,
  alerts,
  onDeleteAlert,
  showSimulateAll = false,
  isControlPanel = false,
}: SidebarControlsProps) {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isDeveloper, setIsDeveloper] = React.useState(false);
  const [isAdmin, setIsAdmin] = React.useState(false);

  React.useEffect(() => {
    if (user) {
      const checkRoles = async () => {
        if (!firestore) return;
        const devRoleDoc = doc(firestore, `roles_developer/${user.uid}`);
        const devDocSnapshot = await getDoc(devRoleDoc);
        if (devDocSnapshot.exists()) {
          setIsDeveloper(true);
        }

        const adminRoleDoc = doc(firestore, `roles_admin/${user.uid}`);
        const adminDocSnapshot = await getDoc(adminRoleDoc);
        if (adminDocSnapshot.exists()) {
          setIsAdmin(true);
        }
      };
      checkRoles();
    }
  }, [user, firestore]);

  const handleSignOut = async () => {
    const auth = getAuth();
    await signOut(auth);
    router.push("/login");
  };

  const handleMakeDeveloper = () => {
    if(user && firestore) {
      const devRoleRef = doc(firestore, `roles_developer/${user.uid}`);
      setDocumentNonBlocking(devRoleRef, { enabled: true }, {});
      toast({
        title: "Developer Role Granted!",
        description: "You now have access to the developer panel. Refreshing...",
      });
      setTimeout(() => window.location.reload(), 2000);
    }
  };
  
  const handleMakeAdmin = () => {
    if(user && firestore) {
        const adminRoleRef = doc(firestore, `roles_admin/${user.uid}`);
        setDocumentNonBlocking(adminRoleRef, { enabled: true }, {});
        toast({
          title: "Admin Role Granted!",
          description: "You have been granted admin privileges.",
        });
    }
  }

  return (
    <div className="space-y-6 flex flex-col h-full text-white">
      {isControlPanel && (
        <Card className="bg-gray-800 border-gray-700">
           <CardHeader className="p-5 pb-3">
             <CardTitle className="text-gray-400 text-xs font-bold uppercase mb-1">City Selector</CardTitle>
          </CardHeader>
          <CardContent className="p-5 pt-0">
            <Select value={selectedCityId} onValueChange={onCityChange}>
              <SelectTrigger className="w-full bg-gray-900 border-gray-600">
                <SelectValue placeholder="Select a city" />
              </SelectTrigger>
              <SelectContent>
                {cities.map(city => (
                  <SelectItem key={city.id} value={city.id}>{city.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      )}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader className="p-5">
          <CardTitle className="text-gray-400 text-xs font-bold uppercase mb-1">Total Alerts</CardTitle>
          <p className="text-4xl font-mono text-red-500 font-bold">{alerts.length}</p>
        </CardHeader>
      </Card>
      
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader className="p-5">
           <h3 className="text-blue-400 text-xs font-bold uppercase">AI Control Unit</h3>
        </CardHeader>
        <CardContent className="p-5 pt-0 flex flex-col gap-3">
          <Button onClick={onInitializeData} className="w-full py-3 bg-red-600 hover:bg-red-700 transition font-bold rounded-lg text-sm shadow-lg shadow-red-900/20">
              SIMULATE ALERT
          </Button>
          {showSimulateAll && onInitializeAllData && (
             <Button onClick={onInitializeAllData} variant="secondary" className="w-full py-3 bg-gray-600 hover:bg-gray-700 transition font-bold rounded-lg text-sm">
                <Globe className="mr-2"/>
                SIMULATE ALL
            </Button>
          )}
          <Button
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 transition font-bold rounded-lg text-sm border border-blue-400"
            onClick={onGetCleanupPlan}
            disabled={isRouteLoading}
          >
            <Bot className="mr-2" /> GENERATE CLEANUP PLAN
          </Button>
        </CardContent>
      </Card>
      
      {(isRouteLoading || cleanupRoute) && (
          <Card className="bg-blue-900/20 border-blue-800">
            <CardHeader className="p-4">
              <CardTitle className="flex items-center gap-2 text-sm text-blue-400 font-bold">
                <Bot /> GEMINI CLEANUP STRATEGY
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0 text-sm text-gray-300">
              {isRouteLoading ? (
                <div className="space-y-2">
                  <Skeleton className="h-4 w-full bg-gray-700" />
                  <Skeleton className="h-4 w-5/6 bg-gray-700" />
                  <Skeleton className="h-4 w-2/3 bg-gray-700" />
                </div>
              ) : (
                <p className="leading-relaxed">{cleanupRoute}</p>
              )}
            </CardContent>
          </Card>
        )}

      <Card className="bg-gray-800 border-gray-700">
        <CardHeader className="p-5">
          <CardTitle className="text-gray-400 text-xs font-bold uppercase">Recent Incident Logs</CardTitle>
        </CardHeader>
        <CardContent className="p-5 pt-0">
          <ScrollArea className="h-40">
            <div className="space-y-3 pr-2">
              {alerts.length === 0 ? (
                <p className="text-xs text-gray-500 italic">No incidents recorded...</p>
              ) : (
                alerts.map(alert => (
                  <div key={alert.id} className="p-2 bg-red-900/20 border-l-4 border-red-500 rounded text-[10px] relative">
                     <p className="text-red-400 font-bold">DETECTED: Alert #{alert.id.substring(0, 4)}</p>
                      <p className="text-gray-500">
                        {new Date(alert.timestamp).toLocaleString()}
                      </p>
                    <Button variant="ghost" size="icon" className="h-5 w-5 text-gray-500 hover:text-white absolute top-1 right-1" onClick={() => onDeleteAlert(alert.id)}>
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

       {isAdmin && (
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader className="p-4">
              <CardTitle className="text-gray-400 text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                <Users className="h-4 w-4" /> User Management
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <UserManagement />
            </CardContent>
          </Card>
        )}

      {!isControlPanel && (
        <div className="mt-auto">
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="item-1" className="border-t border-gray-700">
                <AccordionTrigger className="text-xs uppercase font-bold text-gray-400 hover:no-underline">
                  <div className="flex items-center gap-2">
                    <Code className="h-4 w-4"/>
                    Developer Panel
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-2 pt-2">
                    <Button
                        variant="destructive"
                        className="w-full justify-start text-sm"
                        onClick={handleMakeAdmin}
                        disabled={!isDeveloper}
                        >
                        <ShieldCheck className="mr-2" /> Grant Admin Privileges
                    </Button>
                     <Button
                        variant="destructive"
                        className="w-full justify-start text-sm"
                        onClick={handleMakeDeveloper}
                        disabled={isDeveloper}
                        >
                        <PlusCircle className="mr-2" /> Grant Developer Role
                    </Button>
                    <Button
                        variant="ghost"
                        className="w-full justify-start text-sm text-gray-500 hover:text-red-500"
                        onClick={onClearData}
                        disabled={!isDeveloper}
                    >
                        <Trash className="mr-2" /> Clear All Data
                    </Button>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          <div className="border-t border-gray-700 mt-2 pt-2">
            {user && (
              <Button variant="ghost" className="w-full justify-start text-gray-400 hover:bg-gray-700 hover:text-white" onClick={handleSignOut}>
                  <LogOut className="mr-2" /> Sign Out
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
    