'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating legal notices based on user input.
 *
 * It includes:
 * - generateLegalNotice: An async function that takes user input and returns a generated legal notice.
 * - GenerateLegalNoticeInput: The input type for the generateLegalNotice function.
 * - GenerateLegalNoticeOutput: The output type for the generateLegalNotice function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateLegalNoticeInputSchema = z.object({
  issueDescription: z
    .string()
    .describe('A description of the legal issue in plain language.'),
});
export type GenerateLegalNoticeInput = z.infer<typeof GenerateLegalNoticeInputSchema>;

const GenerateLegalNoticeOutputSchema = z.object({
  legalNotice: z
    .string()
    .describe('The generated legal notice in markdown format.'),
});
export type GenerateLegalNoticeOutput = z.infer<typeof GenerateLegalNoticeOutputSchema>;

export async function generateLegalNotice(input: GenerateLegalNoticeInput): Promise<GenerateLegalNoticeOutput> {
  return generateLegalNoticeFlow(input);
}

const generateLegalNoticePrompt = ai.definePrompt({
  name: 'generateLegalNoticePrompt',
  input: {schema: GenerateLegalNoticeInputSchema},
  output: {schema: GenerateLegalNoticeOutputSchema},
  prompt: `You are a legal assistant. Generate a legal notice in markdown format based on the user's description of their legal issue.

Issue Description: {{{issueDescription}}}`,
});

const generateLegalNoticeFlow = ai.defineFlow(
  {
    name: 'generateLegalNoticeFlow',
    inputSchema: GenerateLegalNoticeInputSchema,
    outputSchema: GenerateLegalNoticeOutputSchema,
  },
  async input => {
    const {output} = await generateLegalNoticePrompt(input);
    return output!;
  }
);
