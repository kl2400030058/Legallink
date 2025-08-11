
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
import { createUser } from "@/services/auth-service"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { RadioGroup, RadioGroupItem } from "../ui/radio-group"
import { User, Briefcase, ShieldAlert } from "lucide-react"
import { cn } from "@/lib/utils"
import { useAuth } from "@/hooks/use-auth"
import PhoneInput, { isValidPhoneNumber } from 'react-phone-number-input'
import 'react-phone-number-input/style.css'


const formSchema = z.object({
  name: z.string().min(1, { message: "Name is required." }),
  email: z.string().email({ message: "Invalid email address." }),
  phone: z.string().refine(isValidPhoneNumber, { message: "Please enter a valid phone number." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
  role: z.enum(["user", "lawyer"], { required_error: "You must select a role."}),
  barCouncilId: z.string().optional(),
}).refine(data => {
    if (data.role === 'lawyer') {
        return data.barCouncilId && data.barCouncilId.length > 0;
    }
    return true;
}, {
    message: "Bar Council ID is required for lawyers.",
    path: ["barCouncilId"],
});


export function SignUpForm() {
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()
  const router = useRouter()
  const { auth, db } = useAuth();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      role: "user",
      barCouncilId: "",
    },
  })
  
  const selectedRole = form.watch("role");

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    if (!auth || !db) {
        toast({title: 'Error', description: 'Firebase not initialized.', variant: 'destructive'});
        setIsLoading(false);
        return;
    }
    try {
      await createUser(auth, db, values)
      toast({
        title: "Success",
        description: "Your account has been created. Please sign in.",
      })
      router.push("/auth/sign-in")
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

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="role"
          render={({ field }) => (
            <FormItem className="space-y-3">
              <FormLabel>I am a...</FormLabel>
              <FormControl>
                <RadioGroup
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  className="grid grid-cols-2 gap-4"
                >
                  <FormItem className="flex items-center space-x-3 space-y-0">
                    <FormControl>
                      <RadioGroupItem value="user" id="user" />
                    </FormControl>
                    <FormLabel htmlFor="user" className="font-normal flex items-center gap-2">
                       <User className="h-4 w-4" /> User
                    </FormLabel>
                  </FormItem>
                  <FormItem className="flex items-center space-x-3 space-y-0">
                    <FormControl>
                      <RadioGroupItem value="lawyer" id="lawyer" />
                    </FormControl>
                    <FormLabel htmlFor="lawyer" className="font-normal flex items-center gap-2">
                      <Briefcase className="h-4 w-4" /> Lawyer
                    </FormLabel>
                  </FormItem>
                </RadioGroup>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div className={cn("space-y-4 transition-all duration-300", selectedRole === 'lawyer' ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0 overflow-hidden')}>
             <FormField
              control={form.control}
              name="barCouncilId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Bar Council ID</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. MAHA/1234/2024" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex items-start gap-2 p-3 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-md dark:bg-amber-900/20 dark:text-amber-500 dark:border-amber-800">
                <ShieldAlert className="h-4 w-4 mt-0.5 shrink-0" />
                <span>For verification purposes, your professional ID will be validated. This is to ensure the security and integrity of the platform.</span>
            </div>
        </div>

        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Full Name</FormLabel>
              <FormControl>
                <Input placeholder="John Doe" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input placeholder="name@example.com" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
             <FormItem>
                <FormLabel>Phone Number</FormLabel>
                <FormControl>
                    <PhoneInput
                        international
                        defaultCountry="IN"
                        placeholder="Enter phone number"
                        {...field}
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    />
                </FormControl>
                <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <Input type="password" placeholder="••••••••" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading ? 'Creating Account...' : 'Create Account'}
        </Button>
      </form>
    </Form>
  )
}
