
'use client';

import { useEffect, useState } from 'react';
import { onAuthStateChanged, signOut, User as FirebaseUser } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { usePathname, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { LogOut, ChevronLeft, ChevronRight } from 'lucide-react';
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
import { ThemeToggle } from './theme-toggle';

interface AppHeaderProps {
  onToggleSidebar: () => void;
  sidebarOpen: boolean;
}

export function AppHeader({ onToggleSidebar, sidebarOpen }: AppHeaderProps) {
  const { toast } = useToast();
  const router = useRouter();
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleSignOut = async () => {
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
    switch (pathname) {
      case '/':
        return 'Legal Notice Generator';
      case '/case-law':
        return 'Case Law Database';
      case '/articles':
        return 'Articles & Sections';
      case '/settings':
        return 'Settings';
      default:
        return 'LegalLink AI';
    }
  }

  return (
    <header className="flex h-16 flex-shrink-0 items-center justify-between gap-4 border-b bg-background px-4 md:px-6 sticky top-0 z-30">
      <div className="flex items-center gap-2 relative">
          <Button
            variant="outline"
            size="icon"
            onClick={onToggleSidebar}
            className={`absolute -translate-y-1/2 z-50 h-8 w-8 rounded-full transition-all duration-300 ease-in-out
              ${sidebarOpen ? 'top-1/2 -left-10' : 'top-1/2 -left-4'}`
            }
          >
            {sidebarOpen ? <ChevronLeft /> : <ChevronRight />}
            <span className="sr-only">Toggle sidebar</span>
          </Button>
        <h1 className="text-2xl font-bold">{getTitle()}</h1>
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
