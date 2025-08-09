
'use client';

import { VictimDetailsForm } from '@/components/victim-details-form';
import { LegalNoticeGenerator } from '@/components/legal-notice-generator';
import { useEffect, useState, useRef } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';
import { uploadFiles } from '@/services/storage-service';
import { useToast } from '@/hooks/use-toast';
import { generateLegalNotice } from '@/ai/flows/generate-legal-notice';
import type { GenerateLegalNoticeInput } from '@/ai/schemas/legal-notice-schemas';

export default function Home() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { toast } = useToast();

  // Ref to call a method on the child component
  const generatorRef = useRef<{ handleGenerate: (data: GenerateLegalNoticeInput, files: File[]) => void }>(null);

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

  const handleFormSubmit = async (data: GenerateLegalNoticeInput, files: File[]) => {
    generatorRef.current?.handleGenerate(data, files);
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
    <div className='space-y-6'>
      <VictimDetailsForm 
        onSubmit={handleFormSubmit}
      />
      <LegalNoticeGenerator ref={generatorRef} />
    </div>
  );
}
