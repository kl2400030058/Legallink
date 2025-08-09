
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { ThemeToggle } from './theme-toggle';

const personalizeFormSchema = z.object({
    aiFeedbackPreference: z.string().optional(),
});

export function PersonalizeSettings() {
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);
    
    // In a real application, you would fetch and save these preferences.
    // For now, we'll just simulate the behavior.

    const form = useForm<z.infer<typeof personalizeFormSchema>>({
        resolver: zodResolver(personalizeFormSchema),
        defaultValues: {
            aiFeedbackPreference: '',
        }
    });

    const onSubmit = (data: z.infer<typeof personalizeFormSchema>) => {
        setIsLoading(true);
        // Simulate saving the preference
        console.log("Saving personalization settings:", data);
        setTimeout(() => {
            toast({ title: 'Success', description: 'Your personalization settings have been saved.' });
            setIsLoading(false);
        }, 1000);
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Appearance</CardTitle>
                    <CardDescription>Customize the look and feel of the application.</CardDescription>
                </CardHeader>
                <CardContent className='flex items-center gap-4'>
                    <label className="text-sm font-medium">Theme</label>
                    <ThemeToggle />
                </CardContent>
            </Card>
            
            <Card>
                <CardHeader>
                    <CardTitle>AI Behavior</CardTitle>
                    <CardDescription>Customize how the AI assistant responds to you. (Coming soon!)</CardDescription>
                </CardHeader>
                <CardContent>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                            <FormField
                                control={form.control}
                                name="aiFeedbackPreference"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>AI Feedback Preference</FormLabel>
                                        <FormControl>
                                            <Textarea 
                                                placeholder="e.g., 'Always provide very formal and professional responses.' or 'Explain legal terms like I'm a beginner.'" 
                                                {...field}
                                            />
                                        </FormControl>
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
