
'use server';

/**
 * @fileOverview Defines Genkit tools for searching legal documents.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import ipcData from '@/../ipc.json';
import constitutionData from '@/../constitution.json';
import glossaryData from '@/../glossary.json';


// Helper function for simple text search
const simpleSearch = (data: any[], query: string, fields: string[]) => {
  const lowerCaseQuery = query.toLowerCase();
  return data.filter(item => {
    return fields.some(field => {
      const value = item[field];
      if (typeof value === 'string') {
        return value.toLowerCase().includes(lowerCaseQuery);
      }
       if (typeof value === 'number') {
        return value.toString().toLowerCase().includes(lowerCaseQuery);
      }
      if (Array.isArray(value)) {
        return value.some(v => typeof v === 'string' && v.toLowerCase().includes(lowerCaseQuery));
      }
      return false;
    });
  });
};

export const findRelevantIpcSections = ai.defineTool(
  {
    name: 'findRelevantIpcSections',
    description: 'Searches for relevant sections of the Indian Penal Code (IPC) based on keywords or section numbers.',
    inputSchema: z.object({ query: z.string() }),
    outputSchema: z.any(),
  },
  async ({ query }) => {
    // Adding 'description' to the search fields for broader matching.
    return simpleSearch(ipcData, query, ['section_title', 'chapter_title', 'section', 'section_title']);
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
