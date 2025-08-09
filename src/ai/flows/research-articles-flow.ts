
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
import { findRelevantCaseLaw, findRelevantIpcSections, findRelevantConstitutionArticles } from '@/ai/tools/legal-search-tools';


export async function researchArticles(input: ResearchArticlesInput): Promise<ResearchArticlesOutput> {
    return researchArticlesFlow(input);
}


const researchArticlesPrompt = ai.definePrompt({
    name: 'researchArticlesPrompt',
    input: { schema: ResearchArticlesInputSchema },
    output: { schema: ResearchArticlesOutputSchema },
    model: 'googleai/gemini-2.0-flash',
    tools: [findRelevantCaseLaw, findRelevantIpcSections, findRelevantConstitutionArticles],
    prompt: `You are a legal research expert. Your task is to provide a detailed analysis of the legal article or section mentioned in the user's query.

User Query: {{{query}}}

Instructions:
1.  First, determine if the user is asking about an Indian Penal Code (IPC) section or an article of the Constitution of India.
2.  Use the appropriate tool ('findRelevantIpcSections' or 'findRelevantConstitutionArticles') to find the exact text and details of the law.
3.  Based on the retrieved information, generate a comprehensive analysis for the user. For each found item, you MUST provide:
    a. A 'summary' of the law.
    b. An 'applicability' explanation, detailing how and when the law is used.
    c. A 'consequences' description, outlining the punishments, fines, or legal outcomes.
4.  Use the 'findRelevantCaseLaw' tool to find landmark cases related to this specific article or section. Populate the 'relatedCases' field with the citations of these cases.
5.  Return the results as a JSON object matching the defined output schema. If no relevant laws are found, return an empty list inside the 'results' field.
6.  Focus only on the most relevant article or section from the query. If the query is "Section 302", only analyze IPC Section 302.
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
        return output!;
    }
);
