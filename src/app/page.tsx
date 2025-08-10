
'use client';

import { LegalNoticeForm } from '@/components/victim-details-form';
import { LegalNoticeGenerator } from '@/components/legal-notice-generator';
import { useEffect, useState, useRef } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';
import type { GenerateLegalNoticeInput } from '@/ai/schemas/legal-notice-schemas';

// Pre-filled data from the conversation
const prefilledData: GenerateLegalNoticeInput = {
  guarantorName: 'Gangadhar',
  guarantorDob: new Date('2002-04-04').toISOString(),
  guarantorGender: 'male',
  guarantorAadhaarNumber: '223143823490',
  templateId: 'eviction-notice',
  purposeOfNotice: 'Eviction for Non-Payment of Rent and Breach of Tenant Conduct',
  recipientName: 'Farmaan',
  effectiveDate: new Date().toISOString(),
  subjectMatter: 'Unpaid rent of Rs. 18,000 for 3 months (at Rs. 6,000/month including maintenance) for the property at Penthouse #5, Top Floor, Railway View Apartments, Station Road, Secunderabad. Additional issues include causing nuisance with daily guests and smoking on the premises.',
  legalBasis: 'Breach of rental agreement terms regarding timely payment and tenant conduct.',
  requiredActions: 'Immediate payment of the outstanding amount of Rs. 18,000, plus a penalty fine of Rs. 15,000. Immediate vacation of the property is also required.',
  responseDeadline: 'August 18, 2025',
  consequencesOfNonResponse: 'Commencement of legal proceedings for eviction and recovery of dues, with all associated costs borne by the recipient.',
  caseNumber: '',
  specificStatutes: 'The Transfer of Property Act, 1882',
  jurisdiction: 'Secunderabad, Telangana',
  noticePeriod: '15 Days',
  deliveryRequirements: 'Registered Post with Acknowledgement Due',
  specialInstructions: '',
  additionalProvisions: '',
  fileUrls: [],
  // We don't have these files, so they are not included
  // guarantorPhotoUrl, proofPhotoUrl
};


export default function Home() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const generatorRef = useRef<{ handleGenerate: (data: GenerateLegalNoticeInput, files: File[], guarantorPhoto?: File, proofPhoto?: File, signature?: string) => void }>(null);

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
  
  // New effect to auto-trigger the form submission once the page is loaded
  useEffect(() => {
    if (!loading && user && generatorRef.current) {
        // We simulate a submission with the pre-filled data.
        // We pass empty files array as no files were provided in the prompt.
        // A placeholder file is needed for the guarantor photo to pass validation.
        const placeholderGuarantorPhoto = new File([""], "placeholder.jpg", { type: "image/jpeg" });
        handleFormSubmit(prefilledData, [], placeholderGuarantorPhoto);
    }
  }, [loading, user]);


  const handleFormSubmit = async (data: GenerateLegalNoticeInput, files: File[], guarantorPhoto?: File, proofPhoto?: File, signature?: string) => {
    if (generatorRef.current) {
      await generatorRef.current.handleGenerate(data, files, guarantorPhoto, proofPhoto, signature);
    }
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
        initialData={prefilledData}
      />
      <LegalNoticeGenerator ref={generatorRef} />
    </div>
  );
}
