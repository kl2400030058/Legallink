
'use client';

import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { ShieldAlert, Upload, AlertTriangle, BadgeCheck } from 'lucide-react';
import { detectTampering, DetectTamperingOutput } from '@/ai/flows/detect-tampering-flow';
import Image from 'next/image';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';

function TamperDetectionPage() {
    const [file, setFile] = useState<File | null>(null);
    const [filePreview, setFilePreview] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<DetectTamperingOutput | null>(null);
    const { toast } = useToast();

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = event.target.files?.[0];
        if (selectedFile) {
            setFile(selectedFile);
            setResult(null);
            
            // Only generate a preview if the file is an image.
            if (selectedFile.type.startsWith('image/')) {
                 const reader = new FileReader();
                reader.onloadend = () => {
                    setFilePreview(reader.result as string);
                };
                reader.readAsDataURL(selectedFile);
            } else {
                // Clear preview for non-image files like PDFs.
                setFilePreview(null);
            }
        }
    };

    const handleAnalyze = async () => {
        if (!file) {
            toast({ title: 'No file selected', description: 'Please upload a document to analyze.', variant: 'destructive' });
            return;
        }

        setIsLoading(true);
        setResult(null);

        try {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = async () => {
                const documentDataUri = reader.result as string;
                const analysisResult = await detectTampering({ documentDataUri });
                setResult(analysisResult);
            };
            reader.onerror = (error) => {
                throw new Error("Failed to read the file.");
            }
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
            case 'High': return 'bg-red-600';
            case 'Very High': return 'bg-red-800';
            default: return 'bg-gray-500';
        }
    }

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><ShieldAlert /> Document Tampering Detection</CardTitle>
                    <CardDescription>Upload a document (e.g., JPEG, PNG, PDF, ZIP) to check for signs of digital alteration or tampering.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center space-x-4">
                        <Input type="file" onChange={handleFileChange} accept="image/*,application/pdf,application/zip" className="flex-1" />
                        <Button onClick={handleAnalyze} disabled={!file || isLoading}>
                            {isLoading ? 'Analyzing...' : 'Analyze Document'}
                        </Button>
                    </div>
                     {filePreview && !result && (
                        <div className="relative w-full h-96 border rounded-md overflow-hidden">
                           <Image src={filePreview} alt="File Preview" layout="fill" objectFit="contain" />
                        </div>
                    )}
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
                <Card className={result.isTampered ? "border-destructive" : "border-green-500"}>
                    <CardHeader>
                        <div className="flex justify-between items-start">
                            <div>
                                <CardTitle className="flex items-center gap-2">
                                     {result.isTampered ? <AlertTriangle className="text-destructive"/> : <BadgeCheck className="text-green-500" />}
                                     Analysis Result
                                </CardTitle>
                                <CardDescription>{result.summary}</CardDescription>
                            </div>
                            <Badge variant={result.isTampered ? "destructive" : "default"}>
                                {result.isTampered ? "Tampering Detected" : "No Tampering Detected"}
                            </Badge>
                        </div>
                    </CardHeader>
                    <CardContent>
                         <div className="flex items-center gap-2 mb-4">
                            <span className="font-semibold">Overall Confidence:</span>
                             <div className="flex items-center gap-1">
                                <div className={`w-4 h-4 rounded-full ${getConfidenceColor(result.overallConfidence)}`}></div>
                                <span>{result.overallConfidence}</span>
                            </div>
                        </div>

                        <h4 className="font-semibold mb-2">Detailed Findings:</h4>
                        <div className="space-y-2">
                            {result.findings.length > 0 ? (
                                result.findings.map((finding, index) => (
                                    <div key={index} className="p-3 bg-muted rounded-md text-sm">
                                        <p>{finding.finding}</p>
                                        <p className="text-xs text-muted-foreground mt-1">Confidence: {finding.confidence}</p>
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-muted-foreground">No specific issues were flagged by the AI.</p>
                            )}
                        </div>
                    </CardContent>
                </Card>
            )}

        </div>
    );
}

export default TamperDetectionPage;
