
"use client";

import { useRef, useState } from "react";
import { generateLegalNotice } from "@/ai/flows/generate-legal-notice";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Edit, Lightbulb, Send, Paperclip, X, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import ReactMarkdown from "react-markdown";
import { uploadFiles } from "@/services/storage-service";
import { Badge } from "@/components/ui/badge";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { useSidebar } from "@/components/ui/sidebar";

export function LegalNoticeGenerator() {
  const [issueDescription, setIssueDescription] = useState("");
  const [legalNotice, setLegalNotice] = useState("");
  const [suggestions, setSuggestions] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const { toast } = useToast();
  const legalNoticeRef = useRef<HTMLDivElement>(null);
  const { setOpen, setOpenMobile, isMobile, open, openMobile } = useSidebar();


  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      setFiles((prevFiles) => [...prevFiles, ...Array.from(event.target.files!)]);
    }
  };

  const handleRemoveFile = (index: number) => {
    setFiles((prevFiles) => prevFiles.filter((_, i) => i !== index));
  };


  const handleGenerate = async () => {
    if (!issueDescription.trim()) {
      toast({
        title: "Error",
        description: "Please describe your legal issue.",
        variant: "destructive",
      });
      return;
    }
    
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
        issueDescription,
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
    <div className="flex flex-col h-full">
      <div className="px-4 py-4 bg-background border-b sticky top-0 z-10">
        <div className="relative max-w-xl mx-auto">
          <Textarea
            placeholder="e.g., My tenant has not paid rent for two months..."
            value={issueDescription}
            onChange={(e) => setIssueDescription(e.target.value)}
            rows={1}
            className="pr-24 min-h-[48px] resize-none"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleGenerate();
              }
            }}
          />
          <div className="absolute top-1/2 right-3 -translate-y-1/2 flex items-center gap-2">
            <label htmlFor="file-upload" className="cursor-pointer">
              <Paperclip className="h-5 w-5 text-muted-foreground hover:text-primary" />
              <input
                id="file-upload"
                type="file"
                multiple
                className="hidden"
                onChange={handleFileChange}
              />
            </label>
            <Button
              size="icon"
              onClick={handleGenerate}
              disabled={isLoading}
              className="h-8 w-8"
            >
              {isLoading ? (
                <svg
                  className="animate-spin h-5 w-5"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
              ) : (
                <Send className="h-5 w-5" />
              )}
              <span className="sr-only">Generate</span>
            </Button>
          </div>
        </div>
        {files.length > 0 && (
          <div className="max-w-xl mx-auto mt-2 flex flex-wrap gap-2">
            {files.map((file, index) => (
              <Badge key={index} variant="secondary" className="flex items-center gap-1">
                {file.name}
                <button onClick={() => handleRemoveFile(index)} className="rounded-full hover:bg-muted-foreground/20 p-0.5">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
        )}
      </div>
      <div className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="mx-auto max-w-4xl space-y-8">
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
            <CardContent className="flex-1 overflow-auto">
              <div ref={legalNoticeRef} className="prose prose-sm dark:prose-invert max-w-none rounded-md border p-4 min-h-[300px]">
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
            <CardContent className="flex-1 overflow-auto">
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
