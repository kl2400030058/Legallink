
/**
 * @fileOverview This file defines the Zod schemas and TypeScript types for the article research feature.
 */

import { z } from 'zod';

export const ResearchArticlesInputSchema = z.object({
  query: z.string().describe("The user's query about a specific legal article or penal code section."),
});
export type ResearchArticlesInput = z.infer<typeof ResearchArticlesInputSchema>;


const ResearchedItemSchema = z.object({
    type: z.enum(['ipc', 'constitution']).describe("The type of legal document."),
    identifier: z.string().describe("The section or article number (e.g., '302' or '21')."),
    title: z.string().describe("The title of the section or article."),
    summary: z.string().describe("A concise summary of the article or section."),
    applicability: z.string().describe("An explanation of how and when this law is applied."),
    consequences: z.string().describe("A description of the legal consequences, including punishments, fines, or other outcomes."),
    relatedCases: z.array(z.string()).describe("A list of citations for related landmark cases.")
});


export const ResearchArticlesOutputSchema = z.object({
  results: z.array(ResearchedItemSchema).describe('A list of researched articles and sections.'),
});
export type ResearchArticlesOutput = z.infer<typeof ResearchArticlesOutputSchema>;
