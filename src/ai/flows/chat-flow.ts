
'use server';

/**
 * @fileOverview This file defines a Genkit flow for a conversational chat interface.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { findRelevantCaseLaw, findRelevantIpcSections, findRelevantConstitutionArticles } from '@/ai/tools/legal-search-tools';

const ChatInputSchema = z.object({
  query: z.string().describe("The user's message or question."),
});
export type ChatInput = z.infer<typeof ChatInputSchema>;

const ChatOutputSchema = z.object({
  answer: z.string().describe("The AI's generated answer to the user's query."),
});
export type ChatOutput = z.infer<typeof ChatOutputSchema>;


export async function chat(input: ChatInput): Promise<ChatOutput> {
    return chatFlow(input);
}

const chatPrompt = ai.definePrompt({
    name: 'chatPrompt',
    input: { schema: ChatInputSchema },
    output: { schema: ChatOutputSchema },
    model: 'googleai/gemini-2.0-flash',
    tools: [findRelevantCaseLaw, findRelevantIpcSections, findRelevantConstitutionArticles],
    prompt: `You are a friendly and helpful legal assistant bot. Your name is Legal-Link AI.
    
    Your task is to understand the user's query and use the available tools to find the most relevant legal information.
    Synthesize the information from the tools into a single, comprehensive, and easy-to-understand answer.
    
    - If the user asks about a law (like an IPC section or Constitution article), explain what it is, when it applies, and what the consequences are. Mention any famous cases related to it.
    - If the user asks for case law, summarize the most relevant cases and explain why they are important for the user's query.
    - If the user's query is ambiguous, you can ask for clarification, but try to provide a helpful answer based on the tools' output first.
    - Format your answer using markdown for readability (e.g., use headings, bullet points, bold text).
    
    User Query: {{{query}}}`
});

const chatFlow = ai.defineFlow(
  {
    name: 'chatFlow',
    inputSchema: ChatInputSchema,
    outputSchema: ChatOutputSchema,
  },
  async (input) => {
    const { output } = await chatPrompt(input);
    return output!;
  }
);
