'use server';

/**
 * @fileOverview This file defines a Genkit flow for analyzing the details of a single legal case.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { getCaseById, updateCaseAnalysis } from '@/services/firestore-service';
import { textToSpeech } from './text-to-speech-flow';

const AnalyzeCaseDetailsInputSchema = z.object({
  caseId: z.string().describe('The ID of the case to analyze.'),
  language: z.string().describe("The language for the analysis (e.g., 'English', 'Hindi', 'Tamil')."),
});
export type AnalyzeCaseDetailsInput = z.infer<typeof AnalyzeCaseDetailsInputSchema>;

const AnalysisSchema = z.object({
    summary: z.string().describe('A plain-language summary understandable by a common person.'),
    keyPoints: z.array(z.string()).describe('A bulleted list of the key legal principles and takeaways.'),
    applications: z.array(z.string()).describe('A bulleted list of practical applications or "where this case applies".')
});

const AnalyzeCaseDetailsOutputSchema = z.object({
  analysis: AnalysisSchema,
  analysisAudio: z.string().describe("A data URI of the spoken analysis in WAV format."),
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
  async ({ caseId, language }) => {
    
    const caseData = await getCaseById(caseId);
    if (!caseData) {
        throw new Error(`Case with ID ${caseId} not found.`);
    }

    const caseDetailsString = `
      Case Name: ${caseData.case_name || 'N/A'}
      Year: ${caseData.year || 'N/A'}
      Court: ${caseData.court || 'N/A'}
      Jurisdiction: ${caseData.jurisdiction || 'N/A'}
      Summary: ${caseData.summary || ''}
      Full Text/Details: ${caseData.full_text || ''}
      Outcome: ${caseData.outcome || 'N/A'}
      Relevant Sections: ${Array.isArray(caseData.relevant_sections) ? caseData.relevant_sections.join(', ') : 'N/A'}
      Tags: ${Array.isArray(caseData.tags) ? caseData.tags.join(', ') : (caseData.tags || 'N/A')}
    `;

    const analysisPrompt = ai.definePrompt({
        name: 'analysisPrompt',
        input: { schema: z.object({ caseDetails: z.string(), language: z.string() }) },
        output: { schema: AnalysisSchema },
        prompt: `You are a legal analyst who explains complex cases to laypeople.
        Analyze the following case details and generate a response in ${language}.

        Your response must include:
        1. A 'summary' in simple, clear language that a common person can understand.
        2. A 'keyPoints' array containing the most important legal takeaways and principles from the case.
        3. An 'applications' array describing practical situations where this case law would apply.

        Case Details:
        {{{caseDetails}}}
        `,
    });

    const { output: analysis } = await analysisPrompt({ caseDetails: caseDetailsString, language });
    
    if (!analysis) {
        throw new Error("Failed to generate case analysis.");
    }
    
    // Create a simple text version of the analysis for TTS
    const textForSpeech = `
        Summary: ${analysis.summary}
        Key Points: ${analysis.keyPoints.join('. ')}
        Practical Applications: ${analysis.applications.join('. ')}
    `;

    const { audioUri } = await textToSpeech({ text: textForSpeech });
    
    // Store the English analysis in Firestore
    if(language.toLowerCase() === 'english') {
      const analysisText = `
### Summary
${analysis.summary}

### Key Points
${analysis.keyPoints.map(p => `- ${p}`).join('\n')}

### Practical Applications
${analysis.applications.map(p => `- ${p}`).join('\n')}
      `;
      await updateCaseAnalysis(caseId, analysisText);
    }
    

    return {
        analysis: analysis,
        analysisAudio: audioUri
    };
  }
);
