
'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormMessage, FormLabel } from './ui/form';
import { GenerateLegalNoticeInput, GenerateLegalNoticeInputSchema } from '@/ai/schemas/legal-notice-schemas';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { CalendarIcon, FileUp, Paperclip, Trash2 } from 'lucide-react';
import { Calendar } from './ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';


interface LegalNoticeFormProps {
    onSubmit: (data: GenerateLegalNoticeInput, files: File[]) => Promise<void>;
}

export const LegalNoticeForm: React.FC<LegalNoticeFormProps> = ({ onSubmit }) => {
    const [files, setFiles] = useState<File[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();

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
            fileUrls: [],
        }
    });

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files) {
          const newFiles = Array.from(event.target.files);
          setFiles((prevFiles) => [...prevFiles, ...newFiles]);
        }
    };

    const removeFile = (index: number) => {
        setFiles((prevFiles) => prevFiles.filter((_, i) => i !== index));
    };

    const handleFormSubmit = async (data: GenerateLegalNoticeInput) => {
        setIsLoading(true);
        try {
            await onSubmit(data, files);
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

  return (
    <Card className="w-full mx-auto shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl font-bold">Legal Notice Details</CardTitle>
        <CardDescription>
          Fill out the form below to generate a legal notice based on your issue.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
            <form onSubmit={form.handleSubmit(handleFormSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField control={form.control} name="purposeOfNotice" render={({ field }) => (
                    <FormItem><FormLabel>Purpose of Notice *</FormLabel><FormControl><Input placeholder="e.g. Breach of Contract" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="recipientName" render={({ field }) => (
                    <FormItem><FormLabel>Recipient Name *</FormLabel><FormControl><Input placeholder="e.g. John Doe" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="effectiveDate" render={({ field }) => (
                    <FormItem className="flex flex-col"><FormLabel>Effective Date *</FormLabel>
                        <Popover><PopoverTrigger asChild>
                            <FormControl>
                                <Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                                    {field.value ? format(new Date(field.value), "PPP") : <span>Pick a date</span>}
                                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                </Button>
                            </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                            <Calendar mode="single" selected={field.value ? new Date(field.value) : undefined} onSelect={(date) => field.onChange(date?.toISOString())} initialFocus />
                        </PopoverContent>
                        </Popover><FormMessage />
                    </FormItem>
                 )} />
                <FormField control={form.control} name="subjectMatter" render={({ field }) => (
                    <FormItem><FormLabel>Subject Matter *</FormLabel><FormControl><Input placeholder="e.g. Failure to pay invoice #123" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <div className="md:col-span-2">
                    <FormField control={form.control} name="legalBasis" render={({ field }) => (
                        <FormItem><FormLabel>Legal Basis *</FormLabel><FormControl><Textarea placeholder="e.g. The agreement signed on 2024-01-01, clause 5." {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                </div>
                 <div className="md:col-span-2">
                    <FormField control={form.control} name="requiredActions" render={({ field }) => (
                        <FormItem><FormLabel>Required Actions *</FormLabel><FormControl><Textarea placeholder="e.g. Immediate payment of the outstanding amount of $5,000." {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                </div>
                <FormField control={form.control} name="responseDeadline" render={({ field }) => (
                    <FormItem><FormLabel>Response Deadline *</FormLabel><FormControl><Input placeholder="e.g. 15 days from receipt of this notice" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="consequencesOfNonResponse" render={({ field }) => (
                    <FormItem><FormLabel>Consequences of Non-Response *</FormLabel><FormControl><Textarea placeholder="e.g. Commencement of legal proceedings without further notice." {...field} /></FormControl><FormMessage /></FormItem>
                )} />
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
                 <div className="md:col-span-2">
                    <Label htmlFor="evidence-docs">Supporting Documents</Label>
                    <div className="mt-2 flex items-center justify-center w-full">
                        <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-muted hover:bg-accent">
                            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                <FileUp className="w-8 h-8 mb-4 text-muted-foreground" />
                                <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                            </div>
                            <Input id="dropzone-file" type="file" multiple className="hidden" onChange={handleFileChange} />
                        </label>
                    </div>
                     {files.length > 0 && (
                        <div className="mt-4 space-y-2">
                            <h4 className="text-sm font-medium">Attached files:</h4>
                            <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                {files.map((file, index) => (
                                <li key={index} className="flex items-center justify-between text-sm p-2 bg-secondary rounded-md">
                                    <div className='flex items-center gap-2'>
                                        <Paperclip className='h-4 w-4' />
                                        <span className="truncate">{file.name}</span>
                                    </div>
                                    <Button variant="ghost" size="icon" onClick={() => removeFile(index)}>
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>

                <div className="col-span-1 md:col-span-2 mt-4">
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
