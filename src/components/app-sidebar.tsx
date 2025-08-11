
'use client';

import {
  Sidebar,
  SidebarClose,
  SidebarHeader,
} from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';
import { UserSidebar } from './user-sidebar';
import { LawyerSidebar } from './lawyer-sidebar';
import Link from 'next/link';
import { ServerSidebar } from './server-sidebar';
import { useAuth } from '@/hooks/use-auth';
import { Logo } from './logo';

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
         <Link href="/" className="group/header flex flex-col items-center justify-center p-2">
            <Logo className="h-16 w-16 transition-all duration-300 group-hover/header:scale-110" />
            <div className="text-center">
                <h2 className="text-lg font-bold text-foreground">Legal-Link AI</h2>
                <p className="text-xs text-muted-foreground">Your Bridge to Justice</p>
            </div>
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
