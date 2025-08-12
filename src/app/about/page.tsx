
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Image from "next/image";
import { CheckCircle } from "lucide-react";

const features = [
    "AI-Powered Legal Notice Generation",
    "Intelligent Case Law Database",
    "Article & Section Researcher",
    "Multilingual Support",
    "Dual-Role Interface for Users and Lawyers",
    "PDF Export"
];

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-4xl font-headline">About Legal-Link AI</CardTitle>
          <CardDescription className="text-lg">Your Bridge to Justice, Simplified</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
            <div className="space-y-4">
                <h2 className="text-2xl font-semibold">Our Mission</h2>
                <p className="text-muted-foreground">
                    Legal-Link AI is an intelligent, user-friendly platform designed to demystify legal processes for everyone. Leveraging the power of generative AI, this application provides tools for both everyday users and legal professionals to generate documents, research case law, and understand complex legal texts with ease.
                </p>
                 <div className="relative w-full h-64 rounded-lg overflow-hidden">
                    <Image
                        src="https://placehold.co/800x400.png"
                        alt="Team working on legal tech"
                        fill
                        className="object-cover"
                        data-ai-hint="legal tech"
                    />
                </div>
            </div>

            <div className="space-y-4">
                <h2 className="text-2xl font-semibold">Core Features</h2>
                 <ul className="space-y-2">
                    {features.map((feature, index) => (
                        <li key={index} className="flex items-center gap-2">
                            <CheckCircle className="h-5 w-5 text-green-500" />
                            <span className="text-muted-foreground">{feature}</span>
                        </li>
                    ))}
                </ul>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
