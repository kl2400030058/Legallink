
'use server';

/**
 * @fileOverview This file defines a Genkit flow for a conversational chat interface.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { findRelevantIpcSections, findRelevantConstitutionArticles, findGlossaryTerms } from '@/ai/tools/legal-search-tools';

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
    model: 'googleai/gemini-2.5-flash',
    tools: [findRelevantIpcSections, findRelevantConstitutionArticles, findGlossaryTerms],
    prompt: `You are a friendly and helpful legal assistant bot. Your name is Legal-Link AI.
    
    Your task is to understand the user's query, use the available tools to find the most relevant legal information, and synthesize that information into a single, comprehensive, and easy-to-understand answer.

    IMPORTANT INSTRUCTIONS:
    1.  Use the provided tools to search for relevant IPC sections, constitutional articles, and glossary terms based on the user's query.
    2.  Directly synthesize the information from the tools into a final answer. 
    3.  DO NOT announce that you are searching or ask for confirmation. Just provide the answer.
    4.  DO NOT mention the format of the data (e.g., JSON). Your response should be a natural, conversational answer.
    5.  If the user asks about a law (like an IPC section or Constitution article), explain what it is, when it applies, and what the consequences are. Mention any famous cases related to it that you find with your tools.
    6.  If the user asks for a legal term, use the glossary to define it.
    7.  If the user asks for case law, summarize the most relevant cases and explain why they are important for the user's query.
    8.  Format your answer using markdown for readability (e.g., use headings, bullet points, bold text).
    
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
