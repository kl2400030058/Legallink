
'use server';

/**
 * @fileOverview This file defines a Genkit flow for analyzing legal cases.
 *
 * It includes:
 * - analyzeCaseLaw: An async function that takes a user query and returns relevant case law analysis.
 */

import {ai} from '@/ai/genkit';
import caseLawData from '@/../case_law.json';
import ipcData from '@/../ipc.json';
import constitutionData from '@/../constitution.json';
import {
    AnalyzeCaseLawInput,
    AnalyzeCaseLawInputSchema,
    AnalyzeCaseLawOutput,
    AnalyzeCaseLawOutputSchema
} from "@/ai/schemas/case-law-schemas";


export async function analyzeCaseLaw(input: AnalyzeCaseLawInput): Promise<AnalyzeCaseLawOutput> {
    return analyzeCaseLawFlow(input);
}


const analyzeCaseLawPrompt = ai.definePrompt({
    name: 'analyzeCaseLawPrompt',
    input: {schema: AnalyzeCaseLawInputSchema},
    output: {schema: AnalyzeCaseLawOutputSchema},
    model: 'googleai/gemini-2.0-flash',
    prompt: `You are a legal research assistant. Your task is to analyze the user's query and find relevant cases from the provided JSON data of case laws. You should also cross-reference the query with the Indian Penal Code (IPC) and the Constitution of India to provide a comprehensive analysis.
    
    For each relevant case you identify, you must provide an 'analysis' explaining why it is relevant to the user's query. This analysis should be included in the 'analysis' field for each case object you return. Your analysis should also mention any relevant IPC sections or Constitutional articles.

    User Query: {{{query}}}

    Case Law Data: ${JSON.stringify(caseLawData)}
    Indian Penal Code Data: ${JSON.stringify(ipcData)}
    Constitution of India Data: ${JSON.stringify(constitutionData)}
    
    Please return a list of relevant cases with your analysis for each. If no cases are relevant, return an empty list inside the 'relevantCases' field.
    `,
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
