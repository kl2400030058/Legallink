
'use client';

import { useEffect, useState } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { SidebarInset } from '@/components/ui/sidebar';
import { BrainCircuit, Search } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { analyzeCaseLaw } from '@/ai/flows/analyze-case-law';
import { analyzeCaseDetails } from '@/ai/flows/analyze-case-details-flow';
import type { AnalyzeCaseLawOutput } from '@/ai/schemas/case-law-schemas';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { AppHeader } from '@/components/app-header';
import { AppSidebar } from '@/components/app-sidebar';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import ReactMarkdown from 'react-markdown';

function CaseLawSearch() {
    const [query, setQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [results, setResults] = useState<AnalyzeCaseLawOutput | null>(null);
    const [analysisResult, setAnalysisResult] = useState('');
    const [isAnalysisLoading, setIsAnalysisLoading] = useState(false);
    const [isAnalysisDialogOpen, setIsAnalysisDialogOpen] = useState(false);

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
    
    const handleAnalyzeCase = async (caseId: string) => {
        setIsAnalysisLoading(true);
        setAnalysisResult('');
        setIsAnalysisDialogOpen(true);
        try {
            const res = await analyzeCaseDetails({ caseId });
            setAnalysisResult(res.analysis);
        } catch (error: any) {
            toast({ title: "Error analyzing case details", description: error.message, variant: "destructive" });
            setAnalysisResult(`Failed to analyze the case: ${error.message}`);
        } finally {
            setIsAnalysisLoading(false);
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
                        <Card className="shadow-lg">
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
                                                        <div className="flex justify-between items-center">
                                                            <div className="flex flex-wrap gap-2">
                                                                <Badge variant="outline">Jurisdiction: {caseItem.jurisdiction}</Badge>
                                                                <Badge variant="outline">Court: {caseItem.court}</Badge>
                                                                <Badge variant={caseItem.outcome === "Upheld" ? "default" : "destructive"}>Outcome: {caseItem.outcome}</Badge>
                                                            </div>
                                                            <Button size="sm" onClick={() => handleAnalyzeCase(caseItem.case_id)}>
                                                                <BrainCircuit className="mr-2 h-4 w-4"/>
                                                                Analyze Case
                                                            </Button>
                                                        </div>
                                                        <div>
                                                            <h4 className="font-semibold">AI Analysis:</h4>
                                                            <p>{caseItem.analysis}</p>
                                                        </div>
                                                        <div>
                                                            <h4 className="font-semibold">Summary:</h4>
                                                            <p>{caseItem.summary}</p>
                                                        </div>
                                                        <div>
                                                            <h4 className="font-semibold">Parties:</h4>
                                                            <p>{caseItem.parties.join(', ')}</p>
                                                        </div>
                                                        <div>
                                                            <h4 className="font-semibold">Relevant Sections & Articles:</h4>
                                                            <div className="flex flex-wrap gap-2">
                                                                {caseItem.relevant_sections.map(section => (
                                                                    <Badge key={section} variant="secondary">{section}</Badge>
                                                                ))}
                                                            </div>
                                                        </div>
                                                         <div>
                                                            <h4 className="font-semibold">Tags:</h4>
                                                            <div className="flex flex-wrap gap-2">
                                                                {caseItem.tags.map(tag => (
                                                                    <Badge key={tag} variant="secondary">{tag}</Badge>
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
             <Dialog open={isAnalysisDialogOpen} onOpenChange={setIsAnalysisDialogOpen}>
                <DialogContent className="sm:max-w-3xl h-3/4 flex flex-col">
                    <DialogHeader>
                        <DialogTitle>AI Case Analysis</DialogTitle>
                        <DialogDescription>
                           In-depth analysis of the selected case.
                        </DialogDescription>
                    </DialogHeader>
                     <div className="flex-1 overflow-y-auto pr-4">
                        {isAnalysisLoading ? (
                             <div className="flex items-center justify-center h-full">
                                <div className="space-y-4 w-full">
                                    <Skeleton className="h-8 w-3/4" />
                                    <Skeleton className="h-24 w-full" />
                                    <Skeleton className="h-16 w-full" />
                                </div>
                             </div>
                        ) : (
                            <ReactMarkdown className="prose dark:prose-invert max-w-none">
                                {analysisResult}
                            </ReactMarkdown>
                        )}
                    </div>
                </DialogContent>
            </Dialog>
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
        <>
            <AppSidebar />
            <div className='w-full h-screen overflow-hidden flex flex-col'>
                <AppHeader />
                <SidebarInset>
                    <CaseLawSearch />
                </SidebarInset>
            </div>
        </>
    );
}
