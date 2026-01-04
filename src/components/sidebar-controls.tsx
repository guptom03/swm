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
  Map,
  Trash,
  X,
  Settings,
  Flame,
  LogOut,
  Code,
  ShieldCheck,
  Users,
  Globe,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Alert, City } from "@/lib/types";
import { Skeleton } from "./ui/skeleton";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./ui/accordion";
import { getAuth, signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { useUser, setDocumentNonBlocking } from "@/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { useFirestore } from "@/firebase";
import React from "react";
import { useToast } from "@/hooks/use-toast";
import { UserManagement } from "./user-management";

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

  const handleSignOut = () => {
    const auth = getAuth();
    signOut(auth);
    router.push("/login");
  };

  const handleMakeDeveloper = () => {
    if(user) {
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
    if(user) {
        const adminRoleRef = doc(firestore, `roles_admin/${user.uid}`);
        setDocumentNonBlocking(adminRoleRef, { enabled: true }, {});
        toast({
          title: "Admin Role Granted!",
          description: "You have been granted admin privileges.",
        });
    }
  }

  return (
    <div className="space-y-6 flex flex-col h-full">
      <Card>
        <CardHeader className="p-4">
          <CardTitle className="text-gray-500 text-xs font-bold uppercase tracking-wider">Location</CardTitle>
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
      
      <Card>
        <CardHeader className="p-4">
          <CardTitle className="text-blue-600 text-xs font-bold uppercase tracking-wider">AI Control Unit</CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0 space-y-2">
          <Button
            className="w-full justify-center bg-accent hover:bg-accent/90 text-white font-bold"
            onClick={onGetCleanupPlan}
            disabled={isRouteLoading}
          >
            <Bot className="mr-2" /> GENERATE SMART CLEANUP PLAN
          </Button>
        </CardContent>
      </Card>
      
      {(isRouteLoading || cleanupRoute) && (
          <Card className="bg-blue-50 border border-blue-200">
            <CardHeader className="p-4">
              <CardTitle className="flex items-center gap-2 text-sm text-blue-600">
                <Bot /> GEMINI CLEANUP STRATEGY
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0 text-sm text-gray-700">
              {isRouteLoading ? (
                <div className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
              ) : (
                <p className="leading-relaxed">{cleanupRoute}</p>
              )}
            </CardContent>
          </Card>
        )}

      <Card>
        <CardHeader className="p-4">
          <CardTitle className="text-gray-500 text-xs font-bold uppercase tracking-wider">Active Alerts ({alerts.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          <ScrollArea className="h-40">
            <div className="space-y-3 pr-2">
              {alerts.length === 0 ? (
                <p className="text-sm text-gray-500 italic text-center py-4">No incidents recorded...</p>
              ) : (
                alerts.map(alert => (
                  <div key={alert.id} className="flex items-center justify-between p-2 bg-red-100 border-l-4 border-red-500 rounded text-xs">
                     <div>
                      <p className="font-bold text-red-600">Alert #{alert.id.substring(0, 4)}</p>
                      <p className="text-gray-500">
                        {new Date(alert.timestamp).toLocaleString()}
                      </p>
                    </div>
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-gray-500 hover:text-gray-900" onClick={() => onDeleteAlert(alert.id)}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

       {isAdmin && (
          <Card>
            <CardHeader className="p-4">
              <CardTitle className="text-gray-500 text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                <Users className="h-4 w-4" /> User Management
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <UserManagement />
            </CardContent>
          </Card>
        )}

      <div className="mt-auto">
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="item-1" className="border-t">
              <AccordionTrigger className="text-xs uppercase font-bold text-gray-500 hover:no-underline">
                <div className="flex items-center gap-2">
                  <Code className="h-4 w-4"/>
                  Developer Panel
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-2 pt-2">
                   {!isDeveloper && (
                     <Button
                      variant="outline"
                      className="w-full justify-start text-sm"
                      onClick={handleMakeDeveloper}
                    >
                      <Code className="mr-2" /> Enable Developer Role
                    </Button>
                  )}
                  {isDeveloper && (
                    <>
                      <Button
                        variant="destructive"
                        className="w-full justify-start text-sm"
                        onClick={handleMakeAdmin}
                        >
                        <ShieldCheck className="mr-2" /> Grant Admin Privileges
                        </Button>
                      <Button
                          variant="outline"
                          className="w-full justify-start text-sm"
                          onClick={onInitializeData}
                        >
                          <Map className="mr-2" /> Initialize Demo Data
                        </Button>
                        {showSimulateAll && onInitializeAllData && (
                          <Button
                            variant="outline"
                            className="w-full justify-start text-sm"
                            onClick={onInitializeAllData}
                          >
                            <Globe className="mr-2" /> Simulate All Data
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          className="w-full justify-start text-sm text-gray-500 hover:text-red-500"
                          onClick={onClearData}
                        >
                          <Trash className="mr-2" /> Clear All Data
                        </Button>
                    </>
                  )}
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        <div className="border-t mt-2 pt-2">
          {user && (
            <Button variant="ghost" className="w-full justify-start" onClick={handleSignOut}>
                <LogOut className="mr-2" /> Sign Out
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
