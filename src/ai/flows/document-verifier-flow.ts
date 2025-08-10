
'use server';
/**
 * @fileOverview A flow for checking if a startup idea is potentially patentable.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { searchPatents } from '../tools/patent-search-tool';

const DocumentVerifierInputSchema = z.object({
  ideaDescription: z.string().describe('A detailed description of the startup idea or document. This is used as context if a document is provided.'),
  documentDataUri: z.string().optional().describe("An uploaded document (e.g. PDF, DOCX, TXT) as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."),
});
export type DocumentVerifierInput = z.infer<typeof DocumentVerifierInputSchema>;

const PatentabilityAnalysisSchema = z.object({
    criteria: z.string().describe("The patentability criteria being assessed (e.g., Novelty, Non-Obviousness)."),
    score: z.number().min(0).max(100).describe("A score from 0 to 100 representing how well the idea meets the criteria."),
    explanation: z.string().describe("A brief explanation for the assigned score.")
});

const DocumentVerifierOutputSchema = z.object({
    isPatentable: z.boolean().describe('Whether the idea is likely patentable based on the analysis.'),
    confidence: z.enum(['Low', 'Medium', 'High', 'Very High']).describe('The confidence level of the patentability assessment.'),
    summary: z.string().describe('A summary of the reasoning behind the assessment.'),
    suggestions: z.array(z.string()).describe('A list of suggestions or alternative ideas if the original idea is not patentable.'),
    patentabilityAnalysis: z.array(PatentabilityAnalysisSchema).describe("A detailed breakdown of the patentability analysis with scores for different criteria."),
});
export type DocumentVerifierOutput = z.infer<typeof DocumentVerifierOutputSchema>;

export async function verifyDocument(input: DocumentVerifierInput): Promise<DocumentVerifierOutput> {
  return documentVerifierFlow(input);
}

const documentVerifierPrompt = ai.definePrompt({
    name: 'documentVerifierPrompt',
    input: { schema: DocumentVerifierInputSchema },
    output: { schema: DocumentVerifierOutputSchema },
    model: 'googleai/gemini-2.5-pro',
    tools: [searchPatents],
    prompt: `You are a document verification specialist AI. Your task is to analyze an idea or document description and assess its novelty and potential for being unique and patentable.

User's Context Description: "{{{ideaDescription}}}"

{{#if documentDataUri}}
Primary Document to Analyze:
{{media url=documentDataUri}}
{{/if}}

Instructions:
1.  **Analyze Input**: Prioritize the content of the uploaded document if it exists. Use the user's text description as additional context. If no document is uploaded, rely solely on the text description.
2.  **Search for Prior Art/Existing Concepts**: Use the 'searchPatents' tool to find existing patents or documents related to the user's input.
3.  **Analyze Novelty & Patentability**: Compare the user's input against the existing information to determine if it is novel and non-obvious.
4.  **Assess Uniqueness**: Based on your analysis, determine the likelihood that the idea is unique or patentable.
5.  **Provide a Structured Response in a user-friendly tone**:
    -   Set 'isPatentable' to true or false.
    -   Provide a 'confidence' level for your assessment.
    -   Write a clear 'summary' explaining your reasoning. Refer to any conflicting patents or documents you found.
    -   If the idea is not unique or has low potential, provide actionable 'suggestions' for how the user could modify it to improve its uniqueness. If it is patentable, provide suggestions for the next steps.
    -   Provide a 'patentabilityAnalysis' by scoring the idea on these three criteria: 'Novelty', 'Non-Obviousness', and 'Industrial Applicability'. The score for each should be between 0 and 100.
`,
});

const documentVerifierFlow = ai.defineFlow(
  {
    name: 'documentVerifierFlow',
    inputSchema: DocumentVerifierInputSchema,
    outputSchema: DocumentVerifierOutputSchema,
  },
  async (input) => {
    const { output } = await documentVerifierPrompt(input);
    return output!;
  }
);
