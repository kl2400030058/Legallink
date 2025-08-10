
'use client';

import { useEffect, useState } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { BrainCircuit, Search, Languages, Volume2, Landmark } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { analyzeCaseLaw } from '@/ai/flows/analyze-case-law';
import { analyzeCaseDetails, AnalyzeCaseDetailsOutput } from '@/ai/flows/analyze-case-details-flow';
import type { AnalyzeCaseLawOutput } from '@/ai/schemas/case-law-schemas';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import caseLawData from '@/../case_law.json';
import Image from 'next/image';

const indianLanguages = [
    { value: 'English', label: 'English' },
    { value: 'Hindi', label: 'Hindi (हिन्दी)' },
    { value: 'Assamese', label: 'Assamese (অসমীয়া)' },
    { value: 'Bengali', label: 'Bengali (বাংলা)' },
    { value: 'Bodo', label: 'Bodo (बोड़ो)' },
    { value: 'Dogri', label: 'Dogri (डोगरी)' },
    { value: 'Gujarati', label: 'Gujarati (ગુજરાતી)' },
    { value: 'Kannada', label: 'Kannada (ಕನ್ನಡ)' },
    { value: 'Kashmiri', label: 'Kashmiri (कश्मीरी)' },
    { value: 'Konkani', label: 'Konkani (कोंकणी)' },
    { value: 'Maithili', label: 'Maithili (मैथिली)' },
    { value: 'Malayalam', label: 'Malayalam (മലയാളം)' },
    { value: 'Manipuri', label: 'Manipuri (মৈতৈলোন্)' },
    { value: 'Marathi', label: 'Marathi (मराठी)' },
    { value: 'Nepali', label: 'Nepali (नेपाली)' },
    { value: 'Odia', label: 'Odia (ଓଡ଼ିଆ)' },
    { value: 'Punjabi', label: 'Punjabi (ਪੰਜਾਬੀ)' },
    { value: 'Sanskrit', label: 'Sanskrit (संस्कृतम्)' },
    { value: 'Santali', label: 'Santali (ᱥᱟᱱᱛᱟᱲᱤ)' },
    { value: 'Sindhi', label: 'Sindhi (सिन्धी)' },
    { value: 'Tamil', label: 'Tamil (தமிழ்)' },
    { value: 'Telugu', label: 'Telugu (తెలుగు)' },
    { value: 'Urdu', label: 'Urdu (اُردُو)' },
];

function CaseLawSearch() {
    const [query, setQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [results, setResults] = useState<AnalyzeCaseLawOutput | null>(null);
    const [analysisResult, setAnalysisResult] = useState<AnalyzeCaseDetailsOutput | null>(null);
    const [isAnalysisLoading, setIsAnalysisLoading] = useState(false);
    const [isAnalysisDialogOpen, setIsAnalysisDialogOpen] = useState(false);
    const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
    const [selectedLanguage, setSelectedLanguage] = useState('English');
    const { toast } = useToast();
    
    const latestCases = [...caseLawData].sort((a, b) => b.year - a.year).slice(0, 3);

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
    
    const openAnalysisDialog = (caseId: string) => {
        if (!caseId) return;
        setSelectedCaseId(caseId);
        setIsAnalysisDialogOpen(true);
    };
    
    useEffect(() => {
        if (selectedCaseId && isAnalysisDialogOpen) {
            const handleAnalyzeCase = async (caseId: string, language: string) => {
                setIsAnalysisLoading(true);
                setAnalysisResult(null);
                try {
                    const res = await analyzeCaseDetails({ caseId, language });
                    setAnalysisResult(res);
                } catch (error: any) {
                    toast({ title: "Error analyzing case details", description: error.message, variant: "destructive" });
                } finally {
                    setIsAnalysisLoading(false);
                }
            };
            handleAnalyzeCase(selectedCaseId, selectedLanguage);
        }
    }, [selectedCaseId, selectedLanguage, isAnalysisDialogOpen, toast]);


    return (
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
                                                    {caseItem.image_url && (
                                                        <div className="relative w-full h-48 rounded-lg overflow-hidden my-4">
                                                            <Image
                                                                src={caseItem.image_url}
                                                                alt={`Image for ${caseItem.case_name}`}
                                                                fill
                                                                style={{objectFit: "cover"}}
                                                                className="transition-transform duration-300 hover:scale-105"
                                                                data-ai-hint="landmark court"
                                                            />
                                                        </div>
                                                    )}
                                                    <div className="flex justify-between items-center">
                                                        <div className="flex flex-wrap gap-2">
                                                            <Badge variant="outline">Jurisdiction: {caseItem.jurisdiction}</Badge>
                                                            <Badge variant="outline">Court: {caseItem.court}</Badge>
                                                            <Badge variant={caseItem.outcome === "Upheld" ? "default" : "destructive"}>Outcome: {caseItem.outcome}</Badge>
                                                        </div>
                                                        <Button size="sm" onClick={() => openAnalysisDialog(caseItem.case_id)}>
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

                {!results && !isLoading && (
                     <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Landmark/> Latest Landmark Cases</CardTitle>
                            <CardDescription>
                                Here are some of the most recent cases in the database.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {latestCases.map(caseItem => (
                                <div key={caseItem.case_id} className="border-b pb-4 last:border-b-0">
                                    <h2 className="text-lg font-semibold">{caseItem.case_name} ({caseItem.year})</h2>
                                    <p className="text-sm text-muted-foreground mt-1">{caseItem.summary}</p>
                                     <Button size="sm" variant="link" className="p-0 h-auto mt-2" onClick={() => openAnalysisDialog(caseItem.case_id)}>
                                        Analyze Case
                                    </Button>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                )}
            </div>
             <Dialog open={isAnalysisDialogOpen} onOpenChange={setIsAnalysisDialogOpen}>
                <DialogContent className="sm:max-w-3xl h-3/4 flex flex-col">
                    <DialogHeader>
                        <DialogTitle>AI Case Analysis</DialogTitle>
                        <DialogDescription>
                           In-depth analysis of the selected case, with audio explanation.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="flex items-center gap-2">
                        <Languages className="h-5 w-5" />
                        <Select onValueChange={setSelectedLanguage} defaultValue={selectedLanguage}>
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="Select language" />
                            </SelectTrigger>
                            <SelectContent>
                                {indianLanguages.map(lang => (
                                    <SelectItem key={lang.value} value={lang.value}>{lang.label}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                     <div className="flex-1 overflow-y-auto pr-4 border-t pt-4 mt-2">
                        {isAnalysisLoading ? (
                            <div className="flex flex-col items-center justify-center h-full">
                                <svg className="animate-spin h-8 w-8 text-primary mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                <p className="text-muted-foreground">Analyzing in {selectedLanguage}...</p>
                             </div>
                        ) : analysisResult ? (
                            <div className="prose dark:prose-invert max-w-none space-y-6">
                                <div>
                                    <h3 className="flex items-center gap-2 font-bold"><Volume2 /> Audio Summary</h3>
                                    <audio controls src={analysisResult.analysisAudio} className="w-full">
                                        Your browser does not support the audio element.
                                    </audio>
                                </div>
                                <div>
                                    <h3 className="font-bold">Summary for a Common Person</h3>
                                    <p>{analysisResult.analysis.summary}</p>
                                </div>
                                <div>
                                    <h3 className="font-bold">Key Legal Points</h3>
                                    <ul className="list-disc pl-5">
                                        {analysisResult.analysis.keyPoints.map((point, index) => <li key={index}>{point}</li>)}
                                    </ul>
                                </div>
                                <div>
                                    <h3 className="font-bold">Practical Applications</h3>
                                    <ul className="list-disc pl-5">
                                        {analysisResult.analysis.applications.map((point, index) => <li key={index}>{point}</li>)}
                                    </ul>
                                </div>
                            </div>
                        ) : <p className="text-center text-muted-foreground">Could not load analysis.</p>}
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}

export default function CaseLawPage() {
    return (
        <CaseLawSearch />
    );
}
