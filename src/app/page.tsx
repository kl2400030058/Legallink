
'use client';

import { LegalNoticeForm } from '@/components/victim-details-form';
import { LegalNoticeGenerator } from '@/components/legal-notice-generator';
import { useEffect, useState, useRef } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import type { GenerateLegalNoticeInput } from '@/ai/schemas/legal-notice-schemas';
import { Separator } from '@/components/ui/separator';
import { GuarantorForm } from '@/components/guarantor-form';
import type { GuarantorProfile } from '@/services/user-service';

export default function Home() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [guarantorVerified, setGuarantorVerified] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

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
    if (!guarantorVerified) {
      toast({
        title: "Guarantor Not Verified",
        description: "Please complete and verify the guarantor details before generating a notice.",
        variant: "destructive",
      });
      return;
    }
    generatorRef.current?.handleGenerate(data, files);
  };
  
  const handleGuarantorSubmit = async (data: GuarantorProfile) => {
      // In a real app, OTP verification would happen here.
      // For now, we'll just mark it as verified on successful form submission.
      setGuarantorVerified(true);
      toast({
          title: "Guarantor Details Saved",
          description: "You can now proceed to generate the legal notice."
      });
  }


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
      <GuarantorForm onSubmit={handleGuarantorSubmit} />
      
      <Separator />

      <div className={!guarantorVerified ? 'opacity-50 pointer-events-none' : ''}>
         <LegalNoticeForm 
            onSubmit={handleFormSubmit}
          />
      </div>

      <LegalNoticeGenerator ref={generatorRef} />
    </div>
  );
}
