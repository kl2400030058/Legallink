
'use client';

import {
  SidebarContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { LayoutDashboard, Users, Settings } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function ServerSidebar() {
  const pathname = usePathname();

  return (
    <SidebarContent>
        <SidebarMenu>
            <SidebarMenuItem>
            <Link href="/server/dashboard" className="w-full">
                <SidebarMenuButton isActive={pathname === '/server/dashboard'}>
                <LayoutDashboard />
                <span>
                    Dashboard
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
