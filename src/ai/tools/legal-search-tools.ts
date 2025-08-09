
'use server';

/**
 * @fileOverview Defines Genkit tools for searching legal documents.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import caseLawData from '@/../case_law.json';
import ipcData from '@/../ipc.json';
import constitutionData from '@/../constitution.json';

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
    description: 'Searches for relevant case law from a JSON database based on a query.',
    inputSchema: z.object({ query: z.string() }),
    outputSchema: z.any(),
  },
  async ({ query }) => {
    return simpleSearch(caseLawData, query, ['case_name', 'summary', 'verdict', 'relevant_sections']);
  }
);

export const findRelevantIpcSections = ai.defineTool(
  {
    name: 'findRelevantIpcSections',
    description: 'Searches for relevant sections of the Indian Penal Code (IPC) based on a query.',
    inputSchema: z.object({ query: z.string() }),
    outputSchema: z.any(),
  },
  async ({ query }) => {
    return simpleSearch(ipcData, query, ['section_title', 'chapter_title']);
  }
);

export const findRelevantConstitutionArticles = ai.defineTool(
  {
    name: 'findRelevantConstitutionArticles',
    description: 'Searches for relevant articles of the Constitution of India based on a query.',
    inputSchema: z.object({ query: z.string() }),
    outputSchema: z.any(),
  },
  async ({ query }) => {
    return simpleSearch(constitutionData, query, ['title', 'description']);
  }
);
