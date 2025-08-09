
'use client';

import { useEffect, useState } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { SidebarInset } from '@/components/ui/sidebar';
import { NotebookText } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { researchArticles } from '@/ai/flows/research-articles-flow';
import type { ResearchArticlesOutput } from '@/ai/schemas/article-research-schemas';
import { Badge } from '@/components/ui/badge';
import { AppHeader } from '@/components/app-header';
import { AppSidebar } from '@/components/app-sidebar';

function ArticleResearch() {
    const [query, setQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [results, setResults] = useState<ResearchArticlesOutput | null>(null);
    const { toast } = useToast();

    const handleSearch = async () => {
        if (!query.trim()) {
            toast({ title: "Please enter a search query.", variant: "destructive" });
            return;
        }
        setIsLoading(true);
        setResults(null);
        try {
            const res = await researchArticles({ query });
            setResults(res);
        } catch (error: any) {
            toast({ title: "Error researching articles", description: error.message, variant: "destructive" });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex-1 overflow-y-auto p-4 md:p-6">
            <div className="max-w-4xl mx-auto">
                <div className="relative">
                    <Input
                        placeholder="Search for an Article or Section, e.g., 'Article 21' or 'IPC 302'"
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
                            <NotebookText className="h-5 w-5" />
                        )}
                        <span className="sr-only">Search</span>
                    </Button>
                </div>

                <div className="mt-8">
                    {isLoading && (
                        <div className="space-y-4">
                            <Skeleton className="h-48 w-full" />
                            <Skeleton className="h-48 w-full" />
                        </div>
                    )}
                    {results && (
                         <div className="space-y-6">
                            {results.results.length > 0 ? (
                                results.results.map((item) => (
                                    <Card key={item.identifier} className="shadow-lg">
                                        <CardHeader>
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <CardTitle>{item.title}</CardTitle>
                                                    <CardDescription>
                                                        {item.type === 'ipc' ? `Indian Penal Code - Section ${item.identifier}` : `Constitution of India - Article ${item.identifier}`}
                                                    </CardDescription>
                                                </div>
                                                <Badge variant={item.type === 'ipc' ? 'destructive' : 'default'}>
                                                    {item.type.toUpperCase()}
                                                </Badge>
                                            </div>
                                        </CardHeader>
                                        <CardContent className="prose prose-sm dark:prose-invert max-w-none space-y-4">
                                            <div>
                                                <h4 className="font-semibold">Summary:</h4>
                                                <p>{item.summary}</p>
                                            </div>
                                            <div>
                                                <h4 className="font-semibold">Applicability:</h4>
                                                <p>{item.applicability}</p>
                                            </div>
                                            <div>
                                                <h4 className="font-semibold">Consequences & Punishment:</h4>
                                                <p>{item.consequences}</p>
                                            </div>
                                        </CardContent>
                                        <CardFooter>
                                            <div className="w-full">
                                                <h4 className="font-semibold text-sm mb-2">Related Cases:</h4>
                                                <div className="flex flex-wrap gap-2">
                                                    {item.relatedCases.length > 0 ? item.relatedCases.map(caseCitation => (
                                                        <Badge key={caseCitation} variant="secondary">{caseCitation}</Badge>
                                                    )) : <p className="text-sm text-muted-foreground">No specific landmark cases found by AI.</p>}
                                                </div>
                                            </div>
                                        </CardFooter>
                                    </Card>
                                ))
                            ) : (
                                <p className="text-muted-foreground text-center py-8">No results found for your query.</p>
                            )}
                         </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function ArticlesPage() {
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
        <>
            <AppSidebar />
            <div className='w-full h-screen overflow-hidden flex flex-col'>
                <AppHeader />
                <SidebarInset>
                    <ArticleResearch />
                </SidebarInset>
            </div>
        </>
    );
}
