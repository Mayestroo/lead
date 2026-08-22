import OpenAI from "openai";
import { 
  CompanyExtractionSchema, CompanyExtraction,
  LeadQualificationSchema, LeadQualification,
  OutreachCopySchema, OutreachCopy,
  InboundIntentSchema, InboundIntent 
} from "./schemas.js";
import { 
  EXTRACTION_SYSTEM_PROMPT, 
  SCORING_SYSTEM_PROMPT, 
  OUTREACH_SYSTEM_PROMPT, 
  INTENT_SYSTEM_PROMPT 
} from "./prompts.js";

export * from "./schemas.js";
export * from "./prompts.js";
export * from "./vector-matcher.js";
export * from "./hybrid-scorer.js";

export class AIService {
  private client: OpenAI;

  constructor(apiKey?: string) {
    this.client = new OpenAI({
      apiKey: apiKey || process.env.OPENAI_API_KEY || "mock-key-for-build"
    });
  }

  async extractCompanyData(rawText: string): Promise<CompanyExtraction> {
    const response = await this.client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: EXTRACTION_SYSTEM_PROMPT },
        { role: "user", content: rawText }
      ],
      response_format: { type: "json_object" }
    });

    const content = response.choices[0].message.content || "{}";
    return CompanyExtractionSchema.parse(JSON.parse(content));
  }

  async scoreLead(
    companyData: Record<string, any>, 
    factoryCatalogSummary: string
  ): Promise<LeadQualification> {
    const prompt = `
Prospect Company Profile:
${JSON.stringify(companyData, null, 2)}

Factory Manufacturing Capabilities:
${factoryCatalogSummary}
`;

    const response = await this.client.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: SCORING_SYSTEM_PROMPT },
        { role: "user", content: prompt }
      ],
      response_format: { type: "json_object" }
    });

    const content = response.choices[0].message.content || "{}";
    return LeadQualificationSchema.parse(JSON.parse(content));
  }

  async draftOutreach(
    companyData: Record<string, any>, 
    matchedProduct: string,
    channel: "EMAIL" | "TELEGRAM" | "WHATSAPP"
  ): Promise<OutreachCopy> {
    const prompt = `
Target Company: ${companyData.name} (${companyData.country})
Top Product Category: ${companyData.primaryCategory || "Apparel"}
Matched Factory Capability: ${matchedProduct}
Outreach Channel: ${channel}
`;

    const response = await this.client.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: OUTREACH_SYSTEM_PROMPT },
        { role: "user", content: prompt }
      ],
      response_format: { type: "json_object" }
    });

    const content = response.choices[0].message.content || "{}";
    return OutreachCopySchema.parse(JSON.parse(content));
  }

  async classifyInboundReply(messageText: string): Promise<InboundIntent> {
    const response = await this.client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: INTENT_SYSTEM_PROMPT },
        { role: "user", content: messageText }
      ],
      response_format: { type: "json_object" }
    });

    const content = response.choices[0].message.content || "{}";
    return InboundIntentSchema.parse(JSON.parse(content));
  }

  async generateEmbedding(text: string): Promise<number[]> {
    const response = await this.client.embeddings.create({
      model: "text-embedding-3-small",
      input: text
    });
    return response.data[0].embedding;
  }
}
