import { z } from "zod";

export const CompanyExtractionSchema = z.object({
  brandName: z.string().describe("Commercial brand or shop name"),
  legalName: z.string().nullable().describe("Official legal company name (OOO/LLC/IP)"),
  innTaxId: z.string().nullable().describe("Taxpayer identification number (INN/OGRN/BIN)"),
  websiteUrl: z.string().nullable().describe("Official corporate website domain"),
  country: z.string().describe("Base country (e.g. Russia, Kazakhstan, Uzbekistan)"),
  primaryCategory: z.string().describe("Main apparel category (e.g. Women's Knitwear, T-Shirts)"),
  skuCount: z.number().int().describe("Estimated number of active apparel SKUs"),
  estimatedGsmRange: z.string().describe("Estimated fabric weights in GSM (e.g. 180-220 GSM)"),
  contacts: z.array(
    z.object({
      fullName: z.string(),
      roleTitle: z.string(),
      email: z.string().nullable(),
      phone: z.string().nullable(),
      telegramUsername: z.string().nullable(),
      confidence: z.number().min(0).max(1)
    })
  ).describe("Extracted key decision makers")
});

export type CompanyExtraction = z.infer<typeof CompanyExtractionSchema>;

export const LeadQualificationSchema = z.object({
  ruleScore: z.number().int().min(0).max(100),
  aiScore: z.number().int().min(0).max(100),
  dataConfidence: z.number().int().min(0).max(100),
  finalScore: z.number().int().min(0).max(100),
  priority: z.enum(["HOT", "HIGH", "MEDIUM", "LOW"]),
  matchedProduct: z.string().describe("Matching factory product line name"),
  reasoning: z.string().describe("Concise explanation of lead viability and volume fit")
});

export type LeadQualification = z.infer<typeof LeadQualificationSchema>;

export const OutreachCopySchema = z.object({
  subject: z.string().nullable().describe("Email subject line if applicable"),
  body: z.string().describe("Personalized message copy in Russian or target language"),
  confidenceScore: z.number().min(0).max(1)
});

export type OutreachCopy = z.infer<typeof OutreachCopySchema>;

export const InboundIntentSchema = z.object({
  intent: z.enum([
    "PRICE_REQUEST",
    "CATALOG_REQUEST",
    "SAMPLE_REQUEST",
    "MEETING_REQUEST",
    "OBJECTION_PRICE",
    "OBJECTION_MOQ",
    "NOT_INTERESTED",
    "OTHER"
  ]),
  sentiment: z.enum(["POSITIVE", "NEUTRAL", "NEGATIVE"]),
  suggestedAction: z.string().describe("Recommended next sales step for the manager"),
  proposedReplyDraft: z.string().nullable().describe("Draft response message to the buyer")
});

export type InboundIntent = z.infer<typeof InboundIntentSchema>;
