
'use client';

import { LegalNoticeForm } from '@/components/victim-details-form';
import { LegalNoticeGenerator } from '@/components/legal-notice-generator';
import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import type { GenerateLegalNoticeInput } from '@/ai/schemas/legal-notice-schemas';
import { useAuth } from '@/hooks/use-auth';
import { FullScreenLoader } from '@/components/full-screen-loader';

// Pre-filled data from the conversation
const prefilledData: Partial<GenerateLegalNoticeInput> = {
  guarantorName: 'Gangadhar',
  guarantorDob: new Date('2002-04-04').toISOString(),
  guarantorGender: 'male',
  guarantorAadhaarNumber: '223143823490',
  templateId: 'standard-demand',
  purposeOfNotice: 'Eviction for Non-Payment of Rent and Breach of Tenant Conduct',
  recipientName: 'Farmaan',
  effectiveDate: new Date().toISOString(),
  subjectMatter: 'Unpaid rent of Rs. 18,000 for 3 months (at Rs. 6,000/month including maintenance) for the property at Penthouse #5, Top Floor, Railway View Apartments, Station Road, Secunderabad. Additional issues include causing nuisance with daily guests and smoking on the premises.',
  legalBasis: 'Breach of rental agreement terms regarding timely payment and tenant conduct.',
  requiredActions: 'Immediate payment of the outstanding amount of Rs. 18,000, plus a penalty fine of Rs. 15,000. Immediate vacation of the property is also required.',
  responseDeadline: '15 days from receipt',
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
  const { user, loading } = useAuth();
  const router = useRouter();
  const generatorRef = useRef<{ handleGenerate: (data: GenerateLegalNoticeInput, files: File[], guarantorPhoto?: File, proofPhoto?: File, signature?: string) => void }>(null);
  
  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/sign-in');
    }
  }, [user, loading, router]);
  

  const handleFormSubmit = async (data: GenerateLegalNoticeInput, files: File[], guarantorPhoto?: File, proofPhoto?: File, signature?: string) => {
    if (generatorRef.current) {
      await generatorRef.current.handleGenerate(data, files, guarantorPhoto, proofPhoto, signature);
    }
  };
  
  if (loading) {
    return <FullScreenLoader />;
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
