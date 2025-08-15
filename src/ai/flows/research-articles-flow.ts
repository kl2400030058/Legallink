
'use server';

/**
 * @fileOverview This file defines a Genkit flow for researching legal articles and sections.
 */

import { ai } from '@/ai/genkit';
import {
    ResearchArticlesInput,
    ResearchArticlesInputSchema,
    ResearchArticlesOutput,
    ResearchArticlesOutputSchema
} from "@/ai/schemas/article-research-schemas";
import { findRelevantIpcSections, findRelevantConstitutionArticles } from '@/ai/tools/legal-search-tools';
import { googleAI } from '@genkit-ai/googleai';


export async function researchArticles(input: ResearchArticlesInput): Promise<ResearchArticlesOutput> {
    return researchArticlesFlow(input);
}


const researchArticlesPrompt = ai.definePrompt({
    name: 'researchArticlesPrompt',
    input: { schema: ResearchArticlesInputSchema },
    output: { schema: ResearchArticlesOutputSchema },
    model: googleAI.model('gemini-2.5-flash'),
    tools: [findRelevantIpcSections, findRelevantConstitutionArticles],
    prompt: `You are a legal research expert. Your task is to provide a detailed analysis of the legal articles or sections related to the user's query.

User Query: {{{query}}}

Instructions:
1.  Use the available tools ('findRelevantIpcSections' and 'findRelevantConstitutionArticles') to search for relevant laws based on the user's query. Search in both IPC and the Constitution.
2.  Based on the retrieved information, generate a comprehensive analysis for the user. For each found item, you MUST provide:
    a. A 'summary' of the law.
    b. An 'applicability' explanation, detailing how and when the law is used.
    c. A 'consequences' description, outlining the punishments, fines, or legal outcomes.
3.  If there are related landmark cases, mention them.
4.  Return the results as a JSON object matching the defined output schema. If no relevant laws are found, return an empty list inside the 'results' field.
`,
});


const researchArticlesFlow = ai.defineFlow(
    {
        name: 'researchArticlesFlow',
        inputSchema: ResearchArticlesInputSchema,
        outputSchema: ResearchArticlesOutputSchema,
    },
    async (input) => {
        const { output } = await researchArticlesPrompt(input);
        
        if (!output) {
            return { results: [] };
        }
        
        return output;
    }
);


