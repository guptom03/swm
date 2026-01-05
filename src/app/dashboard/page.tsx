'use client';

import * as React from 'react';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { useRouter } from 'next/navigation';
import Loading from '@/app/loading';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { getAuth, signOut } from 'firebase/auth';
import { Recycle, List, CheckCircle, Clock } from 'lucide-react';
import {
  collection,
  doc,
  getDoc,
  addDoc,
  serverTimestamp,
} from 'firebase/firestore';
import type { Report } from '@/lib/types';
import { MapView } from '@/components/map-view';
import { CITIES } from '@/lib/data';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { addDocumentNonBlocking } from '@/firebase';
import { FirestorePermissionError, errorEmitter } from '@/firebase';

export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [roleChecked, setRoleChecked] = React.useState(false);
  const [isReporter, setIsReporter] = React.useState(false);

  const [title, setTitle] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [location, setLocation] = React.useState('');

  // Fetch user's reports
  const userReportsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, `users/${user.uid}/reports`);
  }, [firestore, user]);

  const { data: reports, isLoading: reportsLoading } = useCollection<Report>(userReportsQuery);

  React.useEffect(() => {
    if (isUserLoading || !firestore) {
      return;
    }

    if (!user) {
      router.replace('/login');
      return;
    }

    if (!roleChecked) {
      const checkRoles = async () => {
        try {
          const adminRoleRef = doc(firestore, `roles_admin/${user.uid}`);
          const adminDoc = await getDoc(adminRoleRef);
          if (adminDoc.exists()) {
            router.replace('/admin');
            return;
          }

          const devRoleRef = doc(firestore, `roles_developer/${user.uid}`);
          const devDoc = await getDoc(devRoleRef);
          if (devDoc.exists()) {
            router.replace('/admin'); // Developers also go to admin page
            return;
          }

          const reporterRoleRef = doc(firestore, `roles_reporter/${user.uid}`);
          const reporterDoc = await getDoc(reporterRoleRef);
          if (reporterDoc.exists()) {
            setIsReporter(true);
          }

        } catch (err: any) {
           toast({
              variant: "destructive",
              title: "Permission Error",
              description: "Could not check user roles. Please contact an admin.",
           });
        } finally {
          setRoleChecked(true);
        }
      };

      checkRoles();
    }
  }, [user, isUserLoading, router, firestore, roleChecked, toast]);

  const handleSignOut = () => {
    const auth = getAuth();
    signOut(auth);
    router.push('/login');
  };

  const handleSubmitReport = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user || !userReportsQuery) return;
    
    if (!isReporter) {
       toast({
        variant: 'destructive',
        title: 'Permission Denied',
        description: 'You must have the "reporter" role to submit reports. Please contact an administrator.',
      });
      return;
    }

    addDocumentNonBlocking(userReportsQuery, {
      userId: user.uid,
      title,
      description,
      location,
      status: 'open',
      createdAt: serverTimestamp(),
    });
    toast({
      title: 'Report Submitted!',
      description: 'Thank you for helping keep our city clean.',
    });
    setTitle('');
    setDescription('');
    setLocation('');
  };
  
  const reportStats = React.useMemo(() => {
    const stats = {
      total: reports?.length || 0,
      open: reports?.filter(r => r.status === 'open').length || 0,
      closed: reports?.filter(r => r.status === 'closed').length || 0,
    };
    return stats;
  }, [reports]);

  const reportMarkers = React.useMemo(() => {
    return reports?.map(r => ({
      id: r.id,
      lat: CITIES[0].center.lat + (Math.random() - 0.5) * 0.1, // Placeholder lat
      lng: CITIES[0].center.lng + (Math.random() - 0.5) * 0.1, // Placeholder lng
      timestamp: r.createdAt?.toString() || new Date().toISOString()
    })) || []
  }, [reports])


  // Show loading screen while user state is resolving or role check is in progress
  if (isUserLoading || !user || !roleChecked) {
    return <Loading />;
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <header className="flex items-center justify-between p-4 border-b bg-white z-10">
        <div className="flex items-center gap-2">
          <Recycle className="w-6 h-6 text-primary" />
          <h1 className="text-xl font-bold text-primary">WasteWise AI</h1>
        </div>
        <div>
          <span className="text-sm text-gray-600 mr-4">
            Welcome, {user.email || 'User'}
          </span>
          <Button variant="outline" size="sm" onClick={handleSignOut}>
            Sign Out
          </Button>
        </div>
      </header>
      <main className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6 p-6">
        <div className="md:col-span-2 flex flex-col gap-6">
           <div className="grid grid-cols-3 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Reports</CardTitle>
                <List className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{reportStats.total}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Open Reports</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{reportStats.open}</div>
              </CardContent>
            </Card>
             <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Closed Reports</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{reportStats.closed}</div>
              </CardContent>
            </Card>
          </div>
          <Card className="flex-1">
             <CardHeader>
                 <CardTitle>Your Submitted Reports</CardTitle>
                 <CardDescription>Locations of the reports you've submitted.</CardDescription>
            </CardHeader>
            <CardContent className="h-[400px] rounded-lg overflow-hidden">
                 <MapView 
                    center={CITIES[0].center}
                    alerts={reportMarkers}
                    bins={[]}
                    onMapClick={() => {}}
                    onMarkerClick={(id) => {
                        const report = reports?.find(r => r.id === id);
                        if (report) {
                            toast({ title: `Report: ${report.title}`})
                        }
                    }}
                />
            </CardContent>
          </Card>
        </div>
        <div className="space-y-6">
          <Card>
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
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Overflowing bin near Central Park"
                    required
                    disabled={!isReporter}
                  />
                </div>
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Provide more details about the location and type of waste."
                    required
                    disabled={!isReporter}
                  />
                </div>
                <div>
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g., Corner of 5th Ave and 59th St"
                    required
                    disabled={!isReporter}
                  />
                </div>
                <Button type="submit" className="w-full" disabled={!isReporter}>
                  Submit Report
                </Button>
                {!isReporter && (
                    <p className="text-xs text-center text-red-600 font-medium">You must be a "reporter" to submit reports. Please contact an admin.</p>
                )}
              </form>
            </CardContent>
          </Card>
           <Card>
              <CardHeader>
                  <CardTitle>Recent Reports</CardTitle>
              </CardHeader>
              <CardContent>
                  <ScrollArea className="h-48">
                      <div className="space-y-2">
                          {reportsLoading && <p>Loading reports...</p>}
                          {reports && reports.length === 0 && <p className="text-sm text-muted-foreground">No reports submitted yet.</p>}
                          {reports?.map(report => (
                              <div key={report.id} className="flex justify-between items-center text-sm p-2 rounded-md bg-gray-100">
                                  <p className="font-medium truncate pr-2">{report.title}</p>
                                  <Badge variant={report.status === 'open' ? 'destructive' : 'default'}>{report.status}</Badge>
                              </div>
                          ))}
                      </div>
                  </ScrollArea>
              </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
    