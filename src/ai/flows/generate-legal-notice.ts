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
import ipcData from '@/../ipc.json';
import constitutionData from '@/../constitution.json';
import caseLawData from '@/../case_law.json';

const GenerateLegalNoticeInputSchema = z.object({
  issueDescription: z
    .string()
    .describe('A description of the legal issue in plain language.'),
  fileUrls: z.array(z.string()).optional().describe('An optional list of URLs to supporting documents.'),
});
export type GenerateLegalNoticeInput = z.infer<typeof GenerateLegalNoticeInputSchema>;

const GenerateLegalNoticeOutputSchema = z.object({
  legalNotice: z
    .string()
    .describe('The generated legal notice in markdown format.'),
  suggestions: z
    .string()
    .describe(
      'Suggestions for the user, including relevant IPC sections, constitutional articles, and case law, in markdown format.'
    ),
});
export type GenerateLegalNoticeOutput = z.infer<typeof GenerateLegalNoticeOutputSchema>;

export async function generateLegalNotice(input: GenerateLegalNoticeInput): Promise<GenerateLegalNoticeOutput> {
  return generateLegalNoticeFlow(input);
}

const generateLegalNoticePrompt = ai.definePrompt({
  name: 'generateLegalNoticePrompt',
  input: {schema: GenerateLegalNoticeInputSchema},
  output: {schema: GenerateLegalNoticeOutputSchema},
  prompt: `You are a legal assistant. Based on the user's description of their legal issue, do the following:
1. Generate a formal legal notice in markdown format.
2. Provide a 'Suggestion Section' in markdown format. This section should analyze the case, suggest a possible solution, and mention relevant sections of the Indian Penal Code (IPC), articles from the Constitution of India, and relevant case laws. This will help the user in discussions with their lawyer.

If the user provides supporting documents, analyze them to get more context about the case.

Here is the data you can use for your analysis:
Indian Penal Code: ${JSON.stringify(ipcData)}
Constitution of India: ${JSON.stringify(constitutionData)}
Case Law: ${JSON.stringify(caseLawData)}


Issue Description: {{{issueDescription}}}

{{#if fileUrls}}
Supporting Documents:
{{#each fileUrls}}
- {{{this}}}
{{/each}}
{{/if}}
`,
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
