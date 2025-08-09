import { config } from 'dotenv';
config();

import '@/ai/flows/generate-legal-notice.ts';
import '@/ai/flows/analyze-case-law.ts';
import '@/ai/schemas/case-law-schemas.ts';
import '@/ai/tools/legal-search-tools.ts';
