import { SignUpForm } from '@/components/auth/sign-up-form';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Gavel } from 'lucide-react';
import Link from 'next/link';

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
             <Gavel className="h-10 w-10 text-primary" />
          </div>
          <CardTitle className="text-3xl font-bold">Create an Account</CardTitle>
          <CardDescription>Get started with your AI-powered legal assistant.</CardDescription>
        </CardHeader>
        <CardContent>
          <SignUpForm />
        </CardContent>
        <CardFooter>
            <p className="w-full text-center text-sm text-muted-foreground">
              Already have an account?{' '}
              <Link href="/auth/sign-in" className="font-semibold text-primary hover:underline">
                Sign In
              </Link>
            </p>
        </CardFooter>
      </Card>
    </div>
  );
}
