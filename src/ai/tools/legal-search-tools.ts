
'use server';

/**
 * @fileOverview Defines Genkit tools for searching legal documents.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import caseLawData from '@/../case_law.json';
import ipcData from '@/../ipc.json';
import constitutionData from '@/../constitution.json';
import glossaryData from '@/../glossary.json';
import discussionsData from '@/../discussions.json';
import { getCaseById } from '@/services/firestore-service';


// Helper function for simple text search
const simpleSearch = (data: any[], query: string, fields: string[]) => {
  const lowerCaseQuery = query.toLowerCase();
  return data.filter(item => {
    return fields.some(field => {
      const value = item[field];
      if (typeof value === 'string') {
        return value.toLowerCase().includes(lowerCaseQuery);
      }
      if (Array.isArray(value)) {
        return value.some(v => typeof v === 'string' && v.toLowerCase().includes(lowerCaseQuery));
      }
      return false;
    });
  });
};

export const findRelevantCaseLaw = ai.defineTool(
  {
    name: 'findRelevantCaseLaw',
    description: 'Searches for relevant case law from a JSON database based on a query. Use this to find case details, summaries, outcomes, and citations.',
    inputSchema: z.object({ query: z.string() }),
    outputSchema: z.any(),
  },
  async ({ query }) => {
    const results = simpleSearch(caseLawData, query, ['case_name', 'summary', 'outcome', 'relevant_sections', 'tags', 'parties', 'full_text']);
    // Attempt to enrich with firestore data if available
    const enrichedResults = await Promise.all(results.map(async (caseItem) => {
        if (caseItem.case_id) {
            const firestoreData = await getCaseById(caseItem.case_id);
            return firestoreData ? { ...caseItem, ...firestoreData } : caseItem;
        }
        return caseItem;
    }));
    return enrichedResults;
  }
);

export const findRelevantIpcSections = ai.defineTool(
  {
    name: 'findRelevantIpcSections',
    description: 'Searches for relevant sections of the Indian Penal Code (IPC) based on keywords or section numbers.',
    inputSchema: z.object({ query: z.string() }),
    outputSchema: z.any(),
  },
  async ({ query }) => {
    return simpleSearch(ipcData, query, ['section_title', 'chapter_title', 'section']);
  }
);

export const findRelevantConstitutionArticles = ai.defineTool(
  {
    name: 'findRelevantConstitutionArticles',
    description: 'Searches for relevant articles of the Constitution of India based on keywords or article numbers.',
    inputSchema: z.object({ query: z.string() }),
    outputSchema: z.any(),
  },
  async ({ query }) => {
    return simpleSearch(constitutionData, query, ['title', 'description', 'article']);
  }
);


export const findGlossaryTerm = ai.defineTool(
  {
      name: 'findGlossaryTerm',
      description: 'Finds the definition of a legal term from the glossary.',
      inputSchema: z.object({ term: z.string() }),
      outputSchema: z.any(),
  },
  async ({ term }) => {
      return simpleSearch(glossaryData, term, ['term', 'definition']);
  }
);


export const findCaseDiscussions = ai.defineTool(
  {
      name: 'findCaseDiscussions',
      description: "Finds discussion threads and comments related to a specific case ID.",
      inputSchema: z.object({ case_id: z.string() }),
      outputSchema: z.any(),
  },
  async ({ case_id }) => {
      return discussionsData.filter(d => d.case_id === case_id);
  }
);
