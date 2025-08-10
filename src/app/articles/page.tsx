
'use client';

import { useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { NotebookText, Search } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { researchArticles } from '@/ai/flows/research-articles-flow';
import type { ResearchArticlesOutput } from '@/ai/schemas/article-research-schemas';
import { Badge } from '@/components/ui/badge';

// A simple debounce function
function debounce<F extends (...args: any[]) => any>(func: F, waitFor: number) {
    let timeout: NodeJS.Timeout;
  
    return (...args: Parameters<F>): Promise<ReturnType<F>> =>
      new Promise(resolve => {
        if (timeout) {
          clearTimeout(timeout);
        }
  
        timeout = setTimeout(() => resolve(func(...args)), waitFor);
      });
  }

function ArticleResearch() {
    const [query, setQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [results, setResults] = useState<ResearchArticlesOutput | null>(null);
    const { toast } = useToast();

    const debouncedSearch = useCallback(
        debounce(async (searchQuery: string) => {
            if (!searchQuery.trim()) {
                setResults(null);
                setIsLoading(false);
                return;
            }
            try {
                const res = await researchArticles({ query: searchQuery });
                setResults(res);
            } catch (error: any) {
                toast({ title: "Error researching articles", description: error.message, variant: "destructive" });
                setResults(null); // Clear previous results on error
            } finally {
                setIsLoading(false);
            }
        }, 500), // 500ms delay
        [toast]
    );

    useEffect(() => {
        if (!query.trim()) {
            setIsLoading(false);
            setResults(null);
            return;
        }
        setIsLoading(true);
        debouncedSearch(query);
    }, [query, debouncedSearch]);


    return (
        <div className="max-w-4xl mx-auto">
            <div className="relative">
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                    placeholder="Search for an Article or Section, e.g., 'Article 21' or 'IPC 302'"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="pl-10 h-12 text-lg"
                />
            </div>

            <div className="mt-8">
                {isLoading && (
                    <div className="space-y-4">
                        <Skeleton className="h-48 w-full" />
                        <Skeleton className="h-48 w-full" />
                    </div>
                )}
                {!isLoading && results && results.results.length > 0 && (
                     <div className="space-y-6">
                        {results.results.map((item) => (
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
                                {item.relatedCases && item.relatedCases.length > 0 && (
                                    <CardFooter>
                                        <div className="w-full">
                                            <h4 className="font-semibold text-sm mb-2">Related Cases:</h4>
                                            <div className="flex flex-wrap gap-2">
                                                {item.relatedCases.map(caseCitation => (
                                                    <Badge key={caseCitation} variant="secondary">{caseCitation}</Badge>
                                                ))}
                                            </div>
                                        </div>
                                    </CardFooter>
                                )}
                            </Card>
                        ))}
                     </div>
                )}
                 {!isLoading && query && (!results || results.results.length === 0) && (
                    <Card className="text-center p-8">
                        <CardTitle>No Results Found</CardTitle>
                        <CardDescription>Your search for "{query}" did not return any results.</CardDescription>
                    </Card>
                 )}
                  {!isLoading && !query && (
                    <Card className="text-center p-8">
                        <NotebookText className="mx-auto h-12 w-12 text-muted-foreground" />
                        <CardTitle className="mt-4">Start Your Research</CardTitle>
                        <CardDescription>
                            Enter a keyword, article number, or section title in the search bar above to begin.
                            <br />
                            Try searching for "Freedom of Speech" or "IPC 420".
                        </CardDescription>
                    </Card>
                )}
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
            <div className="flex items-center justify-center h-full">
                <Skeleton className="w-full h-full" />
            </div>
        );
    }

    if (!user) {
        return null;
    }

    return (
        <ArticleResearch />
    );
}
