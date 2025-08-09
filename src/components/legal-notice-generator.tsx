"use client";

import { useState } from "react";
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
import { Edit, Lightbulb, Send } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import ReactMarkdown from "react-markdown";

export function LegalNoticeGenerator() {
  const [issueDescription, setIssueDescription] = useState("");
  const [legalNotice, setLegalNotice] = useState("");
  const [suggestions, setSuggestions] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleGenerate = async () => {
    if (!issueDescription.trim()) {
      toast({
        title: "Error",
        description: "Please describe your legal issue.",
        variant: "destructive",
      });
      return;
    }
    setIsLoading(true);
    setLegalNotice("");
    setSuggestions("");

    try {
      const result = await generateLegalNotice({ issueDescription });
      setLegalNotice(result.legalNotice);
      setSuggestions(result.suggestions);
    } catch (e) {
      toast({
        title: "Error",
        description: "Failed to generate legal notice. Please try again.",
        variant: "destructive",
      });
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-grow container mx-auto py-8 px-4 md:px-6">
        <div className="grid gap-8 md:grid-cols-2 items-start">
          <Card className="shadow-lg rounded-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-headline">
                <Edit className="h-6 w-6 text-primary" />
                <span>Generated Legal Notice</span>
              </CardTitle>
              <CardDescription>
                Review the generated notice. You can edit the text directly.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="prose prose-sm dark:prose-invert max-w-none h-[400px] overflow-auto rounded-md border p-2">
                {isLoading && !legalNotice && (
                  <div className="flex items-center justify-center h-full text-muted-foreground">
                    <p>Generating your legal notice...</p>
                  </div>
                )}
                {!isLoading && legalNotice && <ReactMarkdown>{legalNotice}</ReactMarkdown>}
                {!isLoading && !legalNotice && (
                  <div className="flex items-center justify-center h-full text-muted-foreground">
                    <p>Your generated legal notice will appear here...</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg rounded-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-headline">
                <Lightbulb className="h-6 w-6 text-primary" />
                <span>AI Suggestions</span>
              </CardTitle>
              <CardDescription>
                Here are some suggestions and relevant legal sections.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="prose prose-sm dark:prose-invert max-w-none h-[400px] overflow-auto rounded-md border p-2">
                {isLoading && !suggestions && (
                   <div className="flex items-center justify-center h-full text-muted-foreground">
                    <p>Generating AI suggestions...</p>
                  </div>
                )}
                {!isLoading && suggestions && <ReactMarkdown>{suggestions}</ReactMarkdown>}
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

      <div className="px-4 py-4 bg-background border-t">
        <div className="relative max-w-2xl mx-auto">
          <Textarea
            placeholder="e.g., My tenant has not paid rent for two months..."
            value={issueDescription}
            onChange={(e) => setIssueDescription(e.target.value)}
            rows={1}
            className="pr-16 min-h-[48px] resize-none"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleGenerate();
              }
            }}
          />
          <Button
            size="icon"
            className="absolute top-1/2 right-3 -translate-y-1/2"
            onClick={handleGenerate}
            disabled={isLoading}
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
    </div>
  );
}
