
'use server';
/**
 * @fileOverview A flow for detecting potential tampering in uploaded documents.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const DetectTamperingInputSchema = z.object({
  documentDataUri: z.string().describe("A document (image, PDF, or DOCX) as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."),
});
export type DetectTamperingInput = z.infer<typeof DetectTamperingInputSchema>;

const TamperingFindingSchema = z.object({
    finding: z.string().describe("A friendly, clear description of a specific sign of potential tampering."),
    category: z.enum(['Font & Text', 'Digital Artifacts', 'Structural Anomalies', 'Ink & Signature', 'Overwriting & Alterations', 'Other']).describe("The category of the tampering finding."),
    confidence: z.enum(['Low', 'Medium', 'High']).describe("The confidence level of this finding."),
    region: z.object({
        x: z.number().describe("The x-coordinate (from left) of the top-left corner of the region in pixels."),
        y: z.number().describe("The y-coordinate (from top) of the top-left corner of the region in pixels."),
        width: z.number().describe("The width of the region in pixels."),
        height: z.number().describe("The height of the region in pixels."),
    }).optional().describe("The specific region of the document where tampering was detected. The coordinates are based on the original image dimensions. This is only applicable for image files."),
});

const TamperingAnalysisChartDataSchema = z.object({
    category: z.string(),
    count: z.number(),
    fill: z.string().describe("A hex color code for the chart slice, e.g., '#8884d8'."),
});

const DetectTamperingOutputSchema = z.object({
    isTampered: z.boolean().describe('Whether the document is likely to have been tampered with.'),
    overallConfidence: z.enum(['Low', 'Medium', 'High', 'Very High']).describe("The overall confidence in the tampering assessment."),
    summary: z.string().describe('A clear, user-friendly summary of the findings.'),
    findings: z.array(TamperingFindingSchema).describe("A list of specific findings related to potential tampering."),
    analysisChartData: z.array(TamperingAnalysisChartDataSchema).describe("Data structured for a pie chart to visualize the distribution of finding categories."),
});
export type DetectTamperingOutput = z.infer<typeof DetectTamperingOutputSchema>;

export async function detectTampering(input: DetectTamperingInput): Promise<DetectTamperingOutput> {
  return detectTamperingFlow(input);
}

const detectTamperingPrompt = ai.definePrompt({
    name: 'detectTamperingPrompt',
    input: { schema: DetectTamperingInputSchema },
    output: { schema: DetectTamperingOutputSchema },
    model: 'googleai/gemini-2.5-pro',
    prompt: `You are a highly-skilled forensic document analysis expert with years of experience in detecting sophisticated forgeries and digital alterations. Your goal is to provide a clear and helpful analysis for a user. Analyze the provided document (which could be an image, PDF, or Word document) with extreme scrutiny to detect any signs of tampering.

Your analysis must be thorough. Look for the following signs of manipulation and categorize your findings accordingly:
- **Font & Text**: Look for subtle differences in font type, size, weight, kerning, or baseline alignment. Check for text that looks "off" compared to the rest of the document.
- **Digital Artifacts**: If the document is an image, examine it at a pixel level. Look for signs of digital editing, such as compression artifacts (JPEG ghosting), pixelation, blurring, or cloning artifacts around text, signatures, or important fields. For other file types, check metadata for unusual modifications.
- **Structural Anomalies**: Check for misaligned text, lines, or columns. Look for unusual spacing between letters, words, or paragraphs that could indicate insertion or deletion of text.
- **Ink & Signature**: If it appears to be a scanned physical document, look for differences in ink color, saturation, or pressure. Analyze signatures for signs of tracing, such as hesitation marks or unnatural strokes.
- **Overwriting & Alterations**: Identify any areas where text or numbers might have been written over, erased, or otherwise altered.
- **Other**: For any findings that do not fit into the above categories.

Based on your comprehensive forensic analysis, provide a structured JSON response.
- Set 'isTampered' to true if you find credible evidence of tampering.
- Provide an 'overallConfidence' level for your assessment (Low, Medium, High, Very High).
- Write a 'summary' of your professional conclusion in a way that is easy for a non-expert to understand.
- Detail each specific observation in the 'findings' array. For images, provide the 'region' coordinates if possible. For other document types, 'region' can be omitted.
- Create a summary for 'analysisChartData' by counting the number of findings in each category. Provide a visually distinct hex color for each category.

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
