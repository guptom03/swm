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
import {
  initiateEmailSignUp,
  initiateEmailSignIn,
  initiateAnonymousSignIn,
} from "@/firebase/non-blocking-login";
import { useAuth } from "@/firebase/provider";
import { useRouter } from "next/navigation";
import { useUser } from "@/firebase";
import { Recycle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  email: z.string().email({ message: "Invalid email address." }),
  password: z
    .string()
    .min(6, { message: "Password must be at least 6 characters." }),
});

export default function LoginPage() {
  const auth = useAuth();
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  React.useEffect(() => {
    // If the user is logged in, redirect them to the dashboard.
    // The dashboard will then handle role-based redirection (to admin, etc.).
    if (!isUserLoading && user) {
      router.replace("/dashboard");
    }
  }, [user, isUserLoading, router]);

  const handleSignUp = (values: z.infer<typeof formSchema>) => {
    initiateEmailSignUp(auth, values.email, values.password);
    toast({
      title: "Signing Up...",
      description:
        "Your account is being created. You will be redirected shortly.",
    });
  };

  const handleSignIn = (values: z.infer<typeof formSchema>) => {
    initiateEmailSignIn(auth, values.email, values.password);
    toast({
      title: "Signing In...",
      description: "Please wait while we log you in.",
    });
  };

  const handleAnonymousSignIn = () => {
    initiateAnonymousSignIn(auth);
    toast({
      title: "Signing In Anonymously...",
      description: "You are being logged in as a guest user.",
    });
  };

  // While loading or if user is logged in, show a spinner.
  // The useEffect will handle the redirect.
  if (isUserLoading || user) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-background">
        <Recycle className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  // If not loading and no user, show the login form.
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
              <div className="flex flex-col space-y-2">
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