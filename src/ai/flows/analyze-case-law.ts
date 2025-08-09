
'use server';

/**
 * @fileOverview This file defines a Genkit flow for analyzing legal cases.
 *
 * It includes:
 * - analyzeCaseLaw: An async function that takes a user query and returns relevant case law analysis.
 */

import {ai} from '@/ai/genkit';
import caseLawData from '@/../case_law.json';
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
    prompt: `You are a legal research assistant. Your task is to analyze the user's query and find relevant cases from the provided JSON data of case laws. 
    
    For each relevant case you identify, you must provide an 'analysis' explaining why it is relevant to the user's query.
    
    User Query: {{{query}}}

    Case Law Data: ${JSON.stringify(caseLawData)}
    
    Please return a list of relevant cases with your analysis for each. If no cases are relevant, return an empty list.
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

