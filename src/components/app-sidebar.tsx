
'use client';

import {
  Sidebar,
  SidebarClose,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { Gavel, Scale, NotebookText, Settings } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar>
      <SidebarHeader className="relative">
        <SidebarClose />
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <Gavel className="h-8 w-8 text-primary" />
              <span className="group-data-[state=expanded]:opacity-100 group-data-[state=collapsed]:opacity-0 transition-opacity duration-200">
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
                <span className="group-data-[state=expanded]:opacity-100 group-data-[state=collapsed]:opacity-0 transition-opacity duration-200">
                  Legal Notice Generator
                </span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <Link href="/case-law" className="w-full">
              <SidebarMenuButton isActive={pathname === '/case-law'}>
                <Scale />
                 <span className="group-data-[state=expanded]:opacity-100 group-data-[state=collapsed]:opacity-0 transition-opacity duration-200">
                  Case Law Database
                </span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
          <SidebarMenuItem>
             <Link href="/articles" className="w-full">
                <SidebarMenuButton isActive={pathname === '/articles'}>
                    <NotebookText />
                     <span className="group-data-[state=expanded]:opacity-100 group-data-[state=collapsed]:opacity-0 transition-opacity duration-200">
                      Articles & Sections
                    </span>
                </SidebarMenuButton>
             </Link>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <Link href="/settings" className="w-full">
              <SidebarMenuButton isActive={pathname === '/settings'}>
                <Settings />
                 <span className="group-data-[state=expanded]:opacity-100 group-data-[state=collapsed]:opacity-0 transition-opacity duration-200">
                  Settings
                </span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  );
}
