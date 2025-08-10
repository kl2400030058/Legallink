
'use server';
/**
 * @fileOverview A flow for generating a prototype of a case strategy based on a user's description.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { findRelevantIpcSections, findRelevantConstitutionArticles } from '../tools/legal-search-tools';

const CaseStrategyInputSchema = z.object({
  caseDescription: z.string().describe('A detailed description of the legal scenario, including key facts, parties involved, and the desired outcome.'),
});
export type CaseStrategyInput = z.infer<typeof CaseStrategyInputSchema>;

const KeyArgumentSchema = z.object({
    argument: z.string().describe("A concise summary of the key legal argument."),
    strength: z.enum(['High', 'Medium', 'Low']).describe("The perceived strength of this argument."),
    supportingEvidence: z.array(z.string()).describe("A list of potential evidence needed to support this argument (e.g., 'Signed Contract', 'Witness Testimony').")
});

const PotentialRiskSchema = z.object({
    risk: z.string().describe("A description of a potential risk or counter-argument from the opposing side."),
    mitigation: z.string().describe("A suggested strategy to mitigate or respond to this risk.")
});

const CaseStrategyOutputSchema = z.object({
    strategyTitle: z.string().describe("A concise title for the proposed legal strategy (e.g., 'Strategy based on Breach of Contract')."),
    summary: z.string().describe('An overview of the recommended strategic approach.'),
    keyArguments: z.array(KeyArgumentSchema).describe("A list of the most important legal arguments to make."),
    potentialRisks: z.array(PotentialRiskSchema).describe("An analysis of potential risks and counter-arguments."),
    suggestedNextSteps: z.array(z.string()).describe("A list of actionable next steps for the user (e.g., 'Gather all email correspondence', 'Consult with a civil litigation lawyer')."),
});
export type CaseStrategyOutput = z.infer<typeof CaseStrategyOutputSchema>;

export async function generateCaseStrategy(input: CaseStrategyInput): Promise<CaseStrategyOutput> {
  return caseStrategyFlow(input);
}

const caseStrategyPrompt = ai.definePrompt({
    name: 'caseStrategyPrompt',
    input: { schema: CaseStrategyInputSchema },
    output: { schema: CaseStrategyOutputSchema },
    model: 'googleai/gemini-2.5-pro',
    tools: [findRelevantIpcSections, findRelevantConstitutionArticles],
    prompt: `You are an experienced legal strategist AI. Your task is to analyze a user's description of a legal situation and generate a prototype for a case strategy.

User's Case Description: "{{{caseDescription}}}"

Instructions:
1.  **Analyze the Scenario**: Carefully read the user's description to understand the core conflict, the parties involved, and the desired outcome.
2.  **Use Tools**: Use the 'findRelevantIpcSections' and 'findRelevantConstitutionArticles' to identify any relevant laws that could support the case.
3.  **Formulate a Strategy**: Based on your analysis and the tool results, develop a coherent legal strategy.
4.  **Provide a Structured Response**:
    -   Create a clear 'strategyTitle'.
    -   Write a 'summary' of the overall approach.
    -   Identify the strongest 'keyArguments'. For each, assess its 'strength' and suggest what 'supportingEvidence' would be required.
    -   Anticipate 'potentialRisks' or counter-arguments and suggest a 'mitigation' strategy for each.
    -   Provide a list of concrete, actionable 'suggestedNextSteps' for the user.
    -   The tone should be professional, insightful, and easy for a non-lawyer to understand.
`,
});

const caseStrategyFlow = ai.defineFlow(
  {
    name: 'caseStrategyFlow',
    inputSchema: CaseStrategyInputSchema,
    outputSchema: CaseStrategyOutputSchema,
  },
  async (input) => {
    const { output } = await caseStrategyPrompt(input);
    return output!;
  }
);
