
/**
 * @fileOverview This file defines the Zod schemas and TypeScript types for the case law analysis feature.
 */

import { z } from 'zod';

export const AnalyzeCaseLawInputSchema = z.object({
  query: z.string().describe("The user's query about case law."),
});
export type AnalyzeCaseLawInput = z.infer<typeof AnalyzeCaseLawInputSchema>;

const CaseSchema = z.object({
  case_id: z.string(),
  case_name: z.string(),
  citation: z.string(),
  year: z.number(),
  court: z.string(),
  jurisdiction: z.string(),
  parties: z.array(z.string()),
  summary: z.string(),
  outcome: z.string(),
  relevant_sections: z.array(z.string()),
  tags: z.array(z.string()),
  analysis: z.string().describe("A brief analysis of why this case is relevant to the user's query."),
  image_url: z.string().optional().describe('A URL for an image related to the case.'),
});

export const AnalyzeCaseLawOutputSchema = z.object({
  relevantCases: z.array(CaseSchema).describe('A list of relevant cases found based on the query.'),
});
export type AnalyzeCaseLawOutput = z.infer<typeof AnalyzeCaseLawOutputSchema>;
