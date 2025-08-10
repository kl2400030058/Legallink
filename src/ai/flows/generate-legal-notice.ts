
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
import {z} from 'zod';
import ipcData from '@/../ipc.json';
import constitutionData from '@/../constitution.json';
import caseLawData from '@/../case_law.json';
import { GenerateLegalNoticeInputSchema } from '../schemas/legal-notice-schemas';
import type { GenerateLegalNoticeInput } from '../schemas/legal-notice-schemas';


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
  prompt: `You are a legal assistant. Based on the user's provided details, do the following:
1. Generate a formal legal notice in markdown format. The notice should be professionally structured, incorporating all the provided fields into a coherent and formal document. Use the style and tone appropriate for the selected template: {{{templateId}}}.
2. Provide a 'Suggestion Section' in markdown format. This section should analyze the user's situation based on the provided data, suggest a possible course of action, and mention relevant sections of the Indian Penal Code (IPC), articles from the Constitution of India, and any relevant case laws. This will help the user in discussions with their lawyer.

When you use the effectiveDate, please format it as a readable date (e.g., "August 8, 2025").

If the user provides supporting documents, analyze them to get more context about the case. If a proof photo is provided, explicitly mention in the notice that there is geotagged photographic evidence.

Here is the data you can use for your analysis:
Indian Penal Code: ${JSON.stringify(ipcData)}
Constitution of India: ${JSON.stringify(constitutionData)}
Case Law: ${JSON.stringify(caseLawData)}

Here are the details for the legal notice:
- Notice Template: {{{templateId}}}
- Purpose of Notice: {{{purposeOfNotice}}}
- Recipient Name: {{{recipientName}}}
- Effective Date: {{{effectiveDate}}}
- Subject Matter: {{{subjectMatter}}}
- Legal Basis: {{{legalBasis}}}
- Required Actions: {{{requiredActions}}}
- Response Deadline: {{{responseDeadline}}}
- Consequences of Non-Response: {{{consequencesOfNonResponse}}}
- Reference Case/Matter Number: {{{caseNumber}}}
- Specific Statutes: {{{specificStatutes}}}
- Jurisdictional Requirements: {{{jurisdiction}}}
- Notice Period: {{{noticePeriod}}}
- Delivery Requirements: {{{deliveryRequirements}}}
- Special Instructions: {{{specialInstructions}}}
- Additional Provisions: {{{additionalProvisions}}}

{{#if fileUrls}}
Supporting Documents:
{{#each fileUrls}}
- {{{this}}}
{{/each}}
{{/if}}

{{#if proofPhotoUrl}}
Proof Photo Evidence: Available at {{{proofPhotoUrl}}}
Photo Geolocation: {{{proofPhotoGeo}}}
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
