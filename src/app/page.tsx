
'use client';

import { LegalNoticeGenerator } from '@/components/legal-notice-generator';
import { SidebarInset } from '@/components/ui/sidebar';
import { useEffect, useState } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';
import { AppHeader } from '@/components/app-header';
import { AppSidebar } from '@/components/app-sidebar';

export default function Home() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUser(user);
      } else {
        router.push('/auth/sign-in');
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Skeleton className="w-full h-full" />
      </div>
    );
  }

  if (!user) {
    return null; // Redirecting is handled in the effect
  }

  return (
    <>
      <AppSidebar />
      <div className='w-full h-screen overflow-hidden flex flex-col'>
          <AppHeader />
          <SidebarInset>
            <LegalNoticeGenerator />
          </SidebarInset>
      </div>
    </>
  );
}
