
'use client';

import { LegalNoticeForm } from '@/components/victim-details-form';
import { LegalNoticeGenerator } from '@/components/legal-notice-generator';
import { useEffect, useState, useRef }from 'react';
import { useRouter } from 'next/navigation';
import type { GenerateLegalNoticeInput } from '@/ai/schemas/legal-notice-schemas';
import { useAuth } from '@/hooks/use-auth';
import { FullScreenLoader } from '@/components/full-screen-loader';
import { Card, CardContent } from '@/components/ui/card';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import Image from 'next/image';
import Autoplay from "embla-carousel-autoplay";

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

const carouselImages = [
    { src: 'https://placehold.co/1200x500.png', alt: 'Law books and gavel', hint: 'law books' },
    { src: 'https://placehold.co/1200x500.png', alt: 'Modern courthouse architecture', hint: 'courtroom' },
    { src: 'https://placehold.co/1200x500.png', alt: 'Signing legal documents', hint: 'legal documents' },
    { src: 'https://placehold.co/1200x500.png', alt: 'Scales of justice statue', hint: 'scales justice' },
    { src: 'https://placehold.co/1200x500.png', alt: 'A professional law office', hint: 'lawyer office' },
    { src: 'https://placehold.co/1200x500.png', alt: 'A diverse group of people in a business meeting', hint: 'diverse meeting' },
];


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
        <section className="w-full">
            <div className="container mx-auto px-4 md:px-6">
                <div className="grid gap-6 lg:grid-cols-1 lg:gap-12 xl:grid-cols-1">
                    <div className="space-y-4">
                        <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl xl:text-6xl/none font-headline">
                            Your Bridge to Justice, Simplified
                        </h1>
                        <p className="max-w-[700px] text-muted-foreground md:text-xl">
                            Welcome to Legal-Link AI. Generate legal notices, research case law, and verify documents with the power of artificial intelligence.
                        </p>
                    </div>
                    <Carousel
                        plugins={[
                            Autoplay({
                            delay: 3000,
                            stopOnInteraction: true,
                            }),
                        ]}
                        className="w-full"
                        opts={{
                            align: "start",
                            loop: true,
                        }}
                    >
                        <CarouselContent>
                            {carouselImages.map((image, index) => (
                                <CarouselItem key={index}>
                                <div className="p-1">
                                    <Card>
                                    <CardContent className="flex aspect-video items-center justify-center p-0 overflow-hidden rounded-lg">
                                         <Image
                                            src={image.src}
                                            alt={image.alt}
                                            width={1200}
                                            height={500}
                                            className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                                            data-ai-hint={image.hint}
                                        />
                                    </CardContent>
                                    </Card>
                                </div>
                                </CarouselItem>
                            ))}
                        </CarouselContent>
                        <CarouselPrevious className="absolute left-4 top-1/2 -translate-y-1/2" />
                        <CarouselNext className="absolute right-4 top-1/2 -translate-y-1/2" />
                    </Carousel>
                </div>
            </div>
        </section>

        <LegalNoticeForm 
            onSubmit={handleFormSubmit}
            initialData={prefilledData}
        />
        <LegalNoticeGenerator ref={generatorRef} />
    </div>
  );
}

