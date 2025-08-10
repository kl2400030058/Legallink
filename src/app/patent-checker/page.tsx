
'use client';

import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Lightbulb, AlertTriangle, BadgeCheck, Wand2 } from 'lucide-react';
import { checkPatent, PatentCheckOutput } from '@/ai/flows/patent-check-flow';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';

function PatentCheckerPage() {
    const [ideaDescription, setIdeaDescription] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<PatentCheckOutput | null>(null);
    const { toast } = useToast();

    const handleAnalyze = async () => {
        if (!ideaDescription.trim()) {
            toast({ title: 'No idea description', description: 'Please describe your idea before analyzing.', variant: 'destructive' });
            return;
        }

        setIsLoading(true);
        setResult(null);

        try {
            const analysisResult = await checkPatent({ ideaDescription });
            setResult(analysisResult);
        } catch (error: any) {
            toast({ title: 'Analysis Failed', description: error.message, variant: 'destructive' });
        } finally {
            setIsLoading(false);
        }
    };
    
    const getConfidenceColor = (confidence: 'Low' | 'Medium' | 'High' | 'Very High') => {
        switch (confidence) {
            case 'Low': return 'bg-yellow-500';
            case 'Medium': return 'bg-orange-500';
            case 'High': return 'bg-green-500';
            case 'Very High': return 'bg-green-700';
            default: return 'bg-gray-500';
        }
    }

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Lightbulb /> Patent Checker</CardTitle>
                    <CardDescription>Enter a description of your startup idea to check if it's potentially patentable.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Textarea 
                        placeholder="Describe your startup idea in detail. Include the problem it solves, its key features, and what makes it unique."
                        value={ideaDescription}
                        onChange={(e) => setIdeaDescription(e.target.value)}
                        rows={6}
                        className="text-base"
                    />
                    <Button onClick={handleAnalyze} disabled={!ideaDescription || isLoading} className="w-full">
                        <Wand2 className="mr-2" />
                        {isLoading ? 'Analyzing...' : 'Analyze My Idea'}
                    </Button>
                </CardContent>
            </Card>

            {isLoading && (
                 <Card>
                    <CardHeader>
                        <Skeleton className="h-8 w-1/2" />
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                         <Skeleton className="h-4 w-2/3" />
                    </CardContent>
                </Card>
            )}

            {result && (
                <Card className={result.isPatentable ? "border-green-500" : "border-destructive"}>
                    <CardHeader>
                        <div className="flex justify-between items-start">
                            <div>
                                <CardTitle className="flex items-center gap-2">
                                     {result.isPatentable ? <BadgeCheck className="text-green-500"/> : <AlertTriangle className="text-destructive"/>}
                                     Patentability Analysis
                                </CardTitle>
                                <CardDescription>
                                    {result.isPatentable ? "This idea has potential for patentability." : "This idea may face challenges in getting patented."}
                                </CardDescription>
                            </div>
                            <Badge variant={result.isPatentable ? "default" : "destructive"}>
                                {result.isPatentable ? "Likely Patentable" : "Likely Not Patentable"}
                            </Badge>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                         <div className="flex items-center gap-2 mb-4">
                            <span className="font-semibold">Overall Confidence:</span>
                             <div className="flex items-center gap-1">
                                <div className={`w-4 h-4 rounded-full ${getConfidenceColor(result.confidence)}`}></div>
                                <span>{result.confidence}</span>
                            </div>
                        </div>

                        <div>
                            <h4 className="font-semibold mb-2">Summary of Analysis:</h4>
                            <p className="text-sm text-muted-foreground bg-muted p-3 rounded-md">{result.summary}</p>
                        </div>
                        
                        <div>
                            <h4 className="font-semibold mb-2">AI Suggestions & Keynotes:</h4>
                            <ul className="space-y-2 list-disc list-inside">
                                {result.suggestions.length > 0 ? (
                                    result.suggestions.map((suggestion, index) => (
                                        <li key={index} className="text-sm">{suggestion}</li>
                                    ))
                                ) : (
                                    <p className="text-sm text-muted-foreground">No specific suggestions were generated.</p>
                                )}
                            </ul>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}

export default PatentCheckerPage;
