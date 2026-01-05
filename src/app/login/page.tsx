"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth, useFirestore, setDocumentNonBlocking } from "@/firebase";
import { useRouter } from "next/navigation";
import { useUser } from "@/firebase";
import { Recycle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { doc, setDoc } from "firebase/firestore";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInAnonymously,
  setPersistence,
  browserSessionPersistence,
} from "firebase/auth";

const formSchema = z.object({
  email: z.string().email({ message: "Invalid email address." }),
  password: z
    .string()
    .min(6, { message: "Password must be at least 6 characters." }),
  role: z.enum(["user", "developer", "admin", "reporter"]).default("user"),
});

export default function LoginPage() {
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
      role: "user",
    },
  });

  React.useEffect(() => {
    if (!isUserLoading && user) {
      router.replace("/dashboard");
    }
  }, [user, isUserLoading, router]);

  const handleSignUp = async (values: z.infer<typeof formSchema>) => {
    if (!auth || !firestore) return;
    try {
      await setPersistence(auth, browserSessionPersistence);
      const userCredential = await createUserWithEmailAndPassword(auth, values.email, values.password);
      const user = userCredential.user;

      const userProfileRef = doc(firestore, `users/${user.uid}`);
      await setDoc(userProfileRef, {
        id: user.uid,
        email: user.email,
        username: user.email?.split('@')[0] || 'anonymous',
        role: values.role
      });
      
      if (values.role === "admin") {
        const adminRoleRef = doc(firestore, `roles_admin/${user.uid}`);
        await setDoc(adminRoleRef, { enabled: true });
      } else if (values.role === "developer") {
        const devRoleRef = doc(firestore, `roles_developer/${user.uid}`);
        await setDoc(devRoleRef, { enabled: true });
      } else if (values.role === "reporter") {
        const reporterRoleRef = doc(firestore, `roles_reporter/${user.uid}`);
        await setDoc(reporterRoleRef, { enabled: true });
      }

      toast({
        title: "Sign Up Successful!",
        description: "Your account has been created. Redirecting...",
      });

    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Sign Up Failed",
        description: error.message || "An unexpected error occurred.",
      });
    }
  };

  const handleSignIn = async (values: z.infer<typeof formSchema>) => {
    try {
      await setPersistence(auth, browserSessionPersistence);
      await signInWithEmailAndPassword(auth, values.email, values.password)
      toast({
          title: "Signing In...",
          description: "Please wait while we log you in.",
      });
    }
    catch (error) {
        toast({
            variant: "destructive",
            title: "Sign In Failed",
            description: "Invalid email or password.",
        });
    }
  };

  const handleAnonymousSignIn = async () => {
    if (!auth || !firestore) return;
    try {
      await setPersistence(auth, browserSessionPersistence);
      const userCredential = await signInAnonymously(auth);
      const user = userCredential.user;

      // Automatically assign reporter role to guest user
      const reporterRoleRef = doc(firestore, `roles_reporter/${user.uid}`);
      await setDoc(reporterRoleRef, { enabled: true });
      
      toast({
        title: "Signing In Anonymously...",
        description: "You are being logged in as a guest reporter.",
      });
    } catch (error: any) {
        toast({
            variant: "destructive",
            title: "Sign In Failed",
            description: error.message || "Could not sign in anonymously.",
        });
    }
  };

  if (isUserLoading || user) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-background">
        <Recycle className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gray-100 p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Recycle className="w-8 h-8 text-primary" />
            <h1 className="text-2xl font-bold text-primary">WasteWise AI</h1>
          </div>
          <CardTitle className="text-2xl">Welcome</CardTitle>
          <CardDescription>
            Sign in or create an account to continue
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form className="space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input placeholder="name@example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel>Role (for new accounts)</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="grid grid-cols-2 gap-2"
                      >
                        <FormItem className="flex items-center space-x-2 space-y-0">
                          <FormControl>
                            <RadioGroupItem value="user" />
                          </FormControl>
                          <FormLabel className="font-normal">User</FormLabel>
                        </FormItem>
                         <FormItem className="flex items-center space-x-2 space-y-0">
                          <FormControl>
                            <RadioGroupItem value="reporter" />
                          </FormControl>
                          <FormLabel className="font-normal">Reporter</FormLabel>
                        </FormItem>
                        <FormItem className="flex items-center space-x-2 space-y-0">
                          <FormControl>
                            <RadioGroupItem value="developer" />
                          </FormControl>
                          <FormLabel className="font-normal">Developer</FormLabel>
                        </FormItem>
                        <FormItem className="flex items-center space-x-2 space-y-0">
                          <FormControl>
                            <RadioGroupItem value="admin" />
                          </FormControl>
                          <FormLabel className="font-normal">Admin</FormLabel>
                        </FormItem>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex flex-col space-y-2 pt-2">
                <Button
                  type="button"
                  className="w-full"
                  onClick={form.handleSubmit(handleSignIn)}
                >
                  Sign In
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  className="w-full"
                  onClick={form.handleSubmit(handleSignUp)}
                >
                  Sign Up
                </Button>
                <Button
                  type="button"
                  variant="link"
                  className="w-full"
                  onClick={handleAnonymousSignIn}
                >
                  Continue as Guest
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
