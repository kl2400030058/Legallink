
'use server';

/**
 * @fileOverview Defines a Genkit tool for searching a mock patent database.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import patentData from '@/../patents.json';

// Helper function for simple text search
const simpleSearch = (data: any[], query: string, fields: string[]) => {
  const lowerCaseQuery = query.toLowerCase();
  return data.filter(item => {
    return fields.some(field => {
      const value = item[field];
      if (typeof value === 'string') {
        return value.toLowerCase().includes(lowerCaseQuery);
      }
      return false;
    });
  });
};

export const searchPatents = ai.defineTool(
  {
    name: 'searchPatents',
    description: 'Searches a database of existing patents based on keywords.',
    inputSchema: z.object({ query: z.string() }),
    outputSchema: z.any(),
  },
  async ({ query }) => {
    return simpleSearch(patentData, query, ['title', 'abstract']);
  }
);
