"use client";

import { useState } from "react";
import { generateLegalNotice } from "@/ai/flows/generate-legal-notice";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Gavel, FileText, Languages, Download, Edit, Lightbulb } from "lucide-react";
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
      toast({
        title: "Success",
        description: "Your legal notice has been generated.",
      });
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
    <div className="container mx-auto py-12 px-4 md:px-6">
      <header className="flex flex-col items-center text-center mb-12">
        <Gavel className="h-16 w-16 mb-4 text-primary" />
        <h1 className="text-4xl font-bold tracking-tight font-headline">
          LegalLink AI
        </h1>
        <p className="mt-2 text-lg text-muted-foreground max-w-2xl">
          Empowering you with accessible legal assistance. Describe your issue to
          generate a legal notice, ready for review and use.
        </p>
      </header>

      <div className="grid gap-8 md:grid-cols-2 items-start">
        <div className="space-y-8">
          <Card className="shadow-lg rounded-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-headline">
                <FileText className="h-6 w-6 text-primary" />
                <span>1. Describe Your Issue</span>
              </CardTitle>
              <CardDescription>
                Provide a detailed description of your legal situation. The more
                details you include, the more accurate your legal notice will be.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid w-full gap-2">
                <Label htmlFor="issue-description" className="sr-only">
                  Describe your legal issue
                </Label>
                <Textarea
                  id="issue-description"
                  placeholder="e.g., My tenant, John Doe, living at 123 Main St, has not paid rent for the last two months (May and June 2024). The monthly rent is $1000..."
                  rows={12}
                  value={issueDescription}
                  onChange={(e) => setIssueDescription(e.target.value)}
                  className="bg-background border-border"
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button
                onClick={handleGenerate}
                disabled={isLoading}
                className="w-full"
              >
                {isLoading ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-3 h-5 w-5"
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
                    Generating...
                  </>
                ) : (
                  "Generate Notice & Suggestions"
                )}
              </Button>
            </CardFooter>
          </Card>
        </div>

        <div className="space-y-8">
          <Card className="shadow-lg rounded-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-headline">
                <Edit className="h-6 w-6 text-primary" />
                <span>2. Preview & Edit Notice</span>
              </CardTitle>
              <CardDescription>
                Review the generated notice. You can edit the text directly
                before exporting.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                readOnly={!legalNotice}
                value={
                  legalNotice ||
                  "Your generated legal notice will appear here..."
                }
                onChange={(e) => setLegalNotice(e.target.value)}
                className="bg-background border-border min-h-[250px] font-code text-sm"
                rows={15}
              />
            </CardContent>
          </Card>

          <Card className="shadow-lg rounded-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-headline">
                <Lightbulb className="h-6 w-6 text-primary" />
                <span>AI Suggestions</span>
              </CardTitle>
              <CardDescription>
                Here are some suggestions and relevant legal sections based on your description. Discuss these points with your lawyer.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {suggestions ? (
                <div className="prose prose-sm dark:prose-invert max-w-none">
                  <ReactMarkdown>{suggestions}</ReactMarkdown>
                </div>
              ) : (
                <div className="text-muted-foreground text-sm">
                  Your AI suggestions will appear here...
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-lg rounded-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-headline">
                <Download className="h-6 w-6 text-primary" />
                <span>3. Finalize & Export</span>
              </CardTitle>
              <CardDescription>
                Once you are satisfied, you can export the document or translate it.
              </CardDescription>
            </CardHeader>
            <CardFooter className="flex flex-col sm:flex-row gap-2">
              <Button variant="outline" disabled={!legalNotice} className="w-full sm:w-auto">
                <Download className="mr-2 h-4 w-4" />
                Export as PDF
              </Button>
              <Button variant="outline" disabled={!legalNotice} className="w-full sm:w-auto">
                <Languages className="mr-2 h-4 w-4" />
                Translate
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}