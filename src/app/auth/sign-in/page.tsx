import { SignInForm } from '@/components/auth/sign-in-form';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Gavel } from 'lucide-react';
import Link from 'next/link';

export default function SignInPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <Card className="shadow-2xl">
          <CardHeader className="text-center">
            <div className="flex justify-center items-center mb-4">
              <Gavel className="h-12 w-12 text-primary" />
            </div>
            <CardTitle className="text-3xl font-bold">Welcome Back</CardTitle>
            <CardDescription>Sign in to access your legal assistant.</CardDescription>
          </CardHeader>
          <div className="p-6">
            <SignInForm />
            <p className="mt-4 text-center text-sm text-muted-foreground">
              Don't have an account?{' '}
              <Link href="/auth/sign-up" className="font-semibold text-primary hover:underline">
                Sign Up
              </Link>
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
