
'use client';

import { LegalNoticeForm } from '@/components/victim-details-form';
import { LegalNoticeGenerator } from '@/components/legal-notice-generator';
import { useEffect, useState, useRef } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';
import type { GenerateLegalNoticeInput } from '@/ai/schemas/legal-notice-schemas';

export default function Home() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const generatorRef = useRef<{ handleGenerate: (data: GenerateLegalNoticeInput, files: File[], guarantorPhoto?: File, proofPhoto?: File) => void }>(null);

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

  const handleFormSubmit = async (data: GenerateLegalNoticeInput, files: File[], guarantorPhoto?: File, proofPhoto?: File) => {
    generatorRef.current?.handleGenerate(data, files, guarantorPhoto, proofPhoto);
  };
  
  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-96 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (!user) {
    return null; // Redirecting is handled in the effect
  }

  return (
    <div className='space-y-8'>
      <LegalNoticeForm 
        onSubmit={handleFormSubmit}
      />
      <LegalNoticeGenerator ref={generatorRef} />
    </div>
  );
}
