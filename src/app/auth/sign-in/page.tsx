
'use client';

import { SignInForm } from '@/components/auth/sign-in-form';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Gavel } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { User, Briefcase, Server } from 'lucide-react';

export default function SignInPage() {
  const [role, setRole] = useState('user');

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4">
            <Gavel className="h-16 w-16 text-primary" />
          </div>
          <CardTitle className="text-3xl font-bold">Welcome Back</CardTitle>
          <CardDescription>Select your role and sign in to your dashboard.</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="user" className="w-full" onValueChange={setRole}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="user">
                <User className="mr-2 h-4 w-4"/> User
              </TabsTrigger>
              <TabsTrigger value="lawyer">
                <Briefcase className="mr-2 h-4 w-4"/> Lawyer
              </TabsTrigger>
              <TabsTrigger value="server">
                <Server className="mr-2 h-4 w-4"/> Server
              </TabsTrigger>
            </TabsList>
             <TabsContent value="user" className="mt-4">
               <SignInForm role="user"/>
            </TabsContent>
            <TabsContent value="lawyer" className="mt-4">
              <SignInForm role="lawyer" />
            </TabsContent>
            <TabsContent value="server" className="mt-4">
                <div className="text-center p-4 text-muted-foreground">
                    Server access is restricted. Please contact your administrator.
                </div>
            </TabsContent>
          </Tabs>
        </CardContent>
        <CardFooter>
            <p className="w-full text-center text-sm text-muted-foreground">
              Don&apos;t have an account?{' '}
              <Link href="/auth/sign-up" className="font-semibold text-primary hover:underline">
                Sign Up
              </Link>
            </p>
        </CardFooter>
      </Card>
    </div>
  );
}
