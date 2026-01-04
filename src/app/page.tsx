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
      try {
        const adminRoleRef = doc(firestore, `roles_admin/${user.uid}`);
        const adminDoc = await getDoc(adminRoleRef);

        if (adminDoc.exists()) {
          router.replace("/admin");
          setRoleChecked(true);
          return;
        }

        const devRoleRef = doc(firestore, `roles_developer/${user.uid}`);
        const devDoc = await getDoc(devRoleRef);

        if (devDoc.exists()) {
          router.replace("/admin");
        } else {
          router.replace("/dashboard");
        }
        setRoleChecked(true);

      } catch (error) {
        // This structure is intentionally simple to let the listener catch the error.
        // We will assume any error here is a permission error for now.
        const contextualError = new FirestorePermissionError({
            path: `roles_admin/${user.uid} or roles_developer/${user.uid}`,
            operation: 'get',
        });
        errorEmitter.emit('permission-error', contextualError);
        console.error("Role check failed. See the Next.js error overlay for details.");
      }
    };

    checkRoles();

  }, [user, isUserLoading, router, firestore, roleChecked]);

  return <Loading />;
}
