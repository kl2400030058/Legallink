
'use client';

import {
  Sidebar,
  SidebarClose,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';
import { Gavel, Scale, NotebookText, Settings } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function AppSidebar() {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();

  const handleLinkClick = () => {
    setOpenMobile(false);
  }

  return (
    <Sidebar>
      <SidebarHeader className="relative">
        <SidebarClose />
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <Gavel className="h-8 w-8 text-primary" />
              LegalLink AI
            </CardTitle>
          </CardHeader>
        </Card>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          <SidebarMenuItem>
            <Link href="/" className="w-full" onClick={handleLinkClick}>
              <SidebarMenuButton isActive={pathname === '/'}>
                <Gavel />
                Legal Notice Generator
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <Link href="/case-law" className="w-full" onClick={handleLinkClick}>
              <SidebarMenuButton isActive={pathname === '/case-law'}>
                <Scale />
                Case Law Database
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
          <SidebarMenuItem>
             <Link href="/articles" className="w-full" onClick={handleLinkClick}>
                <SidebarMenuButton isActive={pathname === '/articles'}>
                    <NotebookText />
                    Articles & Sections
                </SidebarMenuButton>
             </Link>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <Link href="/settings" className="w-full" onClick={handleLinkClick}>
              <SidebarMenuButton isActive={pathname === '/settings'}>
                <Settings />
                Settings
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  );
}
