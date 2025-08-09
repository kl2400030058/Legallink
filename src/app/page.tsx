import { LegalNoticeGenerator } from '@/components/legal-notice-generator';
import { Button } from '@/components/ui/button';
import {
  Sidebar,
  SidebarClose,
  SidebarContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { Gavel, Scale, Search, Settings } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-background font-body text-foreground">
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
              <SidebarMenuButton isActive>
                <Gavel />
                Legal Notice Generator
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton>
                <Scale />
                Case Law Database
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton>
                <Search />
                Legal Research
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton>
                <Settings />
                Settings
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <header className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-2">
            <SidebarTrigger />
            <h1 className="text-2xl font-bold">Legal Notice Generator</h1>
          </div>
          <div>
            <Button asChild>
              <Link href="/auth/sign-in">Sign In</Link>
            </Button>
          </div>
        </header>
        <main className="flex flex-col h-[calc(100vh-65px)]">
          <LegalNoticeGenerator />
        </main>
      </SidebarInset>
    </div>
  );
}
