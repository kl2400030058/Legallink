
import { config } from 'dotenv';
config();

import '@/ai/flows/generate-legal-notice.ts';
import '@/ai/flows/research-articles-flow.ts';
import '@/ai/flows/text-to-speech-flow.ts';
import '@/ai/flows/chat-flow.ts';
import '@/ai/flows/enhance-text-flow.ts';
import '@/ai/flows/parse-notice-text-flow.ts';
import '@/ai/flows/detect-tampering-flow.ts';
import '@/ai/flows/document-verifier-flow.ts';
import '@/ai/flows/case-strategy-flow.ts';
import '@/ai/schemas/article-research-schemas.ts';
import '@/ai/tools/legal-search-tools.ts';
import '@/ai/tools/patent-search-tool.ts';

