
'use server';

/**
 * @fileOverview This file defines a Genkit flow for analyzing legal cases.
 *
 * It includes:
 * - analyzeCaseLaw: An async function that takes a user query and returns relevant case law analysis.
 * - AnalyzeCaseLawInput: The input type for the analyzeCaseLaw function.
 * - AnalyzeCaseLawOutput: The output type for the analyzeCaseLaw function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import caseLawData from '@/../case_law.json';

export const AnalyzeCaseLawInputSchema = z.object({
  query: z.string().describe('The user\'s query about case law.'),
});
export type AnalyzeCaseLawInput = z.infer<typeof AnalyzeCaseLawInputSchema>;

const CaseSchema = z.object({
    case_id: z.string(),
    case_name: z.string(),
    citation: z.string(),
    year: z.number(),
    summary: z.string(),
    verdict: z.string(),
    relevant_sections: z.array(z.string()),
    analysis: z.string().describe("A brief analysis of why this case is relevant to the user's query."),
});

export const AnalyzeCaseLawOutputSchema = z.object({
  relevantCases: z.array(CaseSchema).describe('A list of relevant cases found based on the query.'),
});
export type AnalyzeCaseLawOutput = z.infer<typeof AnalyzeCaseLawOutputSchema>;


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
