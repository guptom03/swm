"use client";

import { useUser, useFirestore, useMemoFirebase } from "@/firebase/provider";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Loading from "./loading";
import { doc, getDoc } from "firebase/firestore";
import { FirestorePermissionError, errorEmitter } from "@/firebase";

export default function Home() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const firestore = useFirestore();
  const [roleChecked, setRoleChecked] = useState(false);

  useEffect(() => {
    if (!isUserLoading && !roleChecked) {
      if (!user) {
        router.replace("/login");
        return;
      }

      const adminRoleRef = doc(firestore, `roles_admin/${user.uid}`);
      const devRoleRef = doc(firestore, `roles_developer/${user.uid}`);

      Promise.all([
        getDoc(adminRoleRef).catch((err) => {
          const contextualError = new FirestorePermissionError({ path: adminRoleRef.path, operation: 'get' });
          errorEmitter.emit('permission-error', contextualError);
          throw contextualError; // Re-throw to fail the Promise.all
        }),
        getDoc(devRoleRef).catch((err) => {
          const contextualError = new FirestorePermissionError({ path: devRoleRef.path, operation: 'get' });
          errorEmitter.emit('permission-error', contextualError);
          throw contextualError; // Re-throw to fail the Promise.all
        })
      ]).then(([adminDocSnapshot, devDocSnapshot]) => {
        if (adminDocSnapshot.exists() || devDocSnapshot.exists()) {
          router.replace("/admin");
        } else {
          router.replace("/dashboard");
        }
        setRoleChecked(true);
      }).catch(err => {
        // Errors are already emitted, this catch block prevents unhandled promise rejections in the console
        console.error("Role check failed. See the Next.js error overlay for details.");
        // We can optionally set a state to show a user-facing error message on this page
      });
    }
  }, [user, isUserLoading, router, firestore, roleChecked]);

  return <Loading />;
}
