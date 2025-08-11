
'use client';

import { useEffect, useState } from 'react';
import { signOut } from 'firebase/auth';
import { usePathname, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { LogOut, Menu } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { getInitials } from '@/lib/utils';
import { ThemeToggle } from '../components/theme-toggle';
import { useAuth } from '@/hooks/use-auth';

export function AppHeader({ toggleSidebar }: { toggleSidebar?: () => void }) {
  const { toast } = useToast();
  const router = useRouter();
  const { user, loading, auth } = useAuth();


  const handleSignOut = async () => {
    if (!auth) return;
    try {
      await signOut(auth);
      toast({
        title: 'Signed Out',
        description: 'You have been successfully signed out.',
      });
      router.push('/auth/sign-in');
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to sign out. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const pathname = usePathname();
  const getTitle = () => {
    const pathMap: { [key: string]: string } = {
        '/': 'Legal Notice Generator',
        '/articles': 'Articles & Sections',
        '/settings': 'Settings',
        '/chat': 'AI Assistant',
        '/my-cases': 'My Cases Dashboard',
        '/server/dashboard': 'Server Dashboard',
        '/tamper-detector': 'Document Tamper Detector',
        '/document-verifier': 'Document Verifier',
        '/case-strategy': 'Case Strategy Prototyper',
        '/contact-us': 'Contact Us',
        '/faq': 'Frequently Asked Questions',
        '/terms-and-conditions': 'Terms & Conditions',
        '/trademarks': 'Trademarks',
        '/about': 'About App',
    };
    // A simple fix for the truncated text issue
    if (pathname === '/') {
        return 'Legal Notice...';
    }
    return pathMap[pathname] || 'Legal-Link AI';
}

  return (
    <header className="flex h-16 flex-shrink-0 items-center justify-between gap-4 border-b bg-background px-4 md:px-6 sticky top-0 z-30">
      <div className="flex items-center gap-2">
         {toggleSidebar && (
          <Button
            variant="outline"
            size="icon"
            className="md:hidden"
            onClick={toggleSidebar}
          >
            <Menu className="h-5 w-5" />
            <span className="sr-only">Toggle sidebar</span>
          </Button>
        )}
        <h1 className="text-lg md:text-2xl font-semibold font-headline">{getTitle()}</h1>
      </div>
      <div className='flex items-center gap-2'>
        <ThemeToggle />
        {loading ? (
           <Skeleton className="w-10 h-10 rounded-full" />
        ) : user ? (
          <DropdownMenu>
              <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                      <Avatar className="h-10 w-10">
                          <AvatarImage src={user.photoURL ?? ''} alt={user.displayName ?? ''} />
                          <AvatarFallback>{getInitials(user.displayName)}</AvatarFallback>
                      </Avatar>
                  </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                          <p className="text-sm font-medium leading-none">{user.displayName}</p>
                          <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                      </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={handleSignOut}>
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Sign out</span>
                  </DropdownMenuItem>
              </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
      </div>
    </header>
  );
}
