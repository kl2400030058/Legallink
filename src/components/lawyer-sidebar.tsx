
'use client';

import {
  SidebarContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { Gavel, Scale, NotebookText, Settings, Briefcase, MessageSquare, ShieldAlert } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function LawyerSidebar() {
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
            <Link href="/my-cases" className="w-full">
                <SidebarMenuButton isActive={pathname === '/my-cases'}>
                <Briefcase />
                <span>
                    My Cases
                </span>
                </SidebarMenuButton>
            </Link>
            </SidebarMenuItem>
            <SidebarMenuItem>
            <Link href="/chat" className="w-full">
                <SidebarMenuButton isActive={pathname === '/chat'}>
                <MessageSquare />
                <span>
                    Chat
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
            <Link href="/tamper-detection" className="w-full">
                <SidebarMenuButton isActive={pathname === '/tamper-detection'}>
                <ShieldAlert />
                <span>
                    Tamper Detection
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
