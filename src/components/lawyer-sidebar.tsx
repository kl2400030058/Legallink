
'use client';

import {
  SidebarContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { Gavel, Scale, NotebookText, Settings, Briefcase, MessageSquare, ShieldAlert, LifeBuoy, Info, FileCheck2, Building, GraduationCap } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion';

export function LawyerSidebar() {
  const pathname = usePathname();

  return (
    <SidebarContent className='flex flex-col'>
        <SidebarMenu className='flex-1'>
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
                    AI Assistant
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
                <Link href="/case-strategy" className="w-full">
                    <SidebarMenuButton isActive={pathname === '/case-strategy'}>
                    <GraduationCap />
                    <span>
                        Case Strategy Prototyper
                    </span>
                    </SidebarMenuButton>
                </Link>
            </SidebarMenuItem>
             <SidebarMenuItem>
                <Link href="/document-verifier" className="w-full">
                    <SidebarMenuButton isActive={pathname === '/document-verifier'}>
                    <FileCheck2 />
                    <span>
                        Document Verifier
                    </span>
                    </SidebarMenuButton>
                </Link>
            </SidebarMenuItem>
            <SidebarMenuItem>
            <Link href="/tamper-detector" className="w-full">
                <SidebarMenuButton isActive={pathname === '/tamper-detector'}>
                <ShieldAlert />
                <span>
                    Tamper Detector
                </span>
                </SidebarMenuButton>
            </Link>
            </SidebarMenuItem>
        </SidebarMenu>
        <SidebarMenu>
             <Accordion type="single" collapsible className="w-full" defaultValue='item-1'>
                <AccordionItem value="item-1" className='border-none'>
                    <AccordionTrigger className='hover:no-underline text-muted-foreground/80 hover:text-foreground text-sm px-2'>
                        <div className='flex items-center gap-2'>
                            <Info className='h-5 w-5' /> Help & Legal
                        </div>
                    </AccordionTrigger>
                    <AccordionContent className='pt-1'>
                        <SidebarMenu>
                             <SidebarMenuItem>
                                <Link href="/about" className='w-full'>
                                    <SidebarMenuButton isActive={pathname === '/about'} size={'sm'}>About App</SidebarMenuButton>
                                </Link>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                                <Link href="/contact-us" className='w-full'>
                                    <SidebarMenuButton isActive={pathname === '/contact-us'} size={'sm'}>Contact Us</SidebarMenuButton>
                                </Link>
                            </SidebarMenuItem>
                             <SidebarMenuItem>
                                <Link href="/faq" className='w-full'>
                                    <SidebarMenuButton isActive={pathname === '/faq'} size={'sm'}>FAQs</SidebarMenuButton>
                                </Link>
                            </SidebarMenuItem>
                             <SidebarMenuItem>
                                <Link href="/terms-and-conditions" className='w-full'>
                                    <SidebarMenuButton isActive={pathname === '/terms-and-conditions'} size={'sm'}>Terms & Conditions</SidebarMenuButton>
                                </Link>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                                <Link href="/trademarks" className='w-full'>
                                    <SidebarMenuButton isActive={pathname === '/trademarks'} size={'sm'}>Trademarks</SidebarMenuButton>
                                </Link>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </AccordionContent>
                </AccordionItem>
            </Accordion>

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
