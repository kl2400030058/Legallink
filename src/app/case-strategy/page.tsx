
'use client';

import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Lightbulb, FileText, Wand2, ShieldCheck, AlertTriangle, ListOrdered, GraduationCap } from 'lucide-react';
import { generateCaseStrategy, CaseStrategyOutput } from '@/ai/flows/case-strategy-flow';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';

function CaseStrategyPage() {
    const [caseDescription, setCaseDescription] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<CaseStrategyOutput | null>(null);
    const { toast } = useToast();

    const handleAnalyze = async () => {
        if (!caseDescription.trim()) {
            toast({ title: 'No input provided', description: 'Please describe your legal scenario to generate a strategy.', variant: 'destructive' });
            return;
        }

        setIsLoading(true);
        setResult(null);

        try {
            const analysisResult = await generateCaseStrategy({ caseDescription });
            setResult(analysisResult);
        } catch (error: any) {
            toast({ title: 'Analysis Failed', description: error.message, variant: 'destructive' });
        } finally {
            setIsLoading(false);
        }
    };
    
    const getStrengthColor = (strength: 'High' | 'Medium' | 'Low') => {
        switch (strength) {
            case 'High': return 'bg-green-500';
            case 'Medium': return 'bg-yellow-500';
            case 'Low': return 'bg-red-500';
            default: return 'bg-gray-500';
        }
    }

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 font-headline"><GraduationCap /> Case Strategy Prototyper</CardTitle>
                    <CardDescription>Describe your legal scenario, and the AI will generate a potential strategy, including key arguments, risks, and next steps.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Textarea 
                        placeholder="Describe your legal situation in detail. For example: 'I am a landlord. My tenant has not paid rent for three months and is causing a nuisance...'."
                        value={caseDescription}
                        onChange={(e) => setCaseDescription(e.target.value)}
                        rows={8}
                        className="text-base"
                    />
                    <Button onClick={handleAnalyze} disabled={!caseDescription || isLoading} className="w-full">
                        <Wand2 className="mr-2" />
                        {isLoading ? 'Generating Strategy...' : 'Prototype My Case Strategy'}
                    </Button>
                </CardContent>
            </Card>

            {isLoading && (
                 <Card>
                    <CardHeader>
                        <Skeleton className="h-8 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Skeleton className="h-20 w-full" />
                        <Skeleton className="h-20 w-full" />
                        <Skeleton className="h-20 w-full" />
                    </CardContent>
                </Card>
            )}

            {result && (
                <Card className="border-primary">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><FileText /> {result.strategyTitle}</CardTitle>
                        <CardDescription>This is an AI-generated prototype strategy. It is not legal advice. Always consult a qualified lawyer.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div>
                            <h4 className="font-semibold mb-2 flex items-center gap-2 text-lg">Strategy Summary</h4>
                            <p className="text-sm text-muted-foreground bg-muted p-3 rounded-md">{result.summary}</p>
                        </div>
                        
                        <Separator />
                        
                        <div>
                            <h4 className="font-semibold mb-2 flex items-center gap-2 text-lg"><ShieldCheck /> Key Arguments</h4>
                            <div className="space-y-4">
                                {result.keyArguments.map((arg, index) => (
                                    <div key={index} className="p-4 border rounded-lg">
                                        <div className="flex justify-between items-start">
                                            <p className="font-semibold">{arg.argument}</p>
                                            <Badge style={{ backgroundColor: getStrengthColor(arg.strength) }} className="text-white">{arg.strength} Strength</Badge>
                                        </div>
                                        <div className='mt-2'>
                                            <p className='text-xs font-semibold uppercase text-muted-foreground'>Supporting Evidence Needed:</p>
                                            <div className="flex flex-wrap gap-2 mt-1">
                                                {arg.supportingEvidence.map(evidence => (
                                                    <Badge key={evidence} variant="secondary">{evidence}</Badge>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                         <Separator />
                        
                        <div>
                            <h4 className="font-semibold mb-2 flex items-center gap-2 text-lg"><AlertTriangle /> Potential Risks & Counter-Arguments</h4>
                             <div className="space-y-4">
                                {result.potentialRisks.map((risk, index) => (
                                    <div key={index} className="p-4 bg-muted/50 rounded-lg">
                                        <p className="font-semibold">{risk.risk}</p>
                                        <p className="text-sm text-muted-foreground mt-1 border-l-2 border-primary pl-2"><strong>Mitigation:</strong> {risk.mitigation}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <Separator />

                        <div>
                            <h4 className="font-semibold mb-2 flex items-center gap-2 text-lg"><ListOrdered /> Suggested Next Steps</h4>
                            <ul className="space-y-2 list-decimal list-inside">
                                {result.suggestedNextSteps.map((step, index) => (
                                    <li key={index} className="text-sm">{step}</li>
                                ))}
                            </ul>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}

export default CaseStrategyPage;
