
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Palette } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Label } from './ui/label';

const themes = [
    { name: 'default', label: 'Default Blue', color: 'hsl(210 90% 50%)' },
    { name: 'rose', label: 'Rose Pink', color: 'hsl(346.8 77.2% 49.8%)' },
    { name: 'green', label: 'Emerald Green', color: 'hsl(142.1 76.2% 36.3%)' },
    { name: 'violet', label: 'Deep Violet', color: 'hsl(262.1 83.3% 57.8%)' },
];

const personalizeFormSchema = z.object({
    fontSize: z.string().optional(),
    language: z.string().optional(),
    colorTheme: z.string().optional(),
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
    const { theme, setTheme } = useTheme();
    
    // In a real application, you would fetch and save these preferences.
    // For now, we'll just simulate the behavior.

    const form = useForm<z.infer<typeof personalizeFormSchema>>({
        resolver: zodResolver(personalizeFormSchema),
        defaultValues: {
            fontSize: 'text-base',
            language: 'en',
            colorTheme: 'default',
        }
    });

    useEffect(() => {
        // Load saved preferences from local storage
        const savedFontSize = localStorage.getItem('fontSize') || 'text-base';
        const savedLanguage = localStorage.getItem('language') || 'en';
        const savedTheme = localStorage.getItem('color-theme') || 'default';
        form.reset({ fontSize: savedFontSize, language: savedLanguage, colorTheme: savedTheme });

        // Apply theme
        document.body.classList.remove(...themes.map(t => `theme-${t.name}`));
        if (savedTheme !== 'default') {
            document.body.classList.add(`theme-${savedTheme}`);
        }

    }, [form]);

    const onSubmit = (data: z.infer<typeof personalizeFormSchema>) => {
        setIsLoading(true);
        // Simulate saving the preference
        console.log("Saving personalization settings:", data);
        if(data.fontSize) {
            document.body.className = document.body.className.replace(/text-(xs|sm|base|lg|xl)/g, '');
            document.body.classList.add(data.fontSize);
            localStorage.setItem('fontSize', data.fontSize);
        }
        if(data.language) {
            localStorage.setItem('language', data.language);
        }
        if(data.colorTheme) {
            document.body.classList.remove(...themes.map(t => `theme-${t.name}`));
            if (data.colorTheme !== 'default') {
                 document.body.classList.add(`theme-${data.colorTheme}`);
            }
            localStorage.setItem('color-theme', data.colorTheme);
        }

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
                     <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                            <div className='flex items-center gap-4'>
                                <FormLabel>Appearance</FormLabel>
                                 <RadioGroup
                                    onValueChange={(value) => setTheme(value)}
                                    value={theme}
                                    className="flex items-center space-x-2"
                                >
                                    <FormItem className="flex items-center space-x-2 space-y-0">
                                        <FormControl>
                                            <RadioGroupItem value="light" id="light" />
                                        </FormControl>
                                        <Label htmlFor="light" className="font-normal">Light</Label>
                                    </FormItem>
                                    <FormItem className="flex items-center space-x-2 space-y-0">
                                        <FormControl>
                                            <RadioGroupItem value="dark" id="dark" />
                                        </FormControl>
                                        <Label htmlFor="dark" className="font-normal">Dark</Label>
                                    </FormItem>
                                     <FormItem className="flex items-center space-x-2 space-y-0">
                                        <FormControl>
                                            <RadioGroupItem value="system" id="system" />
                                        </FormControl>
                                        <Label htmlFor="system" className="font-normal">System</Label>
                                    </FormItem>
                                </RadioGroup>
                            </div>

                             <FormField
                                control={form.control}
                                name="colorTheme"
                                render={({ field }) => (
                                    <FormItem className="space-y-3">
                                        <FormLabel className='flex items-center gap-2'><Palette/> Color Theme</FormLabel>
                                         <RadioGroup
                                            onValueChange={field.onChange}
                                            value={field.value}
                                            className="grid grid-cols-2 md:grid-cols-4 gap-4"
                                            >
                                            {themes.map((theme) => (
                                                <FormItem key={theme.name}>
                                                    <RadioGroupItem value={theme.name} id={theme.name} className='sr-only' />
                                                    <FormLabel htmlFor={theme.name}
                                                        className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                                                    >
                                                        <span
                                                            className="flex h-6 w-6 items-center justify-center rounded-full"
                                                            style={{ backgroundColor: theme.color }}
                                                        >
                                                            {field.value === theme.name && <Check className="h-4 w-4 text-white" />}
                                                        </span>
                                                        {theme.label}
                                                    </FormLabel>
                                                </FormItem>
                                            ))}
                                        </RadioGroup>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                             <FormField
                                control={form.control}
                                name="fontSize"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Font Size</FormLabel>
                                        <Select onValueChange={field.onChange} value={field.value}>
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
                                        <Select onValueChange={field.onChange} value={field.value}>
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
