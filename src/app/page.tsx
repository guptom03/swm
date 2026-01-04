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
    if (isUserLoading || !firestore || roleChecked) {
      return;
    }

    if (!user) {
      router.replace("/login");
      return;
    }

    const checkRoles = async () => {
      // Check for admin role
      const adminRoleRef = doc(firestore, `roles_admin/${user.uid}`);
      const adminDoc = await getDoc(adminRoleRef).catch((err) => {
        const contextualError = new FirestorePermissionError({
          path: adminRoleRef.path,
          operation: 'get',
        });
        errorEmitter.emit('permission-error', contextualError);
        // We re-throw the original error to stop execution, but the listener will have already thrown the richer error.
        throw err;
      });

      if (adminDoc.exists()) {
        router.replace("/admin");
        setRoleChecked(true);
        return;
      }

      // If not admin, check for developer role
      const devRoleRef = doc(firestore, `roles_developer/${user.uid}`);
      const devDoc = await getDoc(devRoleRef).catch((err) => {
         const contextualError = new FirestorePermissionError({
            path: devRoleRef.path,
            operation: 'get',
        });
        errorEmitter.emit('permission-error', contextualError);
        throw err;
      });

      if (devDoc.exists()) {
        router.replace("/admin"); // Developers also go to the admin page
      } else {
        router.replace("/dashboard"); // Regular users go to the dashboard
      }
      setRoleChecked(true);
    };

    checkRoles();

  }, [user, isUserLoading, router, firestore, roleChecked]);

  return <Loading />;
}
