
'use client';

import {
  Sidebar,
  SidebarHeader,
} from '@/components/ui/sidebar';
import { Gavel, ChevronLeft, ChevronRight } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { UserSidebar } from './user-sidebar';
import { LawyerSidebar } from './lawyer-sidebar';
import Link from 'next/link';
import { ServerSidebar } from './server-sidebar';
import { useEffect, useState } from 'react';
import { UserProfile, getUserDataWithRetry } from '@/services/user-service';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase';

interface AppSidebarProps {
    sidebarOpen: boolean;
    toggleSidebar: () => void;
}

export function AppSidebar({ sidebarOpen, toggleSidebar }: AppSidebarProps) {
  const [role, setRole] = useState<'user' | 'lawyer' | 'server'>('user');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if(user) {
        const profile = await getUserDataWithRetry();
        if (profile) {
          setRole(profile.role);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  const renderSidebarByRole = () => {
    switch (role) {
      case 'lawyer':
        return <LawyerSidebar />;
      case 'server':
        return <ServerSidebar />;
      case 'user':
      default:
        return <UserSidebar />;
    }
  }

  return (
    <div
      className={cn(
        'fixed left-0 top-0 z-50 h-full transition-all duration-300 ease-in-out',
        sidebarOpen ? 'w-64' : 'w-0'
      )}
    >
      <Sidebar className="h-full overflow-hidden">
        <div className="flex h-full flex-col">
            <SidebarHeader>
             <Link href="/" className="group/header">
                <Card className="border-2 border-transparent group-hover/header:border-primary transition-all duration-300">
                    <CardHeader className='p-4'>
                    <CardTitle className={cn(
                      "flex flex-col items-center justify-center gap-1 text-xl transition-all duration-300 group-hover/header:scale-110"
                      )}>
                        <div className="relative">
                            <Gavel className="h-8 w-8 text-[hsl(var(--logo-color))] transition-all duration-300 group-hover/header:drop-shadow-glow" />
                            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 h-1 w-10 rounded-full bg-primary/50 scale-x-0 group-hover/header:scale-x-100 transition-transform duration-300 ease-in-out" />
                        </div>
                        <span className={cn(
                          "transition-opacity whitespace-nowrap underline underline-offset-4",
                          !sidebarOpen && "opacity-0 w-0"
                        )}>
                        Legal-Link AI
                        </span>
                    </CardTitle>
                    <CardDescription className={cn(
                        "text-center text-xs transition-opacity duration-300",
                        !sidebarOpen && "opacity-0"
                    )}>
                        Your Bridge to Justice
                    </CardDescription>
                    </CardHeader>
                </Card>
            </Link>
            </SidebarHeader>
            <div className={cn("transition-opacity duration-200", !sidebarOpen && "opacity-0")}>
                {renderSidebarByRole()}
            </div>
        </div>
      </Sidebar>
      <button
        onClick={toggleSidebar}
        className={cn(
          "group/button absolute z-50 flex h-24 w-6 items-center justify-center bg-transparent border-2 border-l-0 border-primary text-primary rounded-r-lg transition-all duration-300 ease-in-out",
          "hover:drop-shadow-glow focus:drop-shadow-glow",
          "focus:outline-none",
          "top-1/2 -translate-y-1/2",
           sidebarOpen ? "left-64" : "left-0"
        )}
      >
          {sidebarOpen ? (
            <ChevronLeft className="h-6 w-6 stroke-[3] transition-all duration-300 group-hover/button:drop-shadow-glow" />
          ) : (
            <ChevronRight className="h-6 w-6 stroke-[3] transition-all duration-300 group-hover/button:drop-shadow-glow" />
          )}
      </button>
    </div>
  );
}
