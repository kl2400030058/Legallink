
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { GenerateLegalNoticeInput, GenerateLegalNoticeInputSchema } from '@/ai/schemas/legal-notice-schemas';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { CalendarIcon, Paperclip, Send, X } from 'lucide-react';
import { Badge } from './ui/badge';
import { Textarea } from './ui/textarea';

interface LegalNoticeFormProps {
    onGenerate: (data: GenerateLegalNoticeInput, files: File[]) => void;
    isLoading: boolean;
}

export function LegalNoticeForm({ onGenerate, isLoading }: LegalNoticeFormProps) {
    const [files, setFiles] = useState<File[]>([]);
    const form = useForm<GenerateLegalNoticeInput>({
        resolver: zodResolver(GenerateLegalNoticeInputSchema),
        defaultValues: {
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
        },
    });

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files) {
            setFiles((prevFiles) => [...prevFiles, ...Array.from(event.target.files!)]);
        }
    };

    const handleRemoveFile = (index: number) => {
        setFiles((prevFiles) => prevFiles.filter((_, i) => i !== index));
    };
    
    const onSubmit = (data: any) => {
        onGenerate({ ...data, effectiveDate: data.effectiveDate.toISOString() }, files);
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    <FormField control={form.control} name="purposeOfNotice" render={({ field }) => (
                        <FormItem><FormLabel>Purpose of Notice *</FormLabel><FormControl><Input placeholder="e.g. Breach of Contract" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="recipientName" render={({ field }) => (
                        <FormItem><FormLabel>Recipient Name *</FormLabel><FormControl><Input placeholder="e.g. John Doe" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="effectiveDate" render={({ field }) => (
                        <FormItem className="flex flex-col"><FormLabel>Effective Date *</FormLabel><Popover>
                            <PopoverTrigger asChild><FormControl><Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                                {field.value ? format(new Date(field.value), "PPP") : <span>Pick a date</span>}<CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button></FormControl></PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value ? new Date(field.value) : undefined} onSelect={field.onChange} initialFocus /></PopoverContent>
                        </Popover><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="subjectMatter" render={({ field }) => (
                        <FormItem><FormLabel>Subject Matter *</FormLabel><FormControl><Input placeholder="e.g. Payment Due" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="legalBasis" render={({ field }) => (
                        <FormItem><FormLabel>Legal Basis *</FormLabel><FormControl><Input placeholder="e.g. Civil Code section 1234" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="requiredActions" render={({ field }) => (
                        <FormItem><FormLabel>Required Actions *</FormLabel><FormControl><Textarea placeholder="e.g. Pay the outstanding amount." {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="responseDeadline" render={({ field }) => (
                        <FormItem><FormLabel>Response Deadline *</FormLabel><FormControl><Input placeholder="e.g. 10 days from the effective date" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="consequencesOfNonResponse" render={({ field }) => (
                        <FormItem><FormLabel>Consequences of Non-Response *</FormLabel><FormControl><Textarea placeholder="e.g. Legal action will be pursued." {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                     <FormField control={form.control} name="caseNumber" render={({ field }) => (
                        <FormItem><FormLabel>Reference Case/Matter Number</FormLabel><FormControl><Input placeholder="e.g. 2023-456" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="specificStatutes" render={({ field }) => (
                        <FormItem><FormLabel>Specific Statutes</FormLabel><FormControl><Input placeholder="e.g. ABC Act, section 456" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="jurisdiction" render={({ field }) => (
                        <FormItem><FormLabel>Jurisdictional Requirements</FormLabel><FormControl><Input placeholder="e.g. Applicable in California" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="noticePeriod" render={({ field }) => (
                        <FormItem><FormLabel>Notice Period</FormLabel><FormControl><Input placeholder="e.g. 30 days" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="deliveryRequirements" render={({ field }) => (
                        <FormItem><FormLabel>Delivery Requirements</FormLabel><FormControl><Input placeholder="e.g. Certified mail" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="specialInstructions" render={({ field }) => (
                        <FormItem><FormLabel>Special Instructions</FormLabel><FormControl><Textarea placeholder="e.g. Mark as urgent." {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="additionalProvisions" render={({ field }) => (
                        <FormItem><FormLabel>Additional Provisions</FormLabel><FormControl><Textarea placeholder="e.g. Include witness statements." {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                </div>
                
                <div className="flex items-center justify-between mt-4">
                     <div className="flex items-center gap-2">
                        <label htmlFor="file-upload" className="cursor-pointer">
                            <div className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary">
                                <Paperclip className="h-5 w-5" />
                                <span>Attach Files</span>
                            </div>
                            <input
                                id="file-upload"
                                type="file"
                                multiple
                                className="hidden"
                                onChange={handleFileChange}
                            />
                        </label>
                         {files.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {files.map((file, index) => (
                              <Badge key={index} variant="secondary" className="flex items-center gap-1">
                                {file.name}
                                <button onClick={() => handleRemoveFile(index)} className="rounded-full hover:bg-muted-foreground/20 p-0.5">
                                  <X className="h-3 w-3" />
                                </button>
                              </Badge>
                            ))}
                          </div>
                        )}
                    </div>
                     <Button type="submit" disabled={isLoading}>
                        {isLoading ? (
                            <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                        ) : (
                            <Send className="h-5 w-5" />
                        )}
                        <span className="ml-2">Generate</span>
                    </Button>
                </div>
            </form>
        </Form>
    );
}
