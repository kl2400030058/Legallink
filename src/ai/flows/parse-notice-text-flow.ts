
'use server';
/**
 * @fileOverview This file defines a Genkit flow for parsing raw text and extracting structured data for a legal notice form.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { ParseNoticeInputSchema, ParseNoticeOutputSchema, ParseNoticeInput, ParseNoticeOutput } from '../schemas/legal-notice-schemas';

export async function parseNoticeText(input: ParseNoticeInput): Promise<ParseNoticeOutput> {
  return parseNoticeTextFlow(input);
}

const parseNoticeTextPrompt = ai.definePrompt({
    name: 'parseNoticeTextPrompt',
    input: { schema: ParseNoticeInputSchema },
    output: { schema: ParseNoticeOutputSchema },
    prompt: `You are an AI assistant that extracts structured information from raw text.
    Analyze the following text and extract the relevant details to fill out a legal notice form.

    - Identify the name of the person or entity the notice is being sent to (recipientName).
    - Find any mention of a specific date for the notice (effectiveDate), and return it in YYYY-MM-DD format.
    - Summarize the core issue (subjectMatter).
    - Extract the reason or legal justification for the notice (legalBasis).
    - Determine what actions the recipient is required to take (requiredActions).
    - Find the deadline for the recipient to respond (responseDeadline).
    - Identify the consequences if the recipient fails to respond (consequencesOfNonResponse).
    - Determine the legal location or court system that applies (jurisdiction).
    - Find any specified notice period (e.g., "30 days") (noticePeriod).

    If a piece of information is not present in the text, leave the corresponding field empty.

    Raw Text:
    """
    {{{text}}}
    """
    `,
});

const parseNoticeTextFlow = ai.defineFlow(
  {
    name: 'parseNoticeTextFlow',
    inputSchema: ParseNoticeInputSchema,
    outputSchema: ParseNoticeOutputSchema,
  },
  async (input) => {
    const { output } = await parseNoticeTextPrompt(input);
    return output!;
  }
);
