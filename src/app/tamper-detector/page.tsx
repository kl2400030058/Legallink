
'use client';

import { useState, useRef, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { ShieldAlert, Upload, AlertTriangle, BadgeCheck, PieChart as PieChartIcon, FileText } from 'lucide-react';
import { detectTampering, DetectTamperingOutput } from '@/ai/flows/detect-tampering-flow';
import Image from 'next/image';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { ChartContainer, ChartConfig, ChartTooltip, ChartTooltipContent, PieChart, Pie, Cell } from '@/components/ui/chart';

function TamperDetectorPage() {
    const [file, setFile] = useState<File | null>(null);
    const [filePreview, setFilePreview] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<DetectTamperingOutput | null>(null);
    const { toast } = useToast();
    const imageRef = useRef<HTMLImageElement>(null);
    const [imageSize, setImageSize] = useState({width: 0, height: 0});

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = event.target.files?.[0];
        if (selectedFile) {
            setFile(selectedFile);
            setResult(null);
            
            if (selectedFile.type.startsWith('image/')) {
                 const reader = new FileReader();
                reader.onloadend = () => {
                    setFilePreview(reader.result as string);
                };
                reader.readAsDataURL(selectedFile);
            } else {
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

    const chartConfig = result?.analysisChartData.reduce((acc, item) => {
        acc[item.category as keyof typeof acc] = {
            label: item.category,
            color: item.fill,
        };
        return acc;
    }, {} as ChartConfig);

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><ShieldAlert /> Document Tamper Detector</CardTitle>
                    <CardDescription>Upload a document (Image, PDF, DOCX) to check for signs of digital alteration or tampering.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center space-x-4">
                        <Input type="file" onChange={handleFileChange} accept="image/jpeg,image/png,image/webp,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" className="flex-1" />
                        <Button onClick={handleAnalyze} disabled={!file || isLoading}>
                            {isLoading ? 'Analyzing...' : 'Analyze Document'}
                        </Button>
                    </div>
                    {file && (
                        <div className="relative w-full p-4 border rounded-md overflow-hidden bg-muted">
                           {file.type.startsWith('image/') && filePreview ? (
                                <div className='relative'>
                                    <Image 
                                        ref={imageRef}
                                        src={filePreview} 
                                        alt="File Preview" 
                                        width={0}
                                        height={0}
                                        sizes="100vw"
                                        style={{ width: '100%', height: 'auto' }}
                                        onLoad={(e) => {
                                            const img = e.target as HTMLImageElement;
                                            setImageSize({ width: img.naturalWidth, height: img.naturalHeight });
                                        }}
                                    />
                                    {result?.isTampered && result.findings.map((finding, index) => {
                                        if (!finding.region || !imageRef.current) return null;
                                        const scaleX = imageRef.current.clientWidth / imageSize.width;
                                        const scaleY = imageRef.current.clientHeight / imageSize.height;

                                        return (
                                            <div
                                                key={index}
                                                className="absolute border-2 border-red-500 bg-red-500/20"
                                                style={{
                                                    left: `${finding.region.x * scaleX}px`,
                                                    top: `${finding.region.y * scaleY}px`,
                                                    width: `${finding.region.width * scaleX}px`,
                                                    height: `${finding.region.height * scaleY}px`,
                                                }}
                                                title={`${finding.category}: ${finding.finding}`}
                                            />
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className='flex items-center gap-4 text-muted-foreground'>
                                    <FileText className="h-10 w-10"/>
                                    <div>
                                        <p className='font-bold'>{file.name}</p>
                                        <p className='text-sm'>Preview not available for this file type.</p>
                                    </div>
                                </div>
                           )}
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
                    <CardContent className="space-y-6">
                         <div className="flex items-center gap-2 mb-4">
                            <span className="font-semibold">Overall Confidence:</span>
                             <div className="flex items-center gap-1">
                                <div className={`w-4 h-4 rounded-full ${getConfidenceColor(result.overallConfidence)}`}></div>
                                <span>{result.overallConfidence}</span>
                            </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-6">
                             <div>
                                <h4 className="font-semibold mb-2">Detailed Findings:</h4>
                                <div className="space-y-2">
                                    {result.findings.length > 0 ? (
                                        result.findings.map((finding, index) => (
                                            <div key={index} className="p-3 bg-muted rounded-md text-sm">
                                                <p className='font-semibold'>{finding.category}</p>
                                                <p>{finding.finding}</p>
                                                <p className="text-xs text-muted-foreground mt-1">Confidence: {finding.confidence}</p>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-sm text-muted-foreground">No specific issues were flagged by the AI.</p>
                                    )}
                                </div>
                             </div>
                              {result.analysisChartData && result.analysisChartData.length > 0 && chartConfig && (
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2 text-lg"><PieChartIcon /> Findings Breakdown</CardTitle>
                                        <CardDescription>Distribution of tampering finding categories.</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <ChartContainer config={chartConfig} className='h-[250px] w-full'>
                                            <PieChart>
                                                <ChartTooltip content={<ChartTooltipContent nameKey="count" hideLabel />} />
                                                <Pie data={result.analysisChartData} dataKey="count" nameKey="category" innerRadius={60}>
                                                    {result.analysisChartData.map((entry) => (
                                                        <Cell key={entry.category} fill={entry.fill} />
                                                    ))}
                                                </Pie>
                                            </PieChart>
                                        </ChartContainer>
                                    </CardContent>
                                </Card>
                            )}
                        </div>
                    </CardContent>
                </Card>
            )}

        </div>
    );
}

export default TamperDetectorPage;
