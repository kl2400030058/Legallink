
"use client";

import { forwardRef, useImperativeHandle, useRef, useState } from "react";
import type { GenerateLegalNoticeInput } from "@/ai/schemas/legal-notice-schemas";
import { useToast } from "@/hooks/use-toast";
import { uploadFiles } from "@/services/storage-service";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Download, Edit, Lightbulb, Wand2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { generateLegalNotice } from "@/ai/flows/generate-legal-notice";
import { useAuth } from "@/hooks/use-auth";
import { enhanceText } from "@/ai/flows/enhance-text-flow";

export const LegalNoticeGenerator = forwardRef(function LegalNoticeGenerator(props, ref) {
  const [legalNotice, setLegalNotice] = useState("");
  const [suggestions, setSuggestions] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const legalNoticeRef = useRef<HTMLDivElement>(null);
  const { auth, storage } = useAuth();

  useImperativeHandle(ref, () => ({
      async handleGenerate(data: GenerateLegalNoticeInput, files: File[], guarantorPhoto?: File, proofPhoto?: File, signature?: string, lawFirmLogo?: string) {
        setIsLoading(true);
        setLegalNotice("");
        setSuggestions("");

        if (!auth || !storage) {
          toast({title: 'Error', description: 'Firebase not initialized.', variant: 'destructive'});
          setIsLoading(false);
          return;
        }

        try {
          let uploadedFileUrls: string[] = [];
          if (files.length > 0) {
            uploadedFileUrls = await uploadFiles(auth, storage, files);
            toast({ title: "Supporting documents uploaded", description: `${files.length} file(s) have been attached.`});
          }
          
          let guarantorPhotoUrl: string | undefined;
          if (guarantorPhoto) {
              const [url] = await uploadFiles(auth, storage, [guarantorPhoto], 'guarantor-photos');
              guarantorPhotoUrl = url;
               toast({ title: "Guarantor photo uploaded" });
          }
          
          let proofPhotoUrl: string | undefined;
          if (proofPhoto) {
              const [url] = await uploadFiles(auth, storage, [proofPhoto], 'proof-photos');
              proofPhotoUrl = url;
              toast({ title: "Proof photo uploaded" });
          }

          const result = await generateLegalNotice({
            ...data,
            fileUrls: uploadedFileUrls,
            guarantorPhotoUrl: guarantorPhotoUrl,
            proofPhotoUrl: proofPhotoUrl,
            signatureDataUrl: signature,
            lawFirmLogoUrl: lawFirmLogo,
          });

          if (!result) {
            throw new Error("The AI failed to generate the legal document. This might be a temporary issue. Please try again in a moment.");
          }

          setLegalNotice(result.legalNotice);
          setSuggestions(result.suggestions);
        } catch (e: any) {
          toast({
            title: "Error",
            description: e.message || "Failed to generate legal notice. Please try again.",
            variant: "destructive",
          });
          console.error(e);
        } finally {
          setIsLoading(false);
        }
      }
  }));

  const handleImprove = async () => {
    if (!legalNotice) return;
    setIsLoading(true);
    try {
        const result = await enhanceText({ text: legalNotice });
        setLegalNotice(result.enhancedText);
        toast({ title: "Notice Improved", description: "The legal notice has been refined by AI." });
    } catch (e: any) {
        toast({ title: "Error", description: e.message || "Failed to improve notice.", variant: "destructive" });
    } finally {
        setIsLoading(false);
    }
  };
  
  const handleDownloadPdf = () => {
    if (!legalNoticeRef.current) return;
    setIsLoading(true);
    html2canvas(legalNoticeRef.current, {
      scale: 2,
      backgroundColor: null,
      useCORS: true,
    }).then((canvas) => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: [canvas.width, canvas.height],
      });
      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
      pdf.save('legal_notice.pdf');
      setIsLoading(false);
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="shadow-lg rounded-lg flex flex-col">
        <CardHeader className="flex flex-row items-center justify-between">
            <div className="space-y-1.5">
            <CardTitle className="flex items-center gap-2 font-headline">
                <Edit className="h-6 w-6 text-primary" />
                <span>Generated Legal Notice</span>
            </CardTitle>
            <CardDescription>
                Review the generated notice. You can edit the text directly.
            </CardDescription>
            </div>
            <div className="flex items-center gap-2">
                 <Button variant="outline" size="icon" onClick={handleImprove} disabled={!legalNotice || isLoading}>
                    <Wand2 className="h-4 w-4" />
                    <span className="sr-only">Improve with AI</span>
                </Button>
                <Button variant="outline" size="icon" onClick={handleDownloadPdf} disabled={!legalNotice || isLoading}>
                    <Download className="h-4 w-4" />
                    <span className="sr-only">Download PDF</span>
                </Button>
            </div>
        </CardHeader>
        <CardContent className="flex-1">
            <div ref={legalNoticeRef} className="prose prose-sm dark:prose-invert max-w-none rounded-md border p-4 min-h-[300px] bg-background">
            {isLoading && !legalNotice && (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                <p>Generating your legal notice...</p>
                </div>
            )}
            {legalNotice ? <ReactMarkdown>{legalNotice}</ReactMarkdown> :
            !isLoading && (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                <p>Your generated legal notice will appear here after you fill out the form.</p>
                </div>
            )}
            </div>
        </CardContent>
        </Card>

        <Card className="shadow-lg rounded-lg flex flex-col">
        <CardHeader>
            <CardTitle className="flex items-center gap-2 font-headline">
            <Lightbulb className="h-6 w-6 text-primary" />
            <span>AI Suggestions</span>
            </CardTitle>
            <CardDescription>
            Here are some suggestions and relevant legal sections.
            </CardDescription>
        </CardHeader>
        <CardContent className="flex-1">
            <div className="prose prose-sm dark:prose-invert max-w-none rounded-md border p-4 min-h-[300px]">
            {isLoading && !suggestions && (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                <p>Generating AI suggestions...</p>
                </div>
            )}
            {suggestions ? <ReactMarkdown>{suggestions}</ReactMarkdown> :
                !isLoading && (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                    <p>AI-powered suggestions will appear here.</p>
                </div>
            )}
            </div>
        </CardContent>
        </Card>
    </div>
  );
});
LegalNoticeGenerator.displayName = 'LegalNoticeGenerator';
