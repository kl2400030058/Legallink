
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Image from "next/image";

export default function TrademarksPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Trademarks and Attributions</CardTitle>
          <CardDescription>Information regarding trademarks and third-party services used in Legal-Link AI.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="prose dark:prose-invert max-w-none">
            <h2>Our Trademarks</h2>
            <p>The "Legal-Link AI" name, the Gavel logo, and the slogan "Your Bridge to Justice" are trademarks of Legal-Link AI Inc. and may not be used without our prior written permission.</p>

            <h2>Third-Party Services</h2>
            <p>Legal-Link AI is built using several powerful technologies and services. We gratefully acknowledge the contributions of the following projects:</p>
            <ul>
              <li><strong>Next.js & React:</strong> For building our fast and modern user interface.</li>
              <li><strong>Google's Genkit & Gemini Models:</strong> Powering our generative AI features.</li>
              <li><strong>Firebase:</strong> For reliable backend services, including authentication and database.</li>
              <li><strong>ShadCN UI & Tailwind CSS:</strong> For our professional and responsive design system.</li>
              <li><strong>Lucide React:</strong> For the beautiful icons used throughout the application.</li>
            </ul>

            <h2>Disclaimer</h2>
            <p>All third-party trademarks, logos, and brand names are the property of their respective owners. All company, product and service names used in this website are for identification purposes only. Use of these names, trademarks and brands does not imply endorsement.</p>
          </div>

           <div className="relative w-full h-48 rounded-lg overflow-hidden mt-6">
                <Image
                    src="https://placehold.co/800x300.png"
                    alt="Collage of tech logos"
                    fill
                    className="object-cover"
                    data-ai-hint="brand logos"
                />
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
