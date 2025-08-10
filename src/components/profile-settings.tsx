
'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useToast } from '@/hooks/use-toast';
import { cn, getInitials } from '@/lib/utils';
import { updateUserData } from '@/services/user-service';
import { CalendarIcon, Camera } from 'lucide-react';
import { format } from 'date-fns';
import { Skeleton } from './ui/skeleton';
import { updateUserEmail, updateUserPassword, updateUserProfile, uploadProfilePicture } from '@/services/auth-service';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Textarea } from './ui/textarea';
import { useAuth } from '@/hooks/use-auth';
import type { User } from 'firebase/auth';

const profileFormSchema = z.object({
  name: z.string().min(1, 'Name is required.'),
  phone: z.string().optional(),
  dob: z.date().optional(),
  address: z.string().optional(),
  secondAddress: z.string().optional(),
});

const emailFormSchema = z.object({
  email: z.string().email(),
});

const passwordFormSchema = z.object({
  newPassword: z.string().min(6, 'Password must be at least 6 characters.'),
  confirmPassword: z.string(),
}).refine(data => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});


export function ProfileSettings() {
  const { user, profile, loading: authLoading, auth, db, storage } = useAuth();
  const { toast } = useToast();
  const [profileLoading, setProfileLoading] = useState(false);
  const [emailLoading, setEmailLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [avatarLoading, setAvatarLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(user);

  useEffect(() => {
    setCurrentUser(user);
  }, [user]);

  const profileForm = useForm<z.infer<typeof profileFormSchema>>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: '',
      phone: '',
      address: '',
      secondAddress: '',
    },
  });

  const emailForm = useForm({
    resolver: zodResolver(emailFormSchema),
    defaultValues: {
      email: '',
    },
  });

  const passwordForm = useForm({
    resolver: zodResolver(passwordFormSchema),
    defaultValues: {
      newPassword: '',
      confirmPassword: '',
    },
  });

  useEffect(() => {
    if (profile) {
      profileForm.reset({
        name: profile.name || '',
        phone: profile.phone || '',
        address: profile.address || '',
        secondAddress: profile.secondAddress || '',
        dob: profile.dob ? new Date(profile.dob) : undefined,
      });
      emailForm.reset({ email: profile.email || '' });
    }
  }, [profile, profileForm, emailForm]);


  const onProfileSubmit = async (data: z.infer<typeof profileFormSchema>) => {
    if (!currentUser || !auth || !db) return;
    setProfileLoading(true);
    try {
      await updateUserData(db, {
          ...data,
          dob: data.dob?.toISOString()
      }, currentUser.uid);
      if (currentUser?.displayName !== data.name) {
        await updateUserProfile(auth, { displayName: data.name });
        // Manually update local state as auth state listener might be slow
        setCurrentUser(prevUser => prevUser ? { ...prevUser, displayName: data.name } : null);
      }
      toast({ title: 'Success', description: 'Your profile has been updated.' });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setProfileLoading(false);
    }
  };
  
  const onEmailSubmit = async (data: z.infer<typeof emailFormSchema>) => {
    if (!currentUser || !auth || !db) return;
    setEmailLoading(true);
    try {
      await updateUserEmail(auth, db, data.email);
      // Manually update local state
      setCurrentUser(prevUser => prevUser ? { ...prevUser, email: data.email } : null);
      toast({ title: 'Success', description: 'Your email has been updated.' });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setEmailLoading(false);
    }
  };

  const onPasswordSubmit = async (data: z.infer<typeof passwordFormSchema>) => {
    if (!auth) return;
    setPasswordLoading(true);
    try {
      await updateUserPassword(auth, data.newPassword);
      toast({ title: 'Success', description: 'Your password has been updated.' });
      passwordForm.reset({newPassword: '', confirmPassword: ''});
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setPasswordLoading(false);
    }
  };
  
  const handleAvatarChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!currentUser || !auth || !storage) return;
    const file = event.target.files?.[0];
    if (!file) return;

    setAvatarLoading(true);
    try {
        const photoURL = await uploadProfilePicture(auth, storage, file);
        // Manually update local state
        setCurrentUser(prevUser => prevUser ? { ...prevUser, photoURL } : null);
        toast({ title: 'Success', description: 'Profile picture updated.'});
    } catch (error: any) {
        toast({ title: 'Error', description: error.message, variant: 'destructive'});
    } finally {
        setAvatarLoading(false);
    }
  };

  if (authLoading) {
    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <Skeleton className="h-8 w-48" />
                    <Skeleton className="h-4 w-64" />
                </CardHeader>
                <CardContent className="space-y-4">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-24" />
                </CardContent>
            </Card>
        </div>
    );
  }

  return (
    <div className='space-y-6'>
        <Card>
            <CardHeader>
                <CardTitle>Profile Picture</CardTitle>
                <CardDescription>Update your profile picture and display name.</CardDescription>
            </CardHeader>
            <CardContent className='flex items-center gap-4'>
                <div className='relative'>
                    <Avatar className="h-20 w-20">
                        <AvatarImage src={currentUser?.photoURL ?? ''} alt={currentUser?.displayName ?? ''} />
                        <AvatarFallback>{getInitials(currentUser?.displayName)}</AvatarFallback>
                    </Avatar>
                    <label htmlFor="avatar-upload" className="absolute bottom-0 right-0 flex items-center justify-center h-6 w-6 bg-primary rounded-full cursor-pointer hover:bg-primary/90">
                        {avatarLoading ? 
                            <svg className="animate-spin h-4 w-4 text-primary-foreground" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            : <Camera className="h-4 w-4 text-primary-foreground" />}
                    </label>
                    <input id="avatar-upload" type="file" className="hidden" accept="image/*" onChange={handleAvatarChange} disabled={avatarLoading} />
                </div>
                 <div>
                    <p className="text-lg font-semibold">{currentUser?.displayName}</p>
                    <p className="text-sm text-muted-foreground">{currentUser?.email}</p>
                </div>
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle>Personal Information</CardTitle>
                <CardDescription>Update your personal details.</CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...profileForm}>
                <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-4">
                    <FormField control={profileForm.control} name="name" render={({ field }) => (
                        <FormItem><FormLabel>Full Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={profileForm.control} name="phone" render={({ field }) => (
                        <FormItem><FormLabel>Phone Number</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={profileForm.control} name="dob" render={({ field }) => (
                        <FormItem className="flex flex-col"><FormLabel>Date of birth</FormLabel>
                            <Popover>
                                <PopoverTrigger asChild>
                                    <FormControl>
                                        <Button variant={"outline"} className={cn("w-[240px] pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                                            {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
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
                                        selected={field.value} 
                                        onSelect={field.onChange} 
                                        disabled={(date) => date > new Date() || date < new Date("1900-01-01")} 
                                        initialFocus 
                                    />
                                </PopoverContent>
                            </Popover>
                            <FormMessage />
                        </FormItem>
                    )} />
                    <FormField control={profileForm.control} name="address" render={({ field }) => (
                        <FormItem><FormLabel>Address</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={profileForm.control} name="secondAddress" render={({ field }) => (
                        <FormItem><FormLabel>Second Address (Optional)</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <Button type="submit" disabled={profileLoading}>{profileLoading ? 'Saving...' : 'Save Changes'}</Button>
                </form>
                </Form>
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
            <CardTitle>Update Email</CardTitle>
            <CardDescription>Change the email address associated with your account.</CardDescription>
            </CardHeader>
            <CardContent>
            <Form {...emailForm}>
                <form onSubmit={emailForm.handleSubmit(onEmailSubmit)} className="space-y-4">
                <FormField control={emailForm.control} name="email" render={({ field }) => (
                    <FormItem><FormLabel>New Email</FormLabel><FormControl><Input type="email" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <Button type="submit" disabled={emailLoading}>{emailLoading ? 'Updating...' : 'Update Email'}</Button>
                </form>
            </Form>
            </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Change Password</CardTitle>
          <CardDescription>Update your account password. Choose a strong one!</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...passwordForm}>
            <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-4">
              <FormField control={passwordForm.control} name="newPassword" render={({ field }) => (
                  <FormItem><FormLabel>New Password</FormLabel><FormControl><Input type="password" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={passwordForm.control} name="confirmPassword" render={({ field }) => (
                  <FormItem><FormLabel>Confirm New Password</FormLabel><FormControl><Input type="password" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <Button type="submit" disabled={passwordLoading}>{passwordLoading ? 'Updating...' : 'Change Password'}</Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
