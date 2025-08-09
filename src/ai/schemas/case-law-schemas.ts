/**
 * @fileOverview This file defines the Zod schemas and TypeScript types for the case law analysis feature.
 *
 * It includes:
 * - AnalyzeCaseLawInputSchema: The Zod schema for the input of the analyzeCaseLaw flow.
 * - AnalyzeCaseLawInput: The TypeScript type inferred from the input schema.
 * - AnalyzeCaseLawOutputSchema: The Zod schema for the output of the analyzeCaseLaw flow.
 * - AnalyzeCaseLawOutput: The TypeScript type inferred from the output schema.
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
  summary: z.string(),
  verdict: z.string(),
  relevant_sections: z.array(z.string()),
  analysis: z.string().describe("A brief analysis of why this case is relevant to the user's query."),
});

export const AnalyzeCaseLawOutputSchema = z.object({
  relevantCases: z.array(CaseSchema).describe('A list of relevant cases found based on the query.'),
});
export type AnalyzeCaseLawOutput = z.infer<typeof AnalyzeCaseLawOutputSchema>;
