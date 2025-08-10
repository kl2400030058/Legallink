
'use server';
/**
 * @fileOverview A flow for checking if a startup idea is potentially patentable.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { searchPatents } from '../tools/patent-search-tool';

const PatentCheckInputSchema = z.object({
  ideaDescription: z.string().describe('A detailed description of the startup idea.'),
});
export type PatentCheckInput = z.infer<typeof PatentCheckInputSchema>;

const PatentCheckOutputSchema = z.object({
    isPatentable: z.boolean().describe('Whether the idea is likely patentable based on the analysis.'),
    confidence: z.enum(['Low', 'Medium', 'High', 'Very High']).describe('The confidence level of the patentability assessment.'),
    summary: z.string().describe('A summary of the reasoning behind the assessment.'),
    suggestions: z.array(z.string()).describe('A list of suggestions or alternative ideas if the original idea is not patentable.'),
});
export type PatentCheckOutput = z.infer<typeof PatentCheckOutputSchema>;

export async function checkPatent(input: PatentCheckInput): Promise<PatentCheckOutput> {
  return patentCheckFlow(input);
}

const patentCheckPrompt = ai.definePrompt({
    name: 'patentCheckPrompt',
    input: { schema: PatentCheckInputSchema },
    output: { schema: PatentCheckOutputSchema },
    model: 'googleai/gemini-2.5-pro',
    tools: [searchPatents],
    prompt: `You are a patent attorney AI. Your task is to analyze a startup idea and determine its potential patentability.

User's Idea: "{{{ideaDescription}}}"

Instructions:
1.  **Search for Prior Art**: Use the 'searchPatents' tool to find existing patents related to the user's idea.
2.  **Analyze Novelty**: Compare the user's idea against the existing patents to determine if it is novel and non-obvious.
3.  **Assess Patentability**: Based on your analysis, determine the likelihood that the idea could be successfully patented.
4.  **Provide a Structured Response**:
    -   Set 'isPatentable' to true or false.
    -   Provide a 'confidence' level for your assessment.
    -   Write a clear 'summary' explaining your reasoning. Refer to any conflicting patents you found.
    -   If the idea is not patentable or has low potential, provide actionable 'suggestions' for how the user could modify their idea to improve its patentability. If it is patentable, provide suggestions for the next steps.
`,
});

const patentCheckFlow = ai.defineFlow(
  {
    name: 'patentCheckFlow',
    inputSchema: PatentCheckInputSchema,
    outputSchema: PatentCheckOutputSchema,
  },
  async (input) => {
    const { output } = await patentCheckPrompt(input);
    return output!;
  }
);
