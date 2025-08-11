
'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating legal notices based on user input.
 *
 * It includes:
 * - generateLegalNotice: An async function that takes user input and returns a generated legal notice.
 * - GenerateLegalNoticeInput: The input type for the generateLegalNotice function.
 * - GenerateLegalNoticeOutput: The output type for the generateLegalNotice function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';
import ipcData from '@/../ipc.json';
import constitutionData from '@/../constitution.json';
import { GenerateLegalNoticeInputSchema } from '../schemas/legal-notice-schemas';
import type { GenerateLegalNoticeInput } from '../schemas/legal-notice-schemas';


const GenerateLegalNoticeOutputSchema = z.object({
  legalNotice: z
    .string()
    .describe('The generated legal notice in markdown format.'),
  suggestions: z
    .string()
    .describe(
      'Suggestions for the user, including relevant IPC sections and constitutional articles, in markdown format.'
    ),
});
export type GenerateLegalNoticeOutput = z.infer<typeof GenerateLegalNoticeOutputSchema>;

export async function generateLegalNotice(input: GenerateLegalNoticeInput): Promise<GenerateLegalNoticeOutput> {
  return generateLegalNoticeFlow(input);
}

const noticeTemplates = {
    'standard-demand': `
**LEGAL NOTICE**

**Date:** {{formatDate effectiveDate}}
**To,**
{{recipientName}}

**Subject: NOTICE FOR {{upperCase purposeOfNotice}}**

Dear {{recipientName}},

Under instruction and on behalf of my client, **{{guarantorName}}**, I hereby serve you with the following legal notice:

1.  **Subject Matter**: This notice pertains to: {{subjectMatter}}.
2.  **Legal Basis**: The legal foundation for this notice is: {{legalBasis}}.
3.  **Required Actions**: You are hereby required to take the following actions: {{requiredActions}}.
4.  **Deadline for Response**: A response to this notice is required within **{{responseDeadline}}** from the date of receipt.
5.  **Consequences of Non-Compliance**: Failure to comply with the requirements of this notice will compel my client to initiate legal proceedings against you, for which you shall be liable for all costs and consequences. {{consequencesOfNonResponse}}

This notice is dispatched via {{deliveryRequirements}}.

{{#if signatureDataUrl}}
<br>
<img src="{{signatureDataUrl}}" alt="Signature" style="width: 150px; height: auto;" />
**{{guarantorName}}**
{{else}}
Sincerely,
A Legal Professional
(On behalf of {{guarantorName}})
{{/if}}
`,
    'final-warning': `
**FINAL LEGAL NOTICE - URGENT**

**Date:** {{formatDate effectiveDate}}

**To:**
{{recipientName}}

**Reference Case/Matter Number:** {{caseNumber}}

**Subject: FINAL NOTICE REGARDING: {{upperCase subjectMatter}}**

This is a final and absolute notice. You have failed to comply with previous communications regarding the matter of **{{subjectMatter}}**.

The legal basis for our claim is **{{legalBasis}}**, supported by **{{specificStatutes}}**.

You are required, for the last time, to immediately undertake the following actions:
-   **{{requiredActions}}**

Your deadline for full and complete compliance is **{{responseDeadline}}**.

**FAILURE TO ACT WILL RESULT IN IMMEDIATE LEGAL ACTION.** We will seek full recovery and all associated legal costs under the jurisdiction of **{{jurisdiction}}**. {{consequencesOfNonResponse}}.

This is your final opportunity to resolve this matter amicably.

{{#if signatureDataUrl}}
<br>
<img src="{{signatureDataUrl}}" alt="Signature" style="width: 150px; height: auto;" />
**Counsel for {{guarantorName}}**
{{else}}
Issued By:
Counsel for {{guarantorName}}
{{/if}}
`,
    'data-driven-notice': `
**DETAILED LEGAL NOTICE**

**Date of Issuance:** {{formatDate effectiveDate}}
**Notice Period:** {{noticePeriod}}
**Delivery Method:** {{deliveryRequirements}}

**Recipient:**
{{recipientName}}

**Subject: LEGAL NOTICE: {{purposeOfNotice}}**

Sir/Madam,

On behalf of my client, **{{guarantorName}}** (Aadhaar No. ending in {{lastFourDigits guarantorAadhaarNumber}}), this notice details the following legal matter:

-   **Matter Overview**: {{subjectMatter}}
-   **Legal Framework**: This notice is based on {{legalBasis}} and the following statutes: {{specificStatutes}}.
-   **Evidentiary Support**: This claim is supported by the following attached documents:
    {{#if fileUrls}}
    {{#each fileUrls}}
    - A document available at the following secure URL.
    {{/each}}
    {{else}}
    - No documents were attached.
    {{/if}}
    {{#if proofPhotoUrl}}
    - Photographic evidence with verified geolocation data ({{proofPhotoGeo}}) is available.
    {{/if}}
-   **Required Actions**: You must perform the following: {{requiredActions}}.
-   **Compliance Deadline**: The deadline for these actions is **{{responseDeadline}}**.
-   **Consequences**: Failure to comply will lead to legal action as per {{consequencesOfNonResponse}}.

**Special Instructions:**
{{#if specialInstructions}}
{{specialInstructions}}
{{else}}
None.
{{/if}}

**Additional Provisions:**
{{#if additionalProvisions}}
{{additionalProvisions}}
{{else}}
None.
{{/if}}

{{#if signatureDataUrl}}
<br>
<img src="{{signatureDataUrl}}" alt="Signature" style="width: 150px; height: auto;" />
**Legal Counsel for {{guarantorName}}**
{{else}}
Sincerely,
Legal Counsel for {{guarantorName}}
{{/if}}
`,
    'reply-cum-legal-notice': `
<div style="display: flex; justify-content: space-between; font-family: 'Times New Roman', serif;">
    <div>
        <strong>{{senderAdvocateName}}</strong><br>
        Advocate<br>
        Enrl. No. {{senderAdvocateEnrl}}
    </div>
    <div>
        <strong>Office:</strong> {{senderAdvocateOffice}}<br>
        M. No. {{senderAdvocatePhone}}
    </div>
</div>
<hr style="margin-top: 1rem; margin-bottom: 1rem;">
<div style="display: flex; justify-content: space-between; font-family: 'Times New Roman', serif;">
    <div>
        <strong>To,</strong><br>
        Adv. {{recipientAdvocateName}}<br>
        {{recipientAddress}}
    </div>
    <div>
        <strong>Date:</strong> {{formatDate effectiveDate}}
    </div>
</div>
<div style="text-align: center; margin-top: 1rem; margin-bottom: 1rem;">
    <em>Speed Post / Courier / E-mail</em>
</div>

<h2 style="text-align: center; text-decoration: underline; font-weight: bold; margin-bottom: 2rem;">REPLY-CUM-LEGAL NOTICE</h2>

<strong>Sir/Ma'am,</strong>

<p>My client, <strong>{{guarantorName}}</strong>, (hereinafter referred to as "my client") has placed before me, a legal notice dated {{previousNoticeDate}} sent by you on behalf of <strong>{{recipientName}}</strong> (hereinafter referred to as "your client"), and has instructed to serve upon your client the following reply-cum-legal notice:</p>

<p>That my client, most respectfully submits as under:</p>

<p>At the outset, it is pertinent to mention here that the contents of the notice under reply if not specifically admitted and which are contrary to the records, are deemed to be categorically and vehemently denied.</p>

<h3 style="text-decoration: underline; font-weight: bold; margin-top: 2rem;">PRELIMINARY OBJECTIONS:</h3>
<ol>
    {{{preliminaryObjections}}}
</ol>

<h3 style="text-decoration: underline; font-weight: bold; margin-top: 2rem;">REPLY ON MERITS:</h3>
<ol>
    {{{replyOnMerits}}}
</ol>

<p>This notice is dispatched via {{deliveryRequirements}}.</p>

<p>You are hereby called upon to withdraw your baseless legal notice within {{responseDeadline}} of the receipt of this notice, failing which my client shall be constrained to initiate appropriate legal proceedings against you, at your risk, cost, and consequences.</p>

{{#if signatureDataUrl}}
<br>
<img src="{{signatureDataUrl}}" alt="Signature" style="width: 150px; height: auto;" />
<strong>{{senderAdvocateName}}</strong><br>
(Advocate)
{{else}}
<br><br>
Sincerely,
<br>
<strong>{{senderAdvocateName}}</strong><br>
(Advocate)
{{/if}}
`,
 'classic-advocate': `
<div style="font-family: 'Times New Roman', serif; border: 1px solid black; padding: 2rem;">
    <!-- Header -->
    <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1px solid black; padding-bottom: 1rem;">
        <div>
            {{#if lawFirmLogoUrl}}
                <img src="{{lawFirmLogoUrl}}" alt="Law Firm Logo" style="height: 80px; width: auto;">
            {{else}}
                <div style="height: 80px; width: 80px; border: 1px solid #ccc; display: flex; align-items: center; justify-content: center; font-size: 0.8rem; color: #888;">Logo</div>
            {{/if}}
        </div>
        <div style="text-align: center;">
            <h2 style="margin: 0; font-size: 1.5rem; font-weight: bold;">{{lawFirmName}}</h2>
            <h3 style="margin: 0; font-size: 1.2rem; font-weight: bold;">{{lawyerName}}</h3>
            <p style="margin: 0;">{{lawyerQualifications}}</p>
            <p style="margin: 0; font-weight: bold;">{{courtName}}</p>
        </div>
        <div style="text-align: right;">
            <p style="margin: 0;"><strong>Contact No:</strong> {{senderAdvocatePhone}}</p>
            <p style="margin: 0;"><strong>E-mail:</strong> {{senderAdvocateEmail}}</p>
        </div>
    </div>
    
    <!-- Ref and Date -->
    <div style="display: flex; justify-content: space-between; padding-top: 1rem;">
        <p style="margin: 0;"><strong>Ref:</strong> {{refNumber}}</p>
        <p style="margin: 0;"><strong>Dated:</strong> {{formatDate effectiveDate}}</p>
    </div>

    <!-- Recipient -->
    <div style="padding-top: 2rem;">
        <p style="margin: 0;"><strong>To,</strong></p>
        <div style="margin-left: 1rem;">
            {{{recipientAddress}}}
        </div>
    </div>

    <!-- Subject -->
    <div style="padding-top: 2rem;">
        <p style="margin: 0;"><strong>Subject:</strong> <u>Legal Notice.</u></p>
    </div>

    <!-- Body -->
    <div style="padding-top: 2rem;">
        <p>Under the instructions of my client, <strong>{{guarantorName}}</strong>, s/o {{clientFatherName}} R/o {{clientAddress}}, I hereby serve upon you with the following legal notice:-</p>
        
        <ol style="list-style-type: decimal; padding-left: 2rem;">
            {{{numberedListBody}}}
        </ol>

        <p>You are hereby requested to comply with the above-mentioned requirements within a period of <strong>{{responseDeadline}}</strong> from the receipt of this legal notice, failing which my client shall be constrained to file appropriate legal proceedings against you in the competent court of law, and in that event, you shall be liable for all the costs and consequences thereof.</p>
    </div>
    
    <!-- Footer -->
    <div style="border-top: 1px dotted black; padding-top: 1rem; margin-top: 3rem; text-align: center;">
        <h4 style="margin: 0; font-weight: bold;">-OFFICE-</h4>
        <p style="margin: 0;">{{officeAddress}}</p>
    </div>
    
    <!-- Signature -->
     <div style="margin-top: 3rem; text-align: right;">
        {{#if signatureDataUrl}}
            <img src="{{signatureDataUrl}}" alt="Signature" style="width: 150px; height: auto;" />
            <p style="margin: 0;"><strong>({{lawyerName}})</strong></p>
            <p style="margin: 0;">Advocate</p>
        {{else}}
             <p style="margin: 0; padding-top: 3rem;"><strong>({{lawyerName}})</strong></p>
             <p style="margin: 0;">Advocate</p>
        {{/if}}
    </div>
</div>
`
};


const generateLegalNoticePrompt = ai.definePrompt({
  name: 'generateLegalNoticePrompt',
  input: {schema: GenerateLegalNoticeInputSchema},
  output: {schema: GenerateLegalNoticeOutputSchema},
  prompt: `You are an expert legal analyst AI. Based on the user's provided details, do the following:

1.  **Generate a formal legal notice in markdown format.** The notice should be professionally structured, incorporating all the provided fields into a coherent and formal document. Use the style and tone appropriate for the selected template. When you use the effectiveDate, format it as a readable date (e.g., "August 8, 2025"). If a signature is provided, embed it at the end of the notice.

2.  **Provide an "AI Suggestions" section in markdown format.** This section must be highly professional and structured to help the user prepare for discussions with their lawyer. Use the following professional format:
    *   **Case Summary:** Start with a brief, objective summary of the situation based on the user's input.
    *   **Potential Legal Arguments:** Identify 2-3 potential legal arguments that could be made. For each argument, state its potential strength (e.g., High, Medium, Low).
    *   **Relevant Legal Provisions:** Cite any relevant sections from the provided Indian Penal Code (IPC) and articles from the Constitution of India that support the user's case.
    *   **Actionable Next Steps:** Provide a clear, bulleted list of 3-4 concrete next steps the user should consider (e.g., "Gather all signed copies of the rental agreement," "Compile a timeline of all communication with the tenant," "Consult with a lawyer specializing in property law").

The tone should be formal, objective, and analytical.

Here is the data you can use for your analysis:
Indian Penal Code: ${JSON.stringify(ipcData)}
Constitution of India: ${JSON.stringify(constitutionData)}

Here is the template for the notice:
---
{{{template}}}
---

Here are the details for the legal notice:
- Recipient Name: {{{recipientName}}}
- Effective Date: {{{effectiveDate}}}
- Subject Matter: {{{subjectMatter}}}
- Legal Basis: {{{legalBasis}}}
- Required Actions: {{{requiredActions}}}
- Response Deadline: {{{responseDeadline}}}
- Consequences of Non-Response: {{{consequencesOfNonResponse}}}
- Reference Case/Matter Number: {{{caseNumber}}}
- Specific Statutes: {{{specificStatutes}}}
- Jurisdictional Requirements: {{{jurisdiction}}}
- Notice Period: {{{noticePeriod}}}
- Delivery Requirements: {{{deliveryRequirements}}}
- Special Instructions: {{{specialInstructions}}}
- Additional Provisions: {{{additionalProvisions}}}
- Guarantor Name: {{{guarantorName}}}
- Guarantor Aadhaar Number: {{{guarantorAadhaarNumber}}}
- Signature Data: {{{signatureDataUrl}}}
- Sender Advocate Name: {{{senderAdvocateName}}}
- Sender Advocate Enrollment: {{{senderAdvocateEnrl}}}
- Sender Advocate Office: {{{senderAdvocateOffice}}}
- Sender Advocate Phone: {{{senderAdvocatePhone}}}
- Recipient Advocate Name: {{{recipientAdvocateName}}}
- Recipient Address: {{{recipientAddress}}}
- Previous Notice Date: {{{previousNoticeDate}}}
- Preliminary Objections: {{{preliminaryObjections}}}
- Reply on Merits: {{{replyOnMerits}}}
- Law Firm Name: {{{lawFirmName}}}
- Lawyer Name: {{{lawyerName}}}
- Lawyer Qualifications: {{{lawyerQualifications}}}
- Court Name: {{{courtName}}}
- Sender Advocate Email: {{{senderAdvocateEmail}}}
- Reference Number: {{{refNumber}}}
- Client's Father's Name: {{{clientFatherName}}}
- Client's Address: {{{clientAddress}}}
- Numbered List Body: {{{numberedListBody}}}
- Office Address: {{{officeAddress}}}
- Law Firm Logo URL: {{{lawFirmLogoUrl}}}


{{#if fileUrls}}
Supporting Documents:
{{#each fileUrls}}
- {{{this}}}
{{/each}}
{{/if}}

{{#if proofPhotoUrl}}
Proof Photo Evidence: Available at {{{proofPhotoUrl}}}
Photo Geolocation: {{{proofPhotoGeo}}}
{{/if}}
`,
});

const generateLegalNoticeFlow = ai.defineFlow(
  {
    name: 'generateLegalNoticeFlow',
    inputSchema: GenerateLegalNoticeInputSchema,
    outputSchema: GenerateLegalNoticeOutputSchema,
  },
  async input => {
    const template = noticeTemplates[input.templateId as keyof typeof noticeTemplates] || noticeTemplates['standard-demand'];

    const promptData = {
        ...input,
        template: template,
    };
    const {output} = await generateLegalNoticePrompt(promptData);
    
    if (!output) {
      throw new Error("The AI failed to generate the legal document. This might be a temporary issue. Please try again in a moment.");
    }
    
    return output;
  }
);
