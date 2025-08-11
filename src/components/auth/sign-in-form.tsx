
"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import { signInUser, signInWithGoogle, sendOtp, verifyOtp } from "@/services/auth-service"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { ConfirmationResult } from "firebase/auth"
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Mail, Phone } from 'lucide-react';
import PhoneInput, { isValidPhoneNumber } from 'react-phone-number-input'
import 'react-phone-number-input/style.css'


const emailSchema = z.object({
  email: z.string().email({ message: "Invalid email address." }),
  password: z.string().min(1, { message: "Password is required." }),
  barCouncilId: z.string().optional(),
})

const phoneSchema = z.object({
    phone: z.string().refine(isValidPhoneNumber, { message: "Please enter a valid phone number." }),
    otp: z.string().optional(),
});


const formSchema = z.union([emailSchema, phoneSchema]);


function GoogleIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 48 48"
        width="24px"
        height="24px"
        {...props}
      >
        <path
          fill="#FFC107"
          d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12s5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24s8.955,20,20,20s20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"
        />
        <path
          fill="#FF3D00"
          d="M6.306,14.691l6.06,4.71c2.27-4.113,6.541-7,11.634-7c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"
        />
        <path
          fill="#4CAF50"
          d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-4.823c-2.009,1.353-4.492,2.162-7.219,2.162c-5.202,0-9.619-3.317-11.283-7.946l-6.06,4.71C9.656,39.663,16.318,44,24,44z"
        />
        <path
          fill="#1976D2"
          d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.574l6.19,4.823C42.022,35.638,44,30.138,44,24C44,22.659,43.862,21.35,43.611,20.083z"
        />
      </svg>
    )
  }

export function SignInForm({ role }: { role: 'user' | 'lawyer' | 'server' }) {
  const [isLoading, setIsLoading] = useState(false)
  const [isGoogleLoading, setIsGoogleLoading] = useState(false)
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [signInMethod, setSignInMethod] = useState<'email' | 'phone'>('email');
  const { toast } = useToast()
  const router = useRouter()
  const { auth, db } = useAuth();

  const form = useForm({
    resolver: zodResolver(signInMethod === 'email' ? emailSchema.refine(data => {
        if (role === 'lawyer') return !!data.barCouncilId;
        return true;
    }, {
        message: "Bar Council ID is required for lawyers.",
        path: ["barCouncilId"]
    }) : phoneSchema),
    defaultValues: {
      email: "",
      password: "",
      barCouncilId: "",
      phone: "",
      otp: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    if (!auth || !db) {
        toast({title: 'Error', description: 'Firebase not initialized.', variant: 'destructive'});
        setIsLoading(false);
        return;
    }
    try {
      let user;
      if ('email' in values) {
        user = await signInUser(auth, db, { ...values, role });
      } else if (confirmationResult && 'otp' in values && values.otp) {
        user = await verifyOtp(confirmationResult, values.otp, db, role);
      } else if ('phone' in values) {
          const result = await sendOtp(auth, values.phone);
          setConfirmationResult(result);
          toast({ title: "OTP Sent", description: "Please check your phone for the verification code." });
          setIsLoading(false);
          return;
      }

      if(user) {
        toast({
            title: "Success",
            description: `Welcome back, ${user.displayName || 'User'}!`,
        })
        if (role === 'server') {
            router.push('/server/dashboard');
        } else {
            router.push("/")
        }
      }
      
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "An unexpected error occurred.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  async function handleGoogleSignIn() {
    setIsGoogleLoading(true);
    if (!auth || !db) {
        toast({title: 'Error', description: 'Firebase not initialized.', variant: 'destructive'});
        setIsGoogleLoading(false);
        return;
    }
    try {
      const user = await signInWithGoogle(auth, db, role);
      if (user) {
        toast({
          title: "Success",
          description: `Welcome back, ${user.displayName}!`,
        });
        if (role === 'server') {
          router.push('/server/dashboard');
        } else {
          router.push("/")
        }
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "An unexpected error occurred.",
        variant: "destructive",
      });
    } finally {
      setIsGoogleLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <Button
        variant="outline"
        className="w-full"
        onClick={handleGoogleSignIn}
        disabled={isLoading || isGoogleLoading || role === 'server'}
      >
        {isGoogleLoading ? (
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-foreground" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
        ) : (
            <GoogleIcon className="mr-2" />
        )}
        Sign in with Google
      </Button>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">
            Or continue with
          </span>
        </div>
      </div>
      
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <Tabs value={signInMethod} onValueChange={(val) => setSignInMethod(val as 'email' | 'phone')} className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="email"><Mail className="mr-2" />Email</TabsTrigger>
                    <TabsTrigger value="phone"><Phone className="mr-2"/>Phone</TabsTrigger>
                </TabsList>
                <TabsContent value="email" className="space-y-4 mt-4">
                    <FormField control={form.control} name="email" render={({ field }) => (
                        <FormItem><FormLabel>Email</FormLabel><FormControl><Input placeholder="name@example.com" {...field} disabled={isGoogleLoading || isLoading} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="password" render={({ field }) => (
                        <FormItem><FormLabel>Password</FormLabel><FormControl><Input type="password" placeholder="••••••••" {...field} disabled={isGoogleLoading || isLoading} /></FormControl><FormMessage /></FormItem>
                    )} />
                </TabsContent>
                <TabsContent value="phone" className="space-y-4 mt-4">
                    <FormField control={form.control} name="phone" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Phone Number</FormLabel>
                            <FormControl>
                                <PhoneInput
                                    international
                                    defaultCountry="IN"
                                    placeholder="Enter phone number"
                                    {...field}
                                    disabled={isGoogleLoading || isLoading || !!confirmationResult}
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />
                    {confirmationResult && (
                         <FormField control={form.control} name="otp" render={({ field }) => (
                            <FormItem><FormLabel>OTP</FormLabel><FormControl><Input placeholder="Enter 6-digit OTP" {...field} disabled={isGoogleLoading || isLoading} /></FormControl><FormMessage /></FormItem>
                        )} />
                    )}
                </TabsContent>
            </Tabs>
          
          {signInMethod === 'email' && role === 'lawyer' && (
             <FormField control={form.control} name="barCouncilId" render={({ field }) => (
                <FormItem><FormLabel>Bar Council ID</FormLabel><FormControl><Input placeholder="Enter your professional ID" {...field} disabled={isGoogleLoading || isLoading} /></FormControl><FormMessage /></FormItem>
             )} />
          )}

          <Button type="submit" className="w-full" disabled={isLoading || isGoogleLoading}>
            {isLoading ? 'Loading...' : confirmationResult ? 'Verify OTP & Sign In' : signInMethod === 'phone' ? 'Send OTP' : 'Sign In'}
          </Button>
        </form>
      </Form>
    </div>
  )
}
