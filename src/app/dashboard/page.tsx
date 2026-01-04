"use client";

import * as React from "react";
import { useUser, useFirestore } from "@/firebase/provider";
import { useRouter } from "next/navigation";
import Loading from "@/app/loading";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { getAuth, signOut } from "firebase/auth";
import { Recycle } from "lucide-react";
import { doc, getDoc } from "firebase/firestore";
import { FirestorePermissionError, errorEmitter } from "@/firebase";

export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [roleChecked, setRoleChecked] = React.useState(false);

  React.useEffect(() => {
    if (isUserLoading || !firestore) {
      return;
    }

    if (!user) {
      router.replace("/login");
      return;
    }

    if (!roleChecked) {
      const checkRoles = async () => {
        try {
          const adminRoleRef = doc(firestore, `roles_admin/${user.uid}`);
          const adminDoc = await getDoc(adminRoleRef);
          if (adminDoc.exists()) {
            router.replace("/admin");
            return;
          }

          const devRoleRef = doc(firestore, `roles_developer/${user.uid}`);
          const devDoc = await getDoc(devRoleRef);
          if (devDoc.exists()) {
            router.replace("/admin"); // Developers also go to admin page
            return;
          }
        } catch (err) {
            // Let the global error handler manage this.
            // This could be a permission error during the check.
        } finally {
          setRoleChecked(true);
        }
      };

      checkRoles();
    }
  }, [user, isUserLoading, router, firestore, roleChecked]);


  const handleSignOut = () => {
    const auth = getAuth();
    signOut(auth);
    router.push("/login");
  };

  const handleSubmitReport = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    toast({
      title: "Report Submitted!",
      description: "Thank you for helping keep our city clean.",
    });
    (event.target as HTMLFormElement).reset();
  };

  // Show loading screen while user state is resolving or role check is in progress
  if (isUserLoading || !user || !roleChecked) {
    return <Loading />;
  }

  // Once role check is complete and user is not an admin/dev, show the user dashboard
  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <header className="flex items-center justify-between p-4 border-b bg-white">
        <div className="flex items-center gap-2">
            <Recycle className="w-6 h-6 text-primary" />
            <h1 className="text-xl font-bold text-primary">WasteWise AI</h1>
        </div>
        <div>
          <span className="text-sm text-gray-600 mr-4">
            Welcome, {user.email || "User"}
          </span>
          <Button variant="outline" size="sm" onClick={handleSignOut}>
            Sign Out
          </Button>
        </div>
      </header>
      <main className="flex-1 p-6 flex items-center justify-center">
        <Card className="w-full max-w-2xl">
          <CardHeader>
            <CardTitle>Submit a Waste Report</CardTitle>
            <CardDescription>
              Notice an overflowing bin or illegally dumped waste? Let us know.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmitReport} className="space-y-4">
              <div>
                <Label htmlFor="title">Report Title</Label>
                <Input
                  id="title"
                  placeholder="e.g., Overflowing bin near Central Park"
                  required
                />
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Provide more details about the location and type of waste."
                  required
                />
              </div>
               <div>
                <Label htmlFor="location">Location (Optional)</Label>
                <Input
                  id="location"
                  placeholder="e.g., Corner of 5th Ave and 59th St"
                />
              </div>
              <Button type="submit" className="w-full">
                Submit Report
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}