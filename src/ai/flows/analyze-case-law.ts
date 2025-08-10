
'use server';

/**
 * @fileOverview This file defines a Genkit flow for analyzing legal cases using tools.
 *
 * It includes:
 * - analyzeCaseLaw: An async function that takes a user query and returns relevant case law analysis.
 */

import { ai } from '@/ai/genkit';
import {
    AnalyzeCaseLawInput,
    AnalyzeCaseLawInputSchema,
    AnalyzeCaseLawOutput,
    AnalyzeCaseLawOutputSchema
} from "@/ai/schemas/case-law-schemas";
import { findRelevantCaseLaw, findRelevantIpcSections, findRelevantConstitutionArticles } from '@/ai/tools/legal-search-tools';


export async function analyzeCaseLaw(input: AnalyzeCaseLawInput): Promise<AnalyzeCaseLawOutput> {
    return analyzeCaseLawFlow(input);
}


const analyzeCaseLawPrompt = ai.definePrompt({
    name: 'analyzeCaseLawPrompt',
    input: { schema: AnalyzeCaseLawInputSchema },
    output: { schema: AnalyzeCaseLawOutputSchema },
    model: 'googleai/gemini-2.5-flash',
    tools: [findRelevantCaseLaw, findRelevantIpcSections, findRelevantConstitutionArticles],
    prompt: `You are a legal research assistant. Your task is to analyze the user's query and find relevant cases, Indian Penal Code (IPC) sections, and articles of the Constitution of India.

User Query: {{{query}}}

Instructions:
1.  Use the provided tools to search for relevant case law, IPC sections, and constitutional articles based on the user's query. You can use multiple tools if necessary to build a comprehensive picture.
2.  For each relevant case you find, you MUST provide a detailed 'analysis' in the 'analysis' field explaining *why* it is relevant to the user's query. This analysis should also mention any related IPC sections or Constitutional articles you found using the tools.
3.  Synthesize the information from all tools to populate all the fields in the output schema, including court, jurisdiction, parties, outcome, and tags.
4.  Return the results as a JSON object matching the defined output schema. The result must be a list of case objects inside the 'relevantCases' field.
5.  If you find no relevant cases, you MUST return an empty list inside the 'relevantCases' field (i.e., { "relevantCases": [] }). Do not make up cases.
6.  Be thorough in your use of the tools to gather all potentially relevant information before formulating your final answer.`,
});


const analyzeCaseLawFlow = ai.defineFlow(
    {
        name: 'analyzeCaseLawFlow',
        inputSchema: AnalyzeCaseLawInputSchema,
        outputSchema: AnalyzeCaseLawOutputSchema,
    },
    async (input) => {
        const { output } = await analyzeCaseLawPrompt(input);
        return output!;
    }
);
