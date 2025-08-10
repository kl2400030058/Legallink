
'use client';

import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Lightbulb, AlertTriangle, BadgeCheck, Wand2, FileCheck2, Upload, Trash2, Paperclip } from 'lucide-react';
import { verifyDocument, DocumentVerifierOutput, DocumentVerifierInput } from '@/ai/flows/document-verifier-flow';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';

function DocumentVerifierPage() {
    const [ideaDescription, setIdeaDescription] = useState('');
    const [file, setFile] = useState<File | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<DocumentVerifierOutput | null>(null);
    const { toast } = useToast();

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = event.target.files?.[0];
        if (selectedFile) {
            setFile(selectedFile);
            setResult(null);
        }
    };
    
    const removeFile = () => {
        setFile(null);
        const input = document.getElementById('document-upload') as HTMLInputElement;
        if(input) input.value = '';
    }

    const handleAnalyze = async () => {
        if (!ideaDescription.trim() && !file) {
            toast({ title: 'No input provided', description: 'Please describe your idea or upload a document to analyze.', variant: 'destructive' });
            return;
        }

        setIsLoading(true);
        setResult(null);

        try {
            let analysisInput: DocumentVerifierInput = { ideaDescription };

            if (file) {
                 const reader = new FileReader();
                 reader.readAsDataURL(file);
                 reader.onload = async () => {
                    const documentDataUri = reader.result as string;
                    analysisInput.documentDataUri = documentDataUri;
                    const analysisResult = await verifyDocument(analysisInput);
                    setResult(analysisResult);
                    setIsLoading(false);
                 };
                 reader.onerror = (error) => {
                     setIsLoading(false);
                     throw new Error("Failed to read the file.");
                 }
            } else {
                const analysisResult = await verifyDocument(analysisInput);
                setResult(analysisResult);
                setIsLoading(false);
            }

        } catch (error: any) {
            toast({ title: 'Analysis Failed', description: error.message, variant: 'destructive' });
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
                    <CardTitle className="flex items-center gap-2"><FileCheck2 /> Document Verifier</CardTitle>
                    <CardDescription>Enter a description of your idea, or upload a document (Word, PDF, PPT, ZIP) to check for its uniqueness and patentability.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Textarea 
                        placeholder="Describe your idea or document in detail. Include the problem it solves, its key features, and what makes it unique. If you upload a document, this text will be used as additional context."
                        value={ideaDescription}
                        onChange={(e) => setIdeaDescription(e.target.value)}
                        rows={6}
                        className="text-base"
                    />
                     <div className="space-y-2">
                        <label htmlFor="document-upload" className="font-medium text-sm">Or Upload a Document</label>
                        <Input 
                            id="document-upload"
                            type="file" 
                            onChange={handleFileChange} 
                            accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,.pdf,application/pdf,.ppt,.pptx,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation,.zip,application/zip"
                            className="flex-1" />
                         {file && (
                            <div className="text-sm text-muted-foreground flex items-center justify-between p-2 bg-muted rounded-md"><span className='flex items-center gap-1'><Paperclip className="w-4 h-4"/>{file.name}</span> <Button variant="ghost" size="icon" onClick={removeFile}><Trash2 className="w-4 h-4" /></Button></div>
                        )}
                    </div>
                    <Button onClick={handleAnalyze} disabled={(!ideaDescription && !file) || isLoading} className="w-full">
                        <Wand2 className="mr-2" />
                        {isLoading ? 'Analyzing...' : 'Analyze Uniqueness'}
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
                                     Uniqueness Analysis
                                </CardTitle>
                                <CardDescription>
                                    {result.isPatentable ? "This idea appears to be unique and has potential for patentability." : "This idea may face challenges in getting patented due to existing art."}
                                </CardDescription>
                            </div>
                            <Badge variant={result.isPatentable ? "default" : "destructive"}>
                                {result.isPatentable ? "Likely Unique" : "Likely Not Unique"}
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

export default DocumentVerifierPage;
