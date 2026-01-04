"use client";

import * as React from "react";
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, doc, setDoc, deleteDoc, getDocs } from "firebase/firestore";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "./ui/scroll-area";
import { Skeleton } from "./ui/skeleton";
import type { User as AuthUser } from 'firebase/auth';
import { useUser } from "@/firebase";

// This type might need to be expanded based on your actual user data structure in Firestore
interface UserProfile {
  id: string;
  email: string;
  username: string;
  // Add other profile fields if they exist
}

export function UserManagement() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const { user: currentUser } = useUser();

  const [reporterRoles, setReporterRoles] = React.useState<Map<string, boolean>>(new Map());
  const [isRolesLoading, setIsRolesLoading] = React.useState(true);

  // Fetch all user profiles
  const usersQuery = useMemoFirebase(() => collection(firestore, "users"), [firestore]);
  const { data: users, isLoading: usersLoading } = useCollection<UserProfile>(usersQuery);

  // Fetch all reporter roles
  const reportersQuery = useMemoFirebase(() => collection(firestore, "roles_reporter"), [firestore]);
  
  React.useEffect(() => {
    if (!reportersQuery) return;
    setIsRolesLoading(true);
    const getRoles = async () => {
        const querySnapshot = await getDocs(reportersQuery);
        const roles = new Map<string, boolean>();
        querySnapshot.forEach(doc => {
            roles.set(doc.id, true);
        });
        setReporterRoles(roles);
        setIsRolesLoading(false);
    }
    getRoles();
  }, [reportersQuery]);


  const handleRoleChange = async (userId: string, isReporter: boolean) => {
    if (!userId || userId === currentUser?.uid) {
        toast({
            variant: "destructive",
            title: "Action Restricted",
            description: "Admins cannot change their own roles.",
        });
        return;
    }
    
    const roleRef = doc(firestore, `roles_reporter/${userId}`);
    try {
      if (isReporter) {
        await setDoc(roleRef, { enabled: true });
        setReporterRoles(prev => new Map(prev).set(userId, true));
        toast({
          title: "Role Updated",
          description: "User has been granted reporter privileges.",
        });
      } else {
        await deleteDoc(roleRef);
        setReporterRoles(prev => {
            const newMap = new Map(prev);
            newMap.delete(userId);
            return newMap;
        });
        toast({
          title: "Role Updated",
          description: "User's reporter privileges have been revoked.",
        });
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Update Failed",
        description: error.message || "Could not update user role.",
      });
      // Revert optimistic UI update on failure
      setReporterRoles(prev => new Map(prev).set(userId, !isReporter));
    }
  };
  
  const isLoading = usersLoading || isRolesLoading;

  return (
    <ScrollArea className="h-64">
      <div className="space-y-4">
        {isLoading && (
            <>
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
            </>
        )}
        {!isLoading && users && users.map((user) => (
          <div key={user.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border">
            <div>
              <p className="font-semibold text-sm">{user.email || user.username || user.id}</p>
              <p className="text-xs text-gray-500">ID: {user.id.substring(0, 10)}...</p>
            </div>
            <div className="flex items-center space-x-2">
              <Label htmlFor={`reporter-${user.id}`} className="text-xs">Reporter</Label>
              <Switch
                id={`reporter-${user.id}`}
                checked={reporterRoles.has(user.id)}
                onCheckedChange={(isChecked) => handleRoleChange(user.id, isChecked)}
                disabled={user.id === currentUser?.uid}
              />
            </div>
          </div>
        ))}
        {!isLoading && (!users || users.length === 0) && (
            <p className="text-sm text-muted-foreground text-center py-8">No users found.</p>
        )}
      </div>
    </ScrollArea>
  );
}
