'use server';

/**
 * @fileOverview This file defines a Genkit flow for analyzing the details of a single legal case.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { getCaseById, updateCaseAnalysis } from '@/services/firestore-service';

const AnalyzeCaseDetailsInputSchema = z.object({
  caseId: z.string().describe('The ID of the case to analyze.'),
});
export type AnalyzeCaseDetailsInput = z.infer<typeof AnalyzeCaseDetailsInputSchema>;

const AnalyzeCaseDetailsOutputSchema = z.object({
  analysis: z.string().describe('The detailed AI analysis of the case.'),
});
export type AnalyzeCaseDetailsOutput = z.infer<typeof AnalyzeCaseDetailsOutputSchema>;


export async function analyzeCaseDetails(input: AnalyzeCaseDetailsInput): Promise<AnalyzeCaseDetailsOutput> {
  return analyzeCaseDetailsFlow(input);
}


const analyzeCaseDetailsFlow = ai.defineFlow(
  {
    name: 'analyzeCaseDetailsFlow',
    inputSchema: AnalyzeCaseDetailsInputSchema,
    outputSchema: AnalyzeCaseDetailsOutputSchema,
  },
  async ({ caseId }) => {
    
    const caseData = await getCaseById(caseId);
    if (!caseData) {
        throw new Error(`Case with ID ${caseId} not found.`);
    }

    const prompt = `You are a legal research assistant. Analyze the following case and provide:
    1) Key legal principles
    2) Short plain-language summary (for laypeople)
    3) Related precedents (based on citations field)
    4) Notable dissenting points (if any)
    5) Short bullet list of "Where this case applies" (practical applications)

    Case metadata:
    - Case ID: ${caseId}
    - Name: ${caseData.case_name || 'N/A'}
    - Court: ${caseData.court || 'N/A'}
    - Jurisdiction: ${caseData.jurisdiction || 'N/A'}
    - Date: ${caseData.year || 'N/A'}
    - Outcome: ${caseData.outcome || 'N/A'}
    - Tags: ${Array.isArray(caseData.tags) ? caseData.tags.join(', ') : (caseData.tags || '')}

    Full summary/text:
    ${caseData.summary || caseData.full_text || ''}

    Citations:
    ${Array.isArray(caseData.citations) ? caseData.citations.join(', ') : (caseData.citations || '')}
    `;

    const { output } = await ai.generate({
        prompt: prompt,
        model: 'googleai/gemini-2.0-flash',
    });

    const analysisText = output.text;

    await updateCaseAnalysis(caseId, analysisText);

    return { analysis: analysisText };
  }
);
