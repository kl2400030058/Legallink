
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
    prompt: `You are a legal research assistant. Your task is to analyze the user's query and find relevant cases from the provided JSON data. You must also cross-reference the query with the Indian Penal Code (IPC) and the Constitution of India to provide a comprehensive analysis.

User Query: {{{query}}}

You have access to the following data sources:
1. Case Law Data: ${JSON.stringify(caseLawData)}
2. Indian Penal Code (IPC) Data: ${JSON.stringify(ipcData)}
3. Constitution of India Data: ${JSON.stringify(constitutionData)}

Instructions:
1.  Carefully examine the user's query.
2.  Search through the "Case Law Data" to find cases that are relevant to the query.
3.  For each relevant case you find, you MUST provide a detailed 'analysis' in the 'analysis' field explaining *why* it is relevant to the user's query. This analysis should also mention any related IPC sections or Constitutional articles you found from the other data sources.
4.  Return the results as a JSON object matching the defined output schema. The result must be a list of case objects inside the 'relevantCases' field.
5.  If you find no relevant cases, you MUST return an empty list inside the 'relevantCases' field (i.e., { "relevantCases": [] }). Do not make up cases.`,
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
