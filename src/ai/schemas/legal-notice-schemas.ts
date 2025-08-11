
import { z } from 'zod';

export const GenerateLegalNoticeInputSchema = z.object({
  // Guarantor Details
  guarantorName: z.string().min(1, 'Guarantor name is required.'),
  guarantorDob: z.string({ required_error: "Guarantor's Date of birth is required." }),
  guarantorGender: z.enum(['male', 'female', 'other'], { required_error: "Guarantor's gender is required." }),
  guarantorAadhaarNumber: z.string().length(12, 'Aadhaar number must be 12 digits.'),
  guarantorPhotoUrl: z.string().optional().describe('A URL to the uploaded passport-style photo of the guarantor.'),

  // Legal Notice Details
  templateId: z.string().optional().describe("The ID of the notice template to use."),
  purposeOfNotice: z.string().min(1, 'Purpose of notice is required.'),
  recipientName: z.string().min(1, 'Recipient name is required.'),
  effectiveDate: z.string({ required_error: 'Effective date is required.' }),
  subjectMatter: z.string().min(1, 'Subject matter is required.'),
  legalBasis: z.string().min(1, 'Legal basis is required.'),
  requiredActions: z.string().min(1, 'Required actions is required.'),
  responseDeadline: z.string().min(1, 'Response deadline is required.'),
  consequencesOfNonResponse: z.string().min(1, 'Consequences of non-response is required.'),
  caseNumber: z.string().optional(),
  specificStatutes: z.string().optional(),
  jurisdiction: z.string().optional(),
  noticePeriod: z.string().optional(),
  deliveryRequirements: z.string().optional(),
  specialInstructions: z.string().optional(),
  additionalProvisions: z.string().optional(),
  fileUrls: z.array(z.string()).optional().describe('An optional list of URLs to supporting documents.'),
  proofPhotoUrl: z.string().optional().describe('A URL to the uploaded proof photo.'),
  proofPhotoGeo: z.string().optional().describe('The geolocation data (lat, long) for the proof photo.'),
  signatureDataUrl: z.string().optional().describe("A data URL of the user's signature image."),
  
  // Fields for 'reply-cum-legal-notice' template
  senderAdvocateName: z.string().optional(),
  senderAdvocateEnrl: z.string().optional(),
  senderAdvocateOffice: z.string().optional(),
  senderAdvocatePhone: z.string().optional(),
  recipientAdvocateName: z.string().optional(),
  recipientAddress: z.string().optional(),
  previousNoticeDate: z.string().optional(),
  preliminaryObjections: z.string().optional(),
  replyOnMerits: z.string().optional(),
  
  // Fields for 'classic-advocate' template
  lawFirmName: z.string().optional(),
  lawyerName: z.string().optional(),
  lawyerQualifications: z.string().optional(),
  courtName: z.string().optional(),
  senderAdvocateEmail: z.string().optional(),
  refNumber: z.string().optional(),
  clientFatherName: z.string().optional(),
  clientAddress: z.string().optional(),
  numberedListBody: z.string().optional(),
  officeAddress: z.string().optional(),
  lawFirmLogoUrl: z.string().optional(),
});

export type GenerateLegalNoticeInput = z.infer<typeof GenerateLegalNoticeInputSchema>;

export const ParseNoticeInputSchema = z.object({
    text: z.string().describe('The raw text of a legal case or situation to be parsed.'),
});
export type ParseNoticeInput = z.infer<typeof ParseNoticeInputSchema>;

export const ParseNoticeOutputSchema = z.object({
    recipientName: z.string().optional(),
    effectiveDate: z.string().optional().describe('The effective date in YYYY-MM-DD format.'),
    subjectMatter: z.string().optional(),
    legalBasis: z.string().optional(),
    requiredActions: z.string().optional(),
    responseDeadline: z.string().optional(),
    consequencesOfNonResponse: z.string().optional(),
    jurisdiction: z.string().optional(),
    noticePeriod: z.string().optional(),
});
export type ParseNoticeOutput = z.infer<typeof ParseNoticeOutputSchema>;
