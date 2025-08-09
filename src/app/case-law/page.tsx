
'use client';

import { useEffect, useState } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter, usePathname } from 'next/navigation';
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
  useSidebar,
} from '@/components/ui/sidebar';
import { Gavel, Scale, Search, Settings, LogOut, PanelLeftOpen } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { signOut } from 'firebase/auth';
import { Input } from '@/components/ui/input';
import { analyzeCaseLaw } from '@/ai/flows/analyze-case-law';
import type { AnalyzeCaseLawOutput } from '@/ai/schemas/case-law-schemas';
import ReactMarkdown from 'react-markdown';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';

function AppHeader() {
  const { toast } = useToast();
  const router = useRouter();
  const { state, toggleSidebar } = useSidebar();
  const [user, setUser] = useState<FirebaseUser | null>(null);
  
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
    });
    return () => unsubscribe();
  }, []);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      toast({
        title: 'Signed Out',
        description: 'You have been successfully signed out.',
      });
      router.push('/auth/sign-in');
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to sign out. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const getInitials = (name: string | null | undefined) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  }
  
  const pathname = usePathname();
  const getTitle = () => {
    switch (pathname) {
      case '/':
        return 'Legal Notice Generator';
      case '/case-law':
        return 'Case Law Database';
      default:
        return 'LegalLink AI';
    }
  }

  return (
    <header className="flex items-center justify-between p-4 border-b sticky top-0 bg-background z-20">
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={toggleSidebar}
        >
          {state === 'expanded' ? <PanelLeftOpen /> : <Gavel />}
        </Button>
        <h1 className="text-2xl font-bold">{getTitle()}</h1>
      </div>
      <div>
        {user ? (
          <DropdownMenu>
              <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                      <Avatar className="h-10 w-10">
                          <AvatarImage src={user.photoURL ?? ''} alt={user.displayName ?? ''} />
                          <AvatarFallback>{getInitials(user.displayName)}</AvatarFallback>
                      </Avatar>
                  </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                          <p className="text-sm font-medium leading-none">{user.displayName}</p>
                          <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                      </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={handleSignOut}>
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Sign out</span>
                  </DropdownMenuItem>
              </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Skeleton className="w-10 h-10 rounded-full" />
        )}
      </div>
    </header>
  );
}


function AppSidebar() {
  const pathname = usePathname();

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
            <Link href="/" className="w-full">
              <SidebarMenuButton isActive={pathname === '/'}>
                <Gavel />
                Legal Notice Generator
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <Link href="/case-law" className="w-full">
              <SidebarMenuButton isActive={pathname === '/case-law'}>
                <Scale />
                Case Law Database
              </SidebarMenuButton>
            </Link>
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
  );
}

function CaseLawSearch() {
    const [query, setQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [results, setResults] = useState<AnalyzeCaseLawOutput | null>(null);
    const { toast } = useToast();

    const handleSearch = async () => {
        if (!query.trim()) {
            toast({ title: "Please enter a search query.", variant: "destructive" });
            return;
        }
        setIsLoading(true);
        setResults(null);
        try {
            const res = await analyzeCaseLaw({ query });
            setResults(res);
        } catch (error: any) {
            toast({ title: "Error analyzing case law", description: error.message, variant: "destructive" });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex-1 overflow-y-auto p-4 md:p-6">
            <div className="max-w-4xl mx-auto">
                <div className="relative">
                    <Input
                        placeholder="Search for case law, e.g., 'basic structure doctrine' or 'right to privacy'"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") handleSearch();
                        }}
                        className="pr-12 h-12 text-lg"
                    />
                    <Button
                        size="icon"
                        onClick={handleSearch}
                        disabled={isLoading}
                        className="absolute top-1/2 right-3 -translate-y-1/2 h-9 w-9"
                    >
                        {isLoading ? (
                            <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                        ) : (
                            <Search className="h-5 w-5" />
                        )}
                        <span className="sr-only">Search</span>
                    </Button>
                </div>

                <div className="mt-8">
                    {isLoading && (
                        <div className="space-y-4">
                            <Skeleton className="h-24 w-full" />
                            <Skeleton className="h-24 w-full" />
                            <Skeleton className="h-24 w-full" />
                        </div>
                    )}
                    {results && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Search Results</CardTitle>
                                <CardDescription>
                                    Found {results.relevantCases.length} relevant case(s) for your query.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {results.relevantCases.length > 0 ? (
                                    <Accordion type="single" collapsible className="w-full">
                                        {results.relevantCases.map((caseItem) => (
                                            <AccordionItem value={caseItem.case_id} key={caseItem.case_id}>
                                                <AccordionTrigger>
                                                    <div className="flex flex-col text-left">
                                                        <p className="font-bold">{caseItem.case_name} ({caseItem.year})</p>
                                                        <p className="text-sm text-muted-foreground">{caseItem.citation}</p>
                                                    </div>
                                                </AccordionTrigger>
                                                <AccordionContent>
                                                    <div className="prose prose-sm dark:prose-invert max-w-none space-y-4">
                                                        <div>
                                                            <h4 className="font-semibold">AI Analysis:</h4>
                                                            <p>{caseItem.analysis}</p>
                                                        </div>
                                                        <div>
                                                            <h4 className="font-semibold">Summary:</h4>
                                                            <p>{caseItem.summary}</p>
                                                        </div>
                                                        <div>
                                                            <h4 className="font-semibold">Verdict:</h4>
                                                            <p>{caseItem.verdict}</p>
                                                        </div>
                                                        <div>
                                                            <h4 className="font-semibold">Relevant Sections:</h4>
                                                            <div className="flex flex-wrap gap-2">
                                                                {caseItem.relevant_sections.map(section => (
                                                                    <Badge key={section} variant="secondary">{section}</Badge>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </AccordionContent>
                                            </AccordionItem>
                                        ))}
                                    </Accordion>
                                ) : (
                                    <p className="text-muted-foreground text-center">No relevant cases found.</p>
                                )}
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function CaseLawPage() {
    const [user, setUser] = useState<FirebaseUser | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            if (user) {
                setUser(user);
            } else {
                router.push('/auth/sign-in');
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, [router]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Skeleton className="w-full h-full" />
            </div>
        );
    }

    if (!user) {
        return null;
    }

    return (
        <div className="h-screen w-full flex flex-col">
            <AppSidebar />
            <SidebarInset className="flex flex-col h-screen">
                <AppHeader />
                <CaseLawSearch />
            </SidebarInset>
        </div>
    );
}
