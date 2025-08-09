
'use client';

import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { Gavel, Scale, NotebookText, Settings, ChevronLeft, ChevronRight } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

interface AppSidebarProps {
    sidebarOpen: boolean;
    toggleSidebar: () => void;
}

export function AppSidebar({ sidebarOpen, toggleSidebar }: AppSidebarProps) {
  const pathname = usePathname();

  return (
    <div
      className={cn(
        'fixed left-0 top-0 z-50 h-full transition-all duration-300 ease-in-out',
        sidebarOpen ? 'w-64' : 'w-[4.5rem]'
      )}
    >
      <Sidebar>
        <div className={cn("transition-opacity duration-200", !sidebarOpen && "opacity-0 h-0")}>
            <SidebarHeader>
            <Card>
                <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                    <Gavel className="h-8 w-8 text-primary" />
                    <span>
                    LegalLink AI
                    </span>
                </CardTitle>
                </CardHeader>
            </Card>
            </SidebarHeader>
            <SidebarContent>
            <SidebarMenu>
                <SidebarMenuItem>
                <Link href="/" className="w-full">
                    <SidebarMenuButton isActive={pathname === '/'}>
                    <Gavel />
                    <span>
                        Legal Notice Generator
                    </span>
                    </SidebarMenuButton>
                </Link>
                </SidebarMenuItem>
                <SidebarMenuItem>
                <Link href="/case-law" className="w-full">
                    <SidebarMenuButton isActive={pathname === '/case-law'}>
                    <Scale />
                    <span>
                        Case Law Database
                    </span>
                    </SidebarMenuButton>
                </Link>
                </SidebarMenuItem>
                <SidebarMenuItem>
                <Link href="/articles" className="w-full">
                    <SidebarMenuButton isActive={pathname === '/articles'}>
                    <NotebookText />
                    <span>
                        Articles & Sections
                    </span>
                    </SidebarMenuButton>
                </Link>
                </SidebarMenuItem>
                <SidebarMenuItem>
                <Link href="/settings" className="w-full">
                    <SidebarMenuButton isActive={pathname === '/settings'}>
                    <Settings />
                    <span>
                        Settings
                    </span>
                    </SidebarMenuButton>
                </Link>
                </SidebarMenuItem>
            </SidebarMenu>
            </SidebarContent>
        </div>
      </Sidebar>
      <button
        onClick={toggleSidebar}
        className={cn(
          "group/button absolute z-50 flex h-24 w-6 items-center justify-center bg-background border-2 border-l-0 border-primary rounded-r-lg transition-all duration-300 ease-in-out",
          "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
          "top-1/2 -translate-y-1/2",
          sidebarOpen ? "right-[-1.5rem]" : "right-[-1.5rem] bg-transparent border-none"
        )}
      >
        <div className={cn("absolute transition-all duration-300 ease-in-out", !sidebarOpen && "left-1/2 -translate-x-1/2")}>
            {sidebarOpen ? (
            <ChevronLeft className="h-6 w-6 text-primary stroke-[3]" />
            ) : (
            <ChevronRight className="h-6 w-6 text-primary stroke-[3]" />
            )}
        </div>
      </button>
    </div>
  );
}
