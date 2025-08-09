
import { z } from 'zod';

export const GenerateLegalNoticeInputSchema = z.object({
  purposeOfNotice: z.string().min(1, 'Purpose of notice is required.'),
  recipientName: z.string().min(1, 'Recipient name is required.'),
  effectiveDate: z.string({ required_error: 'Effective date is required.' }),
  subjectMatter: z.string().min(1, 'Subject matter is required.'),
  legalBasis: z.string().min(1, 'Legal basis is required.'),
  requiredActions: z.string().min(1, 'Required actions are required.'),
  responseDeadline: z.string().min(1, 'Response deadline is required.'),
  consequencesOfNonResponse: z.string().min(1, 'Consequences of non-response are required.'),
  caseNumber: z.string().optional(),
  specificStatutes: z.string().optional(),
  jurisdiction: z.string().optional(),
  noticePeriod: z.string().optional(),
  deliveryRequirements: z.string().optional(),
  specialInstructions: z.string().optional(),
  additionalProvisions: z.string().optional(),
  fileUrls: z.array(z.string()).optional().describe('An optional list of URLs to supporting documents.'),
});

export type GenerateLegalNoticeInput = z.infer<typeof GenerateLegalNoticeInputSchema>;
