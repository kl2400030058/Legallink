
'use client';

import {
  SidebarContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { Gavel, Scale, NotebookText, Settings, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function UserSidebar() {
  const pathname = usePathname();

  return (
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
            <Link href="/guarantor" className="w-full">
                <SidebarMenuButton isActive={pathname === '/guarantor'}>
                <ShieldCheck />
                <span>
                    Guarantor Details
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
  );
}
