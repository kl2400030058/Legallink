
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { ThemeToggle } from './theme-toggle';

const personalizeFormSchema = z.object({
    fontSize: z.string().optional(),
    language: z.string().optional(),
});

const fontSizes = [
    { value: 'text-xs', label: 'X-Small' },
    { value: 'text-sm', label: 'Small' },
    { value: 'text-base', label: 'Normal' },
    { value: 'text-lg', label: 'Large' },
    { value: 'text-xl', label: 'X-Large' },
];

const languages = [
    // Indian Languages
    { value: 'en', label: 'English' },
    { value: 'hi', label: 'Hindi (हिन्दी)' },
    { value: 'bn', label: 'Bengali (বাংলা)' },
    { value: 'ta', label: 'Tamil (தமிழ்)' },
    { value: 'te', label: 'Telugu (తెలుగు)' },
    { value: 'mr', label: 'Marathi (मराठी)' },
    { value: 'gu', label: 'Gujarati (ગુજરાતી)' },
    { value: 'kn', label: 'Kannada (ಕನ್ನಡ)' },
    { value: 'ml', label: 'Malayalam (മലയാളം)' },
    { value: 'pa', label: 'Punjabi (ਪੰਜਾਬੀ)' },
    { value: 'ur', label: 'Urdu (اُردُو)' },
    // Foreign Languages
    { value: 'es', label: 'Spanish (Español)' },
    { value: 'fr', label: 'French (Français)' },
    { value: 'de', label: 'German (Deutsch)' },
    { value: 'zh', label: 'Mandarin Chinese (中文)' },
    { value: 'ja', label: 'Japanese (日本語)' },
    { value: 'ru', label: 'Russian (Русский)' },
    { value: 'ar', label: 'Arabic (العربية)' },
    { value: 'pt', label: 'Portuguese (Português)' },
    { value: 'it', label: 'Italian (Italiano)' },
    { value: 'ko', label: 'Korean (한국어)' },
    { value: 'tr', label: 'Turkish (Türkçe)' },
    { value: 'nl', label: 'Dutch (Nederlands)' },
    { value: 'sv', label: 'Swedish (Svenska)' },
    { value: 'id', label: 'Indonesian (Bahasa Indonesia)' },
    { value: 'vi', label: 'Vietnamese (Tiếng Việt)' },
];


export function PersonalizeSettings() {
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);
    
    // In a real application, you would fetch and save these preferences.
    // For now, we'll just simulate the behavior.

    const form = useForm<z.infer<typeof personalizeFormSchema>>({
        resolver: zodResolver(personalizeFormSchema),
        defaultValues: {
            fontSize: 'text-base',
            language: 'en'
        }
    });

    const onSubmit = (data: z.infer<typeof personalizeFormSchema>) => {
        setIsLoading(true);
        // Simulate saving the preference
        console.log("Saving personalization settings:", data);
        document.documentElement.style.fontSize = data.fontSize;
        if(data.fontSize) document.body.className = data.fontSize;
        toast({ title: 'Success', description: 'Your personalization settings have been saved.' });
        setIsLoading(false);
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Appearance</CardTitle>
                    <CardDescription>Customize the look and feel of the application.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className='flex items-center gap-4'>
                        <label className="text-sm font-medium">Theme</label>
                        <ThemeToggle />
                    </div>
                     <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                             <FormField
                                control={form.control}
                                name="fontSize"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Font Size</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl>
                                                <SelectTrigger className="w-[180px]">
                                                    <SelectValue placeholder="Select font size" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {fontSizes.map(fs => (
                                                    <SelectItem key={fs.value} value={fs.value}>{fs.label}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="language"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Language</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl>
                                                <SelectTrigger className="w-[220px]">
                                                    <SelectValue placeholder="Select language" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {languages.map(lang => (
                                                    <SelectItem key={lang.value} value={lang.value}>{lang.label}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <Button type="submit" disabled={isLoading}>
                                {isLoading ? 'Saving...' : 'Save Preferences'}
                            </Button>
                        </form>
                    </Form>
                </CardContent>
            </Card>
            
        </div>
    )
}
