
'use server';
/**
 * @fileOverview A flow for detecting potential tampering in uploaded documents.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const DetectTamperingInputSchema = z.object({
  documentDataUri: z.string().describe("A document (image or PDF) as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."),
});
export type DetectTamperingInput = z.infer<typeof DetectTamperingInputSchema>;

const TamperingFindingSchema = z.object({
    finding: z.string().describe("A description of a specific sign of potential tampering."),
    confidence: z.enum(['Low', 'Medium', 'High']).describe("The confidence level of this finding."),
    region: z.object({
        x: z.number().describe("The x-coordinate of the top-left corner of the region."),
        y: z.number().describe("The y-coordinate of the top-left corner of the region."),
        width: z.number().describe("The width of the region."),
        height: z.number().describe("The height of the region."),
    }).optional().describe("The specific region of the document where the tampering was detected."),
});

const DetectTamperingOutputSchema = z.object({
    isTampered: z.boolean().describe('Whether the document is likely to have been tampered with.'),
    overallConfidence: z.enum(['Low', 'Medium', 'High', 'Very High']).describe("The overall confidence in the tampering assessment."),
    summary: z.string().describe('A summary of the findings.'),
    findings: z.array(TamperingFindingSchema).describe("A list of specific findings related to potential tampering."),
});
export type DetectTamperingOutput = z.infer<typeof DetectTamperingOutputSchema>;

export async function detectTampering(input: DetectTamperingInput): Promise<DetectTamperingOutput> {
  return detectTamperingFlow(input);
}

const detectTamperingPrompt = ai.definePrompt({
    name: 'detectTamperingPrompt',
    input: { schema: DetectTamperingInputSchema },
    output: { schema: DetectTamperingOutputSchema },
    prompt: `You are a forensic document analysis expert. Analyze the provided document image to detect any signs of tampering.

Look for the following:
- Inconsistent fonts or font sizes.
- Misaligned text or lines.
- Unusual spacing between letters or words.
- Signs of digital editing, such as pixelation, blurring, or cloning artifacts around text or signatures.
- Changes in document metadata if available.
- Overwriting or alterations.
- Differences in ink color or pressure.

Based on your analysis, provide a structured response in JSON format.
- Set 'isTampered' to true if you find credible evidence of tampering.
- Provide an 'overallConfidence' level for your assessment.
- Write a 'summary' of your conclusions.
- Detail each specific observation in the 'findings' array, including a description, confidence level, and the region if possible.

Document to analyze:
{{media url=documentDataUri}}
`,
});

const detectTamperingFlow = ai.defineFlow(
  {
    name: 'detectTamperingFlow',
    inputSchema: DetectTamperingInputSchema,
    outputSchema: DetectTamperingOutputSchema,
  },
  async (input) => {
    const { output } = await detectTamperingPrompt(input);
    return output!;
  }
);
