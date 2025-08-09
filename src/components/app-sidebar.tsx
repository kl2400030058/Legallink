
'use client';

import {
  Sidebar,
  SidebarHeader,
} from '@/components/ui/sidebar';
import { Gavel, ChevronLeft, ChevronRight } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { UserSidebar } from './user-sidebar';
import { LawyerSidebar } from './lawyer-sidebar';

interface AppSidebarProps {
    sidebarOpen: boolean;
    toggleSidebar: () => void;
    role: 'user' | 'lawyer';
}

export function AppSidebar({ sidebarOpen, toggleSidebar, role }: AppSidebarProps) {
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
            <Card>
                <CardHeader>
                <CardTitle className={cn(
                  "flex items-center gap-2 text-xl transition-all duration-300",
                  !sidebarOpen && "justify-center"
                  )}>
                    <Gavel className="h-8 w-8 text-primary" />
                    <span className={cn(
                      "transition-opacity whitespace-nowrap",
                      !sidebarOpen && "opacity-0 w-0"
                    )}>
                    LegalLink AI
                    </span>
                </CardTitle>
                </CardHeader>
            </Card>
            </SidebarHeader>
            <div className={cn("transition-opacity duration-200", !sidebarOpen && "opacity-0")}>
                {role === 'lawyer' ? <LawyerSidebar /> : <UserSidebar />}
            </div>
        </div>
      </Sidebar>
      <button
        onClick={toggleSidebar}
        className={cn(
          "group/button absolute z-50 flex h-24 w-6 items-center justify-center bg-background border-2 border-l-0 border-primary rounded-r-lg transition-all duration-300 ease-in-out",
          "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
          "top-1/2 -translate-y-1/2",
           sidebarOpen ? "right-[-1.5rem]" : "left-0"
        )}
      >
        <div className={cn("transition-transform duration-300 ease-in-out")}>
            {sidebarOpen ? <ChevronLeft className="h-6 w-6 text-primary stroke-[3]" /> : <ChevronRight className="h-6 w-6 text-primary stroke-[3]" />}
        </div>
      </button>
    </div>
  );
}
