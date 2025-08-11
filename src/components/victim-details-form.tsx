
'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button, buttonVariants } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormMessage, FormLabel } from './ui/form';
import { GenerateLegalNoticeInput, GenerateLegalNoticeInputSchema } from '@/ai/schemas/legal-notice-schemas';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { CalendarIcon, FileUp, Paperclip, ShieldCheck, Trash2, Wand2, MapPin, TestTubeDiagonal, Mic, MicOff, Signature } from 'lucide-react';
import { Calendar } from './ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { Separator } from './ui/separator';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { enhanceText } from '@/ai/flows/enhance-text-flow';
import { parseNoticeText } from '@/ai/flows/parse-notice-text-flow';
import type { EnhanceTextInput } from '@/ai/flows/enhance-text-flow';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from './ui/dialog';
import { SignaturePad } from './signature-pad';

const noticeTemplates = [
    { id: 'standard-demand', name: 'Standard Demand Notice' },
    { id: 'final-warning', name: 'Final Warning Notice' },
    { id: 'data-driven-notice', name: 'Data-Driven Detailed Notice' },
    { id: 'reply-cum-legal-notice', name: 'Reply-cum-Legal Notice' },
    { id: 'classic-advocate', name: 'Classic Advocate Notice' },
]

interface LegalNoticeFormProps {
    onSubmit: (data: GenerateLegalNoticeInput, files: File[], guarantorPhoto?: File, proofPhoto?: File, signature?: string) => Promise<void>;
    initialData?: Partial<GenerateLegalNoticeInput>;
}

// Helper to read file as text
const readFileAsText = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(reader.error);
        reader.readAsText(file);
    });
};

const readFileAsDataURL = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
    });
};

export const LegalNoticeForm: React.FC<LegalNoticeFormProps> = ({ onSubmit, initialData }) => {
    const [files, setFiles] = useState<File[]>([]);
    const [guarantorPhoto, setGuarantorPhoto] = useState<File | null>(null);
    const [proofPhoto, setProofPhoto] = useState<File | null>(null);
    const [lawFirmLogo, setLawFirmLogo] = useState<File | null>(null);
    const [signatureDataUrl, setSignatureDataUrl] = useState<string | null>(null);
    const [geo, setGeo] = useState<{lat: number, long: number} | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isEnhancing, setIsEnhancing] = useState<string | null>(null);
    const [isParsing, setIsParsing] = useState(false);
    const [isParseDialogOpen, setIsParseDialogOpen] = useState(false);
    const [isSignatureDialogOpen, setIsSignatureDialogOpen] = useState(false);
    const [caseText, setCaseText] = useState("");
    const [isListening, setIsListening] = useState(false);
    const recognitionRef = useRef<any>(null);
    const { toast } = useToast();

    const form = useForm<GenerateLegalNoticeInput>({
        resolver: zodResolver(GenerateLegalNoticeInputSchema),
        defaultValues: initialData || {
            // Guarantor fields
            guarantorName: '',
            guarantorGender: undefined,
            guarantorAadhaarNumber: '',
            // Notice fields
            templateId: 'standard-demand',
            purposeOfNotice: '',
            recipientName: '',
            subjectMatter: '',
            legalBasis: '',
            requiredActions: '',
            responseDeadline: '',
            consequencesOfNonResponse: '',
            caseNumber: '',
            specificStatutes: '',
            jurisdiction: '',
            noticePeriod: '',
            deliveryRequirements: '',
            specialInstructions: '',
            additionalProvisions: '',
            fileUrls: [],
        }
    });
    
    const selectedTemplate = form.watch('templateId');

    useEffect(() => {
        if (initialData) {
            form.reset(initialData);
        }
    }, [initialData, form]);

    const handleGuarantorPhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files.length > 0) {
            setGuarantorPhoto(event.target.files[0]);
        }
    };
    
    const removeGuarantorPhoto = () => {
        setGuarantorPhoto(null);
        const input = document.getElementById('guarantor-photo') as HTMLInputElement;
        if(input) input.value = '';
    }

    const handleProofPhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files.length > 0) {
            const file = event.target.files[0];
            setProofPhoto(file);
            // Get Geolocation
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    (position) => {
                        setGeo({ lat: position.coords.latitude, long: position.coords.longitude });
                        toast({ title: 'Geolocation Captured', description: `Attached location to ${file.name}` });
                    },
                    (error) => {
                        toast({ title: 'Geolocation Error', description: `Could not get location: ${error.message}. Photo will be attached without a geotag.`, variant: 'destructive' });
                    }
                );
            }
        }
    };

    const removeProofPhoto = () => {
        setProofPhoto(null);
        setGeo(null);
        const input = document.getElementById('proof-photo') as HTMLInputElement;
        if(input) input.value = '';
    }
    
    const handleLawFirmLogoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files.length > 0) {
            setLawFirmLogo(event.target.files[0]);
        }
    };

    const removeLawFirmLogo = () => {
        setLawFirmLogo(null);
        const input = document.getElementById('law-firm-logo') as HTMLInputElement;
        if(input) input.value = '';
    }

    const handleSupportingFilesChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files) {
          const newFiles = Array.from(event.target.files);
          setFiles((prevFiles) => [...prevFiles, ...newFiles]);
        }
    };

    const removeSupportingFile = (index: number) => {
        setFiles((prevFiles) => prevFiles.filter((_, i) => i !== index));
    };
    
    const handleEnhance = async (fieldName: keyof GenerateLegalNoticeInput, context: EnhanceTextInput['context']) => {
        const currentValue = form.getValues(fieldName);
        if (typeof currentValue !== 'string' || !currentValue.trim()) {
            toast({ title: 'Cannot enhance empty text', description: 'Please write some text before enhancing.', variant: 'destructive' });
            return;
        }

        setIsEnhancing(fieldName);
        try {
            const result = await enhanceText({ text: currentValue, context });
            form.setValue(fieldName, result.enhancedText);
            toast({ title: 'Text Enhanced', description: `The ${fieldName.replace(/([A-Z])/g, ' $1')} has been improved by AI.` });
        } catch (error: any) {
            toast({ title: 'Error Enhancing Text', description: error.message, variant: 'destructive' });
        } finally {
            setIsEnhancing(null);
        }
    };

    const handleParseAndFill = async () => {
        if (!caseText.trim()) {
            toast({title: 'Please enter some text to parse.', variant: 'destructive'});
            return;
        }
        setIsParsing(true);
        try {
            const result = await parseNoticeText({text: caseText});
            // Reset the form with the new data from the AI
            form.reset({
                ...form.getValues(), // Keep existing values like guarantor details
                ...result,
                 // Handle date conversion
                effectiveDate: result.effectiveDate ? new Date(result.effectiveDate).toISOString() : new Date().toISOString(),
            });

            toast({title: 'Form Auto-Filled', description: 'The form has been populated with the parsed data.'});
            setIsParseDialogOpen(false);
            setCaseText("");
        } catch (error: any) {
            toast({title: 'Error Parsing Text', description: error.message, variant: 'destructive'});
        } finally {
            setIsParsing(false);
        }
    };
    
     const handleParseFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        // Reset the input so the same file can be uploaded again
        event.target.value = '';

        toast({ title: 'Reading file...', description: `Parsing ${file.name}` });
        setIsParsing(true);
        try {
            const text = await readFileAsText(file);
            setCaseText(text);
            await handleParseAndFill();
        } catch (err) {
            toast({ title: 'Error Reading File', description: 'Could not read text from the selected file.', variant: 'destructive' });
        } finally {
             setIsParsing(false);
        }
    };

    const handleFormSubmit = async (data: GenerateLegalNoticeInput) => {
        if (!guarantorPhoto) {
             if (initialData?.guarantorName && data.guarantorName === initialData.guarantorName) {
                 //This is a pre-filled form, allow submission with placeholder photo
             } else {
                toast({
                    title: "Guarantor Photo Required",
                    description: "Please upload a passport-style photo of the guarantor.",
                    variant: "destructive",
                });
                return;
             }
        }

        setIsLoading(true);
        try {
            const finalData = { ...data };
            if (geo) {
                finalData.proofPhotoGeo = `${geo.lat}, ${geo.long}`;
            }

            if (lawFirmLogo) {
                finalData.lawFirmLogoUrl = await readFileAsDataURL(lawFirmLogo);
            }


            await onSubmit(finalData, files, guarantorPhoto || undefined, proofPhoto || undefined, signatureDataUrl || undefined);
        } catch (error: any) {
             toast({
                title: "Error",
                description: error.message || "An unexpected error occurred during submission.",
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleVoiceInput = () => {
        if (isListening) {
            recognitionRef.current?.stop();
            setIsListening(false);
            return;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            toast({ title: 'Voice Recognition Not Supported', description: 'Your browser does not support voice recognition.', variant: 'destructive' });
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US'; // This can be adapted based on user's language preference
        recognitionRef.current = recognition;

        recognition.onresult = (event) => {
            const transcript = Array.from(event.results)
                .map(result => result[0])
                .map(result => result.transcript)
                .join('');
            setCaseText(transcript);
        };
        
        recognition.onerror = (event) => {
            toast({ title: 'Voice Recognition Error', description: event.error, variant: 'destructive' });
            setIsListening(false);
        };

        recognition.onend = () => {
            setIsListening(false);
        };

        recognition.start();
        setIsListening(true);
    };

  return (
    <Card className="w-full mx-auto shadow-lg">
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
                <CardTitle className="text-2xl font-bold font-headline">Legal Notice Details</CardTitle>
                <CardDescription>
                Fill out the guarantor and notice details below. All fields marked with * are required.
                </CardDescription>
            </div>
            <Dialog open={isParseDialogOpen} onOpenChange={setIsParseDialogOpen}>
                <DialogContent className="sm:max-w-[600px]">
                    <DialogHeader>
                    <DialogTitle>Parse Case Details from Text</DialogTitle>
                    <DialogDescription>
                        Paste the raw text of your case below, upload a document, or use your voice to dictate the details. The AI will attempt to extract the information and fill out the form for you.
                    </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <Textarea 
                            placeholder="Paste your case details here or use the microphone to speak..." 
                            className="h-64"
                            value={caseText}
                            onChange={(e) => setCaseText(e.target.value)}
                        />
                        <div className='flex items-center gap-2'>
                            <Label htmlFor="parse-file-upload" className={cn(buttonVariants({ variant: "outline" }), "cursor-pointer")}>
                                <FileUp className="mr-2 h-4 w-4" /> Upload File
                            </Label>
                            <Input id="parse-file-upload" type="file" className="hidden" accept=".txt,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={handleParseFile} />
                            <span className="text-xs text-muted-foreground">.txt, .doc, .docx</span>
                        </div>
                    </div>
                    <DialogFooter>
                    <Button type="button" variant="outline" onClick={handleVoiceInput}>
                            {isListening ? <MicOff className="mr-2 h-4 w-4" /> : <Mic className="mr-2 h-4 w-4" />}
                            {isListening ? 'Stop Listening' : 'Use Voice'}
                        </Button>
                    <DialogClose asChild>
                        <Button type="button" variant="secondary">
                            Cancel
                        </Button>
                    </DialogClose>
                    <Button onClick={handleParseAndFill} disabled={isParsing}>
                        {isParsing ? 'Parsing...' : 'Parse and Fill Form'}
                    </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <Form {...form}>
            <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-8">
                {/* Guarantor Section */}
                <div className="space-y-6">
                    <div className="space-y-2">
                         <h3 className="text-xl font-semibold flex items-center gap-2 font-headline"><ShieldCheck /> Guarantor Details</h3>
                         <p className="text-sm text-muted-foreground">Provide guarantor details for accountability.</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         <FormField control={form.control} name="guarantorName" render={({ field }) => (
                            <FormItem><FormLabel>Full Name *</FormLabel><FormControl><Input placeholder="e.g. Jane Smith" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <FormField control={form.control} name="guarantorDob" render={({ field }) => (
                            <FormItem className="flex flex-col"><FormLabel>Date of Birth *</FormLabel>
                                <Popover><PopoverTrigger asChild>
                                    <FormControl>
                                        <Button variant={"outline"} className={cn("pl-3 text-left font-normal w-full", !field.value && "text-muted-foreground")}>
                                            {field.value ? format(new Date(field.value), "PPP") : <span>Pick a date</span>}
                                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                        </Button>
                                    </FormControl>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="start">
                                     <Calendar 
                                        mode="single" 
                                        captionLayout="dropdown-buttons"
                                        fromYear={1900}
                                        toYear={new Date().getFullYear()}
                                        selected={field.value ? new Date(field.value) : undefined} 
                                        onSelect={(date) => field.onChange(date?.toISOString())} 
                                        disabled={(date) => date > new Date() || date < new Date("1900-01-01")}
                                        initialFocus />
                                </PopoverContent>
                                </Popover><FormMessage />
                            </FormItem>
                        )} />
                         <FormField control={form.control} name="guarantorGender" render={({ field }) => (
                            <FormItem className="space-y-3"><FormLabel>Gender *</FormLabel>
                                <FormControl>
                                    <RadioGroup onValueChange={field.onChange} value={field.value} className="flex space-x-4">
                                        <FormItem className="flex items-center space-x-2"><FormControl><RadioGroupItem value="male" /></FormControl><FormLabel className="font-normal">Male</FormLabel></FormItem>
                                        <FormItem className="flex items-center space-x-2"><FormControl><RadioGroupItem value="female" /></FormControl><FormLabel className="font-normal">Female</FormLabel></FormItem>
                                        <FormItem className="flex items-center space-x-2"><FormControl><RadioGroupItem value="other" /></FormControl><FormLabel className="font-normal">Other</FormLabel></FormItem>
                                    </RadioGroup>
                                </FormControl><FormMessage />
                            </FormItem>
                        )} />
                        <FormField control={form.control} name="guarantorAadhaarNumber" render={({ field }) => (
                            <FormItem><FormLabel>Aadhaar Number *</FormLabel><FormControl><Input placeholder="Enter 12-digit Aadhaar number" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="guarantor-photo">Passport-style Photo *</Label>
                        <Input id="guarantor-photo" type="file" accept="image/*" onChange={handleGuarantorPhotoChange} />
                        {guarantorPhoto && (
                            <div className="text-sm text-muted-foreground flex items-center justify-between p-2 bg-muted rounded-md"><span className='flex items-center gap-1'><Paperclip className="w-4 h-4"/>{guarantorPhoto.name}</span> <Button variant="ghost" size="icon" onClick={removeGuarantorPhoto}><Trash2 className="w-4 h-4" /></Button></div>
                        )}
                    </div>
                </div>

                <Separator />

                {/* Legal Notice Section */}
                <div className="space-y-6">
                     <div className="space-y-2">
                         <h3 className="text-xl font-semibold font-headline">Legal Notice Information</h3>
                         <p className="text-sm text-muted-foreground">Fill out the form below to generate a legal notice based on your issue.</p>
                    </div>

                    <FormField control={form.control} name="templateId" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Notice Template *</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select a notice style..." />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    {noticeTemplates.map(template => (
                                        <SelectItem key={template.id} value={template.id}>{template.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )} />

                    {selectedTemplate === 'reply-cum-legal-notice' && (
                        <Accordion type="single" collapsible defaultValue='item-1' className="w-full">
                            <AccordionItem value="item-1">
                                <AccordionTrigger>Advocate & Reply Details</AccordionTrigger>
                                <AccordionContent>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                                        <FormField control={form.control} name="senderAdvocateName" render={({ field }) => (
                                            <FormItem><FormLabel>Sender's Advocate Name</FormLabel><FormControl><Input placeholder="e.g. ABC DEF" {...field} /></FormControl><FormMessage /></FormItem>
                                        )} />
                                        <FormField control={form.control} name="senderAdvocateEnrl" render={({ field }) => (
                                            <FormItem><FormLabel>Sender's Advocate Enrollment No.</FormLabel><FormControl><Input placeholder="e.g. Z-123/45" {...field} /></FormControl><FormMessage /></FormItem>
                                        )} />
                                         <FormField control={form.control} name="senderAdvocateOffice" render={({ field }) => (
                                            <FormItem className="md:col-span-2"><FormLabel>Sender's Advocate Office Address</FormLabel><FormControl><Textarea placeholder="e.g. G-67, Ghar Nagar, Metropolitan City" {...field} /></FormControl><FormMessage /></FormItem>
                                        )} />
                                         <FormField control={form.control} name="senderAdvocatePhone" render={({ field }) => (
                                            <FormItem><FormLabel>Sender's Advocate Phone</FormLabel><FormControl><Input placeholder="e.g. 9876543210" {...field} /></FormControl><FormMessage /></FormItem>
                                        )} />
                                         <FormField control={form.control} name="recipientAdvocateName" render={({ field }) => (
                                            <FormItem><FormLabel>Recipient's Advocate Name</FormLabel><FormControl><Input placeholder="e.g. ZYX WVU" {...field} /></FormControl><FormMessage /></FormItem>
                                        )} />
                                        <FormField control={form.control} name="recipientAddress" render={({ field }) => (
                                            <FormItem className="md:col-span-2"><FormLabel>Recipient's Full Address</FormLabel><FormControl><Textarea placeholder="e.g. T-101, Office Space, Metropolitan City" {...field} /></FormControl><FormMessage /></FormItem>
                                        )} />
                                         <FormField control={form.control} name="previousNoticeDate" render={({ field }) => (
                                            <FormItem><FormLabel>Previous Notice Date</FormLabel><FormControl><Input placeholder="e.g. 01.01.2024" {...field} /></FormControl><FormMessage /></FormItem>
                                        )} />
                                        <FormField control={form.control} name="preliminaryObjections" render={({ field }) => (
                                            <FormItem className="md:col-span-2"><FormLabel>Preliminary Objections (as HTML list items)</FormLabel><FormControl><Textarea rows={4} placeholder="<li>Objection one...</li><li>Objection two...</li>" {...field} /></FormControl><FormMessage /></FormItem>
                                        )} />
                                        <FormField control={form.control} name="replyOnMerits" render={({ field }) => (
                                            <FormItem className="md:col-span-2"><FormLabel>Reply on Merits (as HTML list items)</FormLabel><FormControl><Textarea rows={4} placeholder="<li>Merit one...</li><li>Merit two...</li>" {...field} /></FormControl><FormMessage /></FormItem>
                                        )} />
                                    </div>
                                </AccordionContent>
                            </AccordionItem>
                        </Accordion>
                    )}
                    
                    {selectedTemplate === 'classic-advocate' && (
                        <Accordion type="single" collapsible defaultValue='item-1' className="w-full">
                            <AccordionItem value="item-1">
                                <AccordionTrigger>Advocate & Classic Notice Details</AccordionTrigger>
                                <AccordionContent>
                                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                                         <FormField control={form.control} name="lawFirmName" render={({ field }) => (
                                            <FormItem><FormLabel>Law Firm Name</FormLabel><FormControl><Input placeholder="e.g. AB Associates" {...field} /></FormControl><FormMessage /></FormItem>
                                        )} />
                                        <FormField control={form.control} name="lawyerName" render={({ field }) => (
                                            <FormItem><FormLabel>Lawyer Name</FormLabel><FormControl><Input placeholder="e.g. Arun Bansal" {...field} /></FormControl><FormMessage /></FormItem>
                                        )} />
                                        <FormField control={form.control} name="lawyerQualifications" render={({ field }) => (
                                            <FormItem><FormLabel>Lawyer Qualifications</FormLabel><FormControl><Input placeholder="e.g. LLM, ADVOCATE" {...field} /></FormControl><FormMessage /></FormItem>
                                        )} />
                                        <FormField control={form.control} name="courtName" render={({ field }) => (
                                            <FormItem><FormLabel>Court Name</FormLabel><FormControl><Input placeholder="e.g. PUNJAB AND HARYANA HIGH COURT" {...field} /></FormControl><FormMessage /></FormItem>
                                        )} />
                                        <FormField control={form.control} name="senderAdvocatePhone" render={({ field }) => (
                                            <FormItem><FormLabel>Advocate Phone</FormLabel><FormControl><Input placeholder="e.g. +91-978-001-9046" {...field} /></FormControl><FormMessage /></FormItem>
                                        )} />
                                        <FormField control={form.control} name="senderAdvocateEmail" render={({ field }) => (
                                            <FormItem><FormLabel>Advocate Email</FormLabel><FormControl><Input placeholder="e.g. arunbnsal@gmail.com" {...field} /></FormControl><FormMessage /></FormItem>
                                        )} />
                                         <FormField control={form.control} name="refNumber" render={({ field }) => (
                                            <FormItem><FormLabel>Reference Number</FormLabel><FormControl><Input placeholder="e.g. AJ/2016/LN" {...field} /></FormControl><FormMessage /></FormItem>
                                        )} />
                                         <FormField control={form.control} name="clientFatherName" render={({ field }) => (
                                            <FormItem><FormLabel>Client's Father's Name</FormLabel><FormControl><Input placeholder="e.g. Lal Chand" {...field} /></FormControl><FormMessage /></FormItem>
                                        )} />
                                        <FormField control={form.control} name="clientAddress" render={({ field }) => (
                                            <FormItem className="md:col-span-2"><FormLabel>Client's Address</FormLabel><FormControl><Textarea placeholder="e.g. Village Dhamomajra, Near 24 no. Phatak, Patiala" {...field} /></FormControl><FormMessage /></FormItem>
                                        )} />
                                        <FormField control={form.control} name="officeAddress" render={({ field }) => (
                                            <FormItem className="md:col-span-2"><FormLabel>Office Address</FormLabel><FormControl><Textarea placeholder="e.g. Chamber No. 117, Ground Floor, Mahatma Gandhi Complex, District Courts, Patiala" {...field} /></FormControl><FormMessage /></FormItem>
                                        )} />
                                         <div className="space-y-2">
                                            <Label htmlFor="law-firm-logo">Law Firm Logo</Label>
                                            <Input id="law-firm-logo" type="file" accept="image/*" onChange={handleLawFirmLogoChange} />
                                            {lawFirmLogo && (
                                                <div className="text-sm text-muted-foreground flex items-center justify-between p-2 bg-muted rounded-md"><span className='flex items-center gap-1'><Paperclip className="w-4 h-4"/>{lawFirmLogo.name}</span> <Button variant="ghost" size="icon" onClick={removeLawFirmLogo}><Trash2 className="w-4 h-4" /></Button></div>
                                            )}
                                        </div>
                                    </div>
                                </AccordionContent>
                            </AccordionItem>
                        </Accordion>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         {selectedTemplate !== 'classic-advocate' ? (
                            <>
                                <FormField control={form.control} name="purposeOfNotice" render={({ field }) => (
                                    <FormItem><FormLabel>Purpose of Notice *</FormLabel><FormControl><Input placeholder="e.g. Breach of Contract" {...field} /></FormControl><FormMessage /></FormItem>
                                )} />
                                 <FormField control={form.control} name="recipientName" render={({ field }) => (
                                    <FormItem><FormLabel>Recipient Name *</FormLabel><FormControl><Input placeholder="e.g. John Doe" {...field} /></FormControl><FormMessage /></FormItem>
                                )} />
                            </>
                         ) : null}
                        <FormField control={form.control} name="effectiveDate" render={({ field }) => (
                            <FormItem className="flex flex-col"><FormLabel>Effective Date *</FormLabel>
                                <Popover><PopoverTrigger asChild>
                                    <FormControl>
                                        <Button variant={"outline"} className={cn("pl-3 text-left font-normal w-full", !field.value && "text-muted-foreground")}>
                                            {field.value ? format(new Date(field.value), "PPP") : <span>Pick a date</span>}
                                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                        </Button>
                                    </FormControl>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="start">
                                    <Calendar 
                                        mode="single" 
                                        selected={field.value ? new Date(field.value) : undefined} 
                                        onSelect={(date) => field.onChange(date?.toISOString())} 
                                        disabled={(date) => date < new Date("1900-01-01")}
                                        initialFocus />
                                </PopoverContent>
                                </Popover><FormMessage />
                            </FormItem>
                        )} />
                        {selectedTemplate !== 'classic-advocate' ? (
                            <FormField control={form.control} name="subjectMatter" render={({ field }) => (
                                <FormItem><FormLabel>Subject Matter *</FormLabel><FormControl><Input placeholder="e.g. Failure to pay invoice #123" {...field} /></FormControl><FormMessage /></FormItem>
                            )} />
                        ) : null }
                    </div>

                    {selectedTemplate !== 'classic-advocate' ? (
                         <div className="grid grid-cols-1 gap-6">
                            <div className="md:col-span-2">
                                <FormField control={form.control} name="legalBasis" render={({ field }) => (
                                    <FormItem>
                                        <div className="flex justify-between items-center">
                                            <FormLabel>Legal Basis *</FormLabel>
                                            <Button type="button" variant="ghost" size="sm" onClick={() => handleEnhance('legalBasis', 'legalBasis')} disabled={!!isEnhancing}>
                                                {isEnhancing === 'legalBasis' ? 'Enhancing...' : <><Wand2 className="mr-2 h-4 w-4" /> Enhance with AI</>}
                                            </Button>
                                        </div>
                                        <FormControl><Textarea placeholder="e.g. The agreement signed on 2024-01-01, clause 5." {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )} />
                            </div>
                            <div className="md:col-span-2">
                                <FormField control={form.control} name="requiredActions" render={({ field }) => (
                                <FormItem>
                                        <div className="flex justify-between items-center">
                                            <FormLabel>Required Actions *</FormLabel>
                                            <Button type="button" variant="ghost" size="sm" onClick={() => handleEnhance('requiredActions', 'requiredActions')} disabled={!!isEnhancing}>
                                                {isEnhancing === 'requiredActions' ? 'Enhancing...' : <><Wand2 className="mr-2 h-4 w-4" /> Enhance with AI</>}
                                            </Button>
                                        </div>
                                        <FormControl><Textarea placeholder="e.g. Immediate payment of the outstanding amount of $5,000." {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )} />
                            </div>
                         </div>
                    ) : (
                         <FormField control={form.control} name="numberedListBody" render={({ field }) => (
                            <FormItem><FormLabel>Reasons / Body (as HTML list items) *</FormLabel><FormControl><Textarea rows={6} placeholder="<li>That you have failed to...</li><li>That my client is entitled to...</li>" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                    )}
                   

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField control={form.control} name="responseDeadline" render={({ field }) => (
                            <FormItem><FormLabel>Response Deadline *</FormLabel><FormControl><Input placeholder="e.g. 15 days from receipt of this notice" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        {selectedTemplate !== 'classic-advocate' && (
                             <FormField control={form.control} name="consequencesOfNonResponse" render={({ field }) => (
                                <FormItem><FormLabel>Consequences of Non-Response *</FormLabel><FormControl><Textarea placeholder="e.g. Commencement of legal proceedings without further notice." {...field} /></FormControl><FormMessage /></FormItem>
                            )} />
                        )}
                    </div>

                     <Accordion type="single" collapsible className="w-full">
                        <AccordionItem value="item-1">
                            <AccordionTrigger>Optional Details</AccordionTrigger>
                            <AccordionContent>
                                <div className='grid grid-cols-1 md:grid-cols-2 gap-6 pt-4'>
                                    <FormField control={form.control} name="caseNumber" render={({ field }) => (
                                        <FormItem><FormLabel>Reference Case/Matter Number</FormLabel><FormControl><Input placeholder="e.g. 2024-CIV-587" {...field} /></FormControl><FormMessage /></FormItem>
                                    )} />
                                    <FormField control={form.control} name="specificStatutes" render={({ field }) => (
                                        <FormItem><FormLabel>Specific Statutes</FormLabel><FormControl><Input placeholder="e.g. Uniform Commercial Code § 2-302" {...field} /></FormControl><FormMessage /></FormItem>
                                    )} />
                                    <FormField control={form.control} name="jurisdiction" render={({ field }) => (
                                        <FormItem><FormLabel>Jurisdictional Requirements</FormLabel><FormControl><Input placeholder="e.g. State of New York" {...field} /></FormControl><FormMessage /></FormItem>
                                    )} />
                                    <FormField control={form.control} name="noticePeriod" render={({ field }) => (
                                        <FormItem><FormLabel>Notice Period</FormLabel><FormControl><Input placeholder="e.g. 30 days" {...field} /></FormControl><FormMessage /></FormItem>
                                    )} />
                                    <FormField control={form.control} name="deliveryRequirements" render={({ field }) => (
                                        <FormItem><FormLabel>Delivery Requirements</FormLabel><FormControl><Input placeholder="e.g. Certified Mail, Return Receipt Requested" {...field} /></FormControl><FormMessage /></FormItem>
                                    )} />
                                    <div className="md:col-span-2">
                                        <FormField control={form.control} name="specialInstructions" render={({ field }) => (
                                            <FormItem><FormLabel>Special Instructions</FormLabel><FormControl><Textarea placeholder="e.g. All communications must be directed to the undersigned legal counsel." {...field} /></FormControl><FormMessage /></FormItem>
                                        )} />
                                    </div>
                                    <div className="md:col-span-2">
                                        <FormField control={form.control} name="additionalProvisions" render={({ field }) => (
                                            <FormItem><FormLabel>Additional Provisions</FormLabel><FormControl><Textarea placeholder="e.g. This notice is made without prejudice to any other rights or remedies available." {...field} /></FormControl><FormMessage /></FormItem>
                                        )} />
                                    </div>
                                </div>
                            </AccordionContent>
                        </AccordionItem>
                    </Accordion>
                        
                    <div className="md:col-span-2 grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                        <div className='space-y-4'>
                            <div>
                                <Label>Proof Photo (with Geotag)</Label>
                                <Input id="proof-photo" type="file" accept="image/*" onChange={handleProofPhotoChange} className="mt-2" />
                                {proofPhoto && (
                                    <div className="text-sm text-muted-foreground flex items-center justify-between p-2 mt-2 bg-muted rounded-md">
                                        <span className='flex items-center gap-2'><Paperclip className="w-4 h-4"/>{proofPhoto.name}</span> 
                                        <div className='flex items-center gap-2'>
                                            {geo && <span className='flex items-center gap-1 text-accent-foreground bg-accent px-2 py-1 rounded-full'><MapPin className="w-4 h-4" />Geotagged</span>}
                                            <Button variant="ghost" size="icon" onClick={removeProofPhoto}><Trash2 className="w-4 h-4" /></Button>
                                        </div>
                                    </div>
                                )}
                            </div>
                            <div>
                                <Label>Signature</Label>
                                {signatureDataUrl ? (
                                    <div className="mt-2 p-2 border rounded-md bg-muted flex justify-between items-center">
                                        <span className='text-sm text-green-600'>Signature saved!</span>
                                        <Button variant="outline" size="sm" onClick={() => setSignatureDataUrl(null)}>Remove</Button>
                                    </div>
                                ) : (
                                     <Button type="button" variant="outline" className="w-full mt-2" onClick={() => setIsSignatureDialogOpen(true)}>
                                        <Signature className="mr-2 h-4 w-4" />
                                        Add Signature
                                    </Button>
                                )}
                               <Dialog open={isSignatureDialogOpen} onOpenChange={setIsSignatureDialogOpen}>
                                    <DialogContent>
                                        <DialogHeader>
                                            <DialogTitle>Draw Your Signature</DialogTitle>
                                        </DialogHeader>
                                        <SignaturePad onSave={(data) => {
                                            setSignatureDataUrl(data);
                                            setIsSignatureDialogOpen(false);
                                            toast({title: "Signature Saved", description: "Your signature will be added to the document."});
                                        }} />
                                    </DialogContent>
                                </Dialog>
                            </div>
                        </div>
                         <div>
                            <Label htmlFor="evidence-docs">Other Supporting Documents</Label>
                            <div className="mt-2 flex items-center justify-center w-full">
                                <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-muted hover:bg-accent hover:text-accent-foreground">
                                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                        <FileUp className="w-8 h-8 mb-4 text-muted-foreground" />
                                        <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                                    </div>
                                    <Input id="dropzone-file" type="file" multiple className="hidden" onChange={handleSupportingFilesChange} />
                                </label>
                            </div>
                            {files.length > 0 && (
                                <div className="mt-4 space-y-2">
                                    <h4 className="text-sm font-medium">Attached files:</h4>
                                    <ul className="grid grid-cols-1 gap-2">
                                        {files.map((file, index) => (
                                        <li key={index} className="flex items-center justify-between text-sm p-2 bg-secondary rounded-md">
                                            <div className='flex items-center gap-2'>
                                                <Paperclip className='h-4 w-4' />
                                                <span className="truncate">{file.name}</span>
                                            </div>
                                            <Button variant="ghost" size="icon" onClick={() => removeSupportingFile(index)}>
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    </div>

                </div>

                <div className="col-span-1 md:col-span-2 mt-4 flex flex-col sm:flex-row gap-4">
                    <Button type="button" variant="outline" onClick={() => setIsParseDialogOpen(true)} className="w-full sm:w-auto">
                        <TestTubeDiagonal className="mr-2 h-4 w-4" />
                        Parse from Text
                    </Button>
                    <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
                         {isLoading ? 'Generating...' : 'Generate Legal Notice'}
                    </Button>
                </div>
            </form>
        </Form>
      </CardContent>
    </Card>
  );
};
