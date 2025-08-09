
'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormMessage, FormLabel } from './ui/form';
import { Input } from './ui/input';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { CalendarIcon, Paperclip, ShieldCheck, Trash2 } from 'lucide-react';
import { Calendar } from './ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { saveGuarantorData, type GuarantorProfile } from '@/services/user-service';
import { Label } from './ui/label';

const guarantorFormSchema = z.object({
  name: z.string().min(1, 'Guarantor name is required.'),
  dob: z.date({ required_error: 'Date of birth is required.' }),
  gender: z.enum(['male', 'female', 'other'], { required_error: 'Gender is required.' }),
  aadhaarNumber: z.string().length(12, 'Aadhaar number must be 12 digits.'),
  otp: z.string().optional(),
});

type GuarantorFormInput = z.infer<typeof guarantorFormSchema>;

interface GuarantorFormProps {
    onSubmit: (data: GuarantorProfile) => Promise<void>;
}

export const GuarantorForm: React.FC<GuarantorFormProps> = ({ onSubmit }) => {
    const [photoFile, setPhotoFile] = useState<File | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [otpSent, setOtpSent] = useState(false);
    const { toast } = useToast();

    const form = useForm<GuarantorFormInput>({
        resolver: zodResolver(guarantorFormSchema),
        defaultValues: {
            name: '',
            gender: undefined,
            aadhaarNumber: '',
            otp: ''
        }
    });

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files.length > 0) {
            setPhotoFile(event.target.files[0]);
        }
    };
    
    const removeFile = () => {
        setPhotoFile(null);
        const input = document.getElementById('passport-photo') as HTMLInputElement;
        if(input) input.value = '';
    }

    const handleSendOtp = () => {
        // In a real app, this would trigger a backend service.
        // Here we just simulate it.
        setOtpSent(true);
        toast({ title: 'OTP Sent', description: 'An OTP has been sent to the guarantor\'s registered mobile number.' });
    };

    const handleFormSubmit = async (data: GuarantorFormInput) => {
        setIsLoading(true);
        if (!photoFile) {
            toast({ title: "Photo Required", description: "Please upload a passport-style photo of the guarantor.", variant: "destructive" });
            setIsLoading(false);
            return;
        }

        // Simulate OTP verification
        if(data.otp !== '123456') {
             toast({ title: "Invalid OTP", description: "The entered OTP is incorrect. Please use 123456 for this demo.", variant: "destructive" });
             setIsLoading(false);
             return;
        }

        try {
            const guarantorDataToSave = {
                name: data.name,
                dob: data.dob.toISOString(),
                gender: data.gender,
                aadhaarNumber: data.aadhaarNumber,
            };
            const savedData = await saveGuarantorData(guarantorDataToSave, photoFile);
            await onSubmit(savedData);
        } catch (error: any) {
            toast({ title: "Error", description: error.message, variant: "destructive" });
        } finally {
            setIsLoading(false);
        }
    };

  return (
    <Card className="w-full mx-auto shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl font-bold flex items-center gap-2">
            <ShieldCheck /> Guarantor Verification
        </CardTitle>
        <CardDescription>
          Provide guarantor details for accountability. This is required to generate a legal notice.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
            <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField control={form.control} name="name" render={({ field }) => (
                        <FormItem><FormLabel>Guarantor's Full Name *</FormLabel><FormControl><Input placeholder="e.g. Jane Smith" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="dob" render={({ field }) => (
                        <FormItem className="flex flex-col"><FormLabel>Guarantor's Date of Birth *</FormLabel>
                            <Popover><PopoverTrigger asChild>
                                <FormControl>
                                    <Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                                        {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                    </Button>
                                </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                                <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                            </PopoverContent>
                            </Popover><FormMessage />
                        </FormItem>
                    )} />
                    <FormField control={form.control} name="gender" render={({ field }) => (
                        <FormItem className="space-y-3"><FormLabel>Gender *</FormLabel>
                            <FormControl>
                                <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex space-x-4">
                                    <FormItem className="flex items-center space-x-2"><FormControl><RadioGroupItem value="male" /></FormControl><FormLabel className="font-normal">Male</FormLabel></FormItem>
                                    <FormItem className="flex items-center space-x-2"><FormControl><RadioGroupItem value="female" /></FormControl><FormLabel className="font-normal">Female</FormLabel></FormItem>
                                    <FormItem className="flex items-center space-x-2"><FormControl><RadioGroupItem value="other" /></FormControl><FormLabel className="font-normal">Other</FormLabel></FormItem>
                                </RadioGroup>
                            </FormControl><FormMessage />
                        </FormItem>
                    )} />
                    <FormField control={form.control} name="aadhaarNumber" render={({ field }) => (
                        <FormItem><FormLabel>Aadhaar Number *</FormLabel><FormControl><Input placeholder="Enter 12-digit Aadhaar number" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="passport-photo">Passport-style Photo *</Label>
                    <Input id="passport-photo" type="file" accept="image/*" onChange={handleFileChange} />
                    {photoFile && (
                        <div className="text-sm text-muted-foreground flex items-center justify-between"><span className='flex items-center gap-1'><Paperclip className="w-4 h-4"/>{photoFile.name}</span> <Button variant="ghost" size="icon" onClick={removeFile}><Trash2 className="w-4 h-4" /></Button></div>
                    )}
                </div>

                <div className="flex items-end gap-4">
                     <FormField control={form.control} name="otp" render={({ field }) => (
                        <FormItem className="flex-1"><FormLabel>OTP for Verification</FormLabel><FormControl><Input placeholder="Enter 6-digit OTP" {...field} disabled={!otpSent} /></FormControl><FormMessage /></FormItem>
                    )} />
                     <Button type="button" variant="secondary" onClick={handleSendOtp} disabled={otpSent}>
                        {otpSent ? 'OTP Sent' : 'Send OTP'}
                     </Button>
                </div>


                <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
                    {isLoading ? 'Verifying...' : 'Save & Verify Guarantor'}
                </Button>
            </form>
        </Form>
      </CardContent>
    </Card>
  );
};
