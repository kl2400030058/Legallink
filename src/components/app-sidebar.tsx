
'use client';

import {
  Sidebar,
  SidebarClose,
  SidebarHeader,
} from '@/components/ui/sidebar';
import { Gavel } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { UserSidebar } from './user-sidebar';
import { LawyerSidebar } from './lawyer-sidebar';
import Link from 'next/link';
import { ServerSidebar } from './server-sidebar';
import { useAuth } from '@/hooks/use-auth';

interface AppSidebarProps {
    sidebarOpen: boolean;
    toggleSidebar?: () => void;
}

export function AppSidebar({ sidebarOpen, toggleSidebar }: AppSidebarProps) {
  const { user, role } = useAuth();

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

  if (!user) return null;

  return (
    <Sidebar
      className={cn(
        'w-64',
        'md:flex' // Always flex on md and up
      )}
    >
      <div className="flex h-full flex-col">
        <SidebarHeader className='flex-row justify-between items-center'>
         <Link href="/" className="group/header">
            <Card className="border-2 border-transparent group-hover/header:border-primary transition-all duration-300">
                <CardHeader className='p-4'>
                <CardTitle className={cn(
                  "flex flex-col items-center justify-center gap-1 text-xl transition-all duration-300 group-hover/header:scale-110"
                  )}>
                    <div className="relative">
                        <Gavel className="h-8 w-8 text-[hsl(var(--logo-color))] transition-all duration-300 group-hover/header:drop-shadow-glow-logo" />
                        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 h-1 w-10 rounded-full bg-primary/50 scale-x-0 group-hover/header:scale-x-100 transition-transform duration-300 ease-in-out" />
                    </div>
                    <span className="transition-opacity whitespace-nowrap underline underline-offset-4">
                      Legal-Link AI
                    </span>
                </CardTitle>
                <CardDescription className="text-center text-xs transition-opacity duration-300">
                    Your Bridge to Justice
                </CardDescription>
                </CardHeader>
            </Card>
        </Link>
         {toggleSidebar && <SidebarClose onClick={toggleSidebar} className='static md:hidden'/>}
        </SidebarHeader>
        <div className="transition-opacity duration-200">
            {renderSidebarByRole()}
        </div>
      </div>
    </Sidebar>
  );
}
