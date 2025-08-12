
'use server';

/**
 * @fileOverview This file defines a Genkit flow for enhancing user-provided text with AI.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { googleAI } from '@genkit-ai/googleai';

const EnhanceTextInputSchema = z.object({
  text: z.string().describe('The user-provided text to enhance.'),
});
export type EnhanceTextInput = z.infer<typeof EnhanceTextInputSchema>;

const EnhanceTextOutputSchema = z.object({
  enhancedText: z.string().describe('The AI-enhanced version of the text.'),
});
export type EnhanceTextOutput = z.infer<typeof EnhanceTextOutputSchema>;


export async function enhanceText(input: EnhanceTextInput): Promise<EnhanceTextOutput> {
  return enhanceTextFlow(input);
}


const enhanceTextPrompt = ai.definePrompt({
    name: 'enhanceTextPrompt',
    input: { schema: EnhanceTextInputSchema },
    output: { schema: EnhanceTextOutputSchema },
    model: googleAI.model('gemini-2.5-flash'),
    prompt: `You are a legal assistant. Your task is to enhance the user-provided text to make it more professional, clear, and legally sound.

    User's text: "{{{text}}}"

    Rewrite and improve the user's text. Ensure the tone is formal and appropriate for a legal document. Correct any grammatical errors and improve the overall clarity and impact.

    Return the result as a JSON object with the enhanced text in the 'enhancedText' field.`,
});


const enhanceTextFlow = ai.defineFlow(
  {
    name: 'enhanceTextFlow',
    inputSchema: EnhanceTextInputSchema,
    outputSchema: EnhanceTextOutputSchema,
  },
  async (input) => {
    const { output } = await enhanceTextPrompt(input);
    return output!;
  }
);
