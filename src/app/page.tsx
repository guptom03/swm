"use client";

import { useUser } from "@/firebase/provider";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Loading from "./loading";
import { doc, getDoc } from "firebase/firestore";
import { useFirestore } from "@/firebase";

export default function Home() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const firestore = useFirestore();
  const [roleChecked, setRoleChecked] = useState(false);

  useEffect(() => {
    if (!isUserLoading) {
      if (!user) {
        router.replace("/login");
      } else if (!roleChecked) {
        const checkRoles = async () => {
          const adminRoleDoc = doc(firestore, `roles_admin/${user.uid}`);
          const devRoleDoc = doc(firestore, `roles_developer/${user.uid}`);
          
          const [adminDocSnapshot, devDocSnapshot] = await Promise.all([
            getDoc(adminRoleDoc),
            getDoc(devRoleDoc)
          ]);

          if (adminDocSnapshot.exists() || devDocSnapshot.exists()) {
            router.replace("/admin");
          } else {
            router.replace("/dashboard");
          }
          setRoleChecked(true);
        };
        checkRoles();
      }
    }
  }, [user, isUserLoading, router, firestore, roleChecked]);

  return <Loading />;
}
