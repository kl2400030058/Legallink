
"use client";

import { useRef, useState } from "react";
import { useSidebar } from "@/components/ui/sidebar";
import { LegalNoticeForm } from "./legal-notice-form";
import { generateLegalNotice, GenerateLegalNoticeInput } from "@/ai/flows/generate-legal-notice";
import { useToast } from "@/hooks/use-toast";
import { uploadFiles } from "@/services/storage-service";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Download, Edit, Lightbulb } from "lucide-react";
import ReactMarkdown from "react-markdown";

export function LegalNoticeGenerator() {
  const [legalNotice, setLegalNotice] = useState("");
  const [suggestions, setSuggestions] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const legalNoticeRef = useRef<HTMLDivElement>(null);
  const { setOpen, setOpenMobile, isMobile, open, openMobile } = useSidebar();


  const handleGenerate = async (data: GenerateLegalNoticeInput, files: File[]) => {
    if (isMobile && openMobile) {
        setOpenMobile(false);
    }
    if (!isMobile && open) {
        setOpen(false);
    }

    setIsLoading(true);
    setLegalNotice("");
    setSuggestions("");

    try {
      let uploadedFileUrls: string[] = [];
      if (files.length > 0) {
        uploadedFileUrls = await uploadFiles(files);
      }

      const result = await generateLegalNotice({
        ...data,
        fileUrls: uploadedFileUrls,
      });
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
  };
  
  const handleDownloadPdf = () => {
    if (!legalNoticeRef.current) return;
    setIsLoading(true);
    html2canvas(legalNoticeRef.current, {
      scale: 2,
      backgroundColor: null,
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
    <div className="flex flex-col flex-1">
      <div className="px-4 py-4 bg-background border-b sticky top-0 z-10">
        <LegalNoticeForm onGenerate={handleGenerate} isLoading={isLoading} />
      </div>
      <div className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="mx-auto max-w-7xl space-y-8">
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
              <Button variant="outline" size="icon" onClick={handleDownloadPdf} disabled={!legalNotice || isLoading}>
                <Download className="h-4 w-4" />
                <span className="sr-only">Download PDF</span>
              </Button>
            </CardHeader>
            <CardContent className="flex-1">
              <div ref={legalNoticeRef} className="prose prose-sm dark:prose-invert max-w-none rounded-md border p-4 min-h-[300px] bg-background">
                {isLoading && !legalNotice && (
                  <div className="flex items-center justify-center h-full text-muted-foreground">
                    <p>Generating your legal notice...</p>
                  </div>
                )}
                {legalNotice && <ReactMarkdown>{legalNotice}</ReactMarkdown>}
                {!isLoading && !legalNotice && (
                  <div className="flex items-center justify-center h-full text-muted-foreground">
                    <p>Your generated legal notice will appear here...</p>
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
                {suggestions && <ReactMarkdown>{suggestions}</ReactMarkdown>}
                {!isLoading && !suggestions && (
                  <div className="flex items-center justify-center h-full text-muted-foreground">
                    <p>AI-powered suggestions will appear here.</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
