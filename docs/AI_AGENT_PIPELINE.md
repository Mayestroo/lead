# AI Agent Pipeline & Intelligence Architecture
## AI Sales Agent Platform for Textile Factories

---

### Document Information
* **Document Identifier:** `DOC-AI-001`
* **Version:** 1.0.0
* **Target LLM Models:** OpenAI `gpt-4o` (Reasoning & Copywriting), `gpt-4o-mini` (Fast Extraction & Intent Classification), `text-embedding-3-small` (Vector Search)
* **Date:** 2026-08-22

---

## 1. Multi-Agent Pipeline & Orchestration Hierarchy

Instead of relying on a single monolithic prompt, the system deploys **five specialized, narrow-scope AI micro-agents**:

```mermaid
flowchart TD
    RawData[Raw HTML / Marketplace Store Data] --> Agent1[1. Data Extraction & Entity Parser]
    Agent1 --> StructuredProfile[Normalized Company Profile JSON]
    
    StructuredProfile --> Agent2[2. Semantic Vector Matcher pgvector]
    FactoryCatalog[Factory Product Embeddings] --> Agent2
    
    Agent2 --> Agent3[3. Qualification & Lead Scoring Agent]
    Agent3 --> ScoredLead{Score >= MinScore?}
    
    ScoredLead -- Yes --> Agent4[4. Contextual Cold Outreach Drafter]
    ScoredLead -- No --> LowPriority[Mark as LOW Priority Archive]
    
    Agent4 --> ApprovalQueue[Human Approval Queue CRM]
    
    InboundReply[Inbound Buyer Message] --> Agent5[5. Inbound Reply Intent Classifier]
    Agent5 --> CRMStageUpdate[CRM Stage & Task Generation]
```

---

## 2. Specialized Agent Prompts & Structured Outputs

### 2.1 Agent 1: Data Extraction & Entity Parser (`gpt-4o-mini`)
* **Role:** Parse unstructured webpage text, marketplace product cards, and public social bios into a strict normalized JSON structure.

#### System Prompt:
```text
You are an expert B2B data extraction engineer specializing in the garment and retail manufacturing sector.
Given raw text from an online marketplace storefront, website about page, or social profile:
1. Identify the brand name, legal entity name, and taxpayer registration ID (INN/OGRN/BIN) if mentioned.
2. Extract decision-maker contacts (Founders, Purchasing Managers, Directors) including email, phone, Telegram handles, and Instagram links.
3. Summarize the top product categories, estimated SKU count, fabric types, and price tiers.
4. Output STRICT JSON adhering to the provided schema. Do not invent or hallucinate data.
```

#### JSON Schema (Zod / OpenAI Structured Output):
```json
{
  "name": "CompanyExtractionResult",
  "strict": true,
  "schema": {
    "type": "object",
    "properties": {
      "brandName": { "type": "string" },
      "legalName": { "type": ["string", "null"] },
      "innTaxId": { "type": ["string", "null"] },
      "websiteUrl": { "type": ["string", "null"] },
      "country": { "type": "string" },
      "primaryCategory": { "type": "string" },
      "skuCount": { "type": "integer" },
      "estimatedGsmRange": { "type": "string" },
      "contacts": {
        "type": "array",
        "items": {
          "type": "object",
          "properties": {
            "fullName": { "type": "string" },
            "roleTitle": { "type": "string" },
            "email": { "type": ["string", "null"] },
            "phone": { "type": ["string", "null"] },
            "telegramUsername": { "type": ["string", "null"] },
            "confidence": { "type": "number" }
          },
          "required": ["fullName", "roleTitle", "email", "phone", "telegramUsername", "confidence"],
          "additionalProperties": false
        }
      }
    },
    "required": ["brandName", "legalName", "innTaxId", "websiteUrl", "country", "primaryCategory", "skuCount", "estimatedGsmRange", "contacts"],
    "additionalProperties": false
  }
}
```

---

### 2.2 Agent 2: Semantic Vector Matcher (`text-embedding-3-small` + `pgvector`)
* **Role:** Computes the cosine similarity between the prospect's product offerings and the factory's active product lines.

#### Matching Pipeline:
1. The prospect's product description is embedded:
   $$\vec{v}_{\text{prospect}} = \text{Embedding}(\text{"Women's heavyweight oversize cotton T-shirt, 200 GSM, dropped shoulders"})$$
2. Execute Cosine Distance query against `products` table in PostgreSQL:
```sql
SELECT id, name, fabric_type, gsm, base_price_usd,
       1 - (embedding <=> $1) AS similarity_score
FROM products
WHERE organization_id = $2
ORDER BY embedding <=> $1
LIMIT 3;
```
3. If $\text{similarity\_score} \ge 0.78$, mark as a high-affinity product match.

---

### 2.3 Agent 3: Qualification & Hybrid Scoring Engine (`gpt-4o`)
* **Role:** Evaluates business viability, manufacturing fit, and potential order volume.

#### System Prompt:
```text
You are a Senior B2B Sales Director for a high-volume textile and garment manufacturing factory in Uzbekistan.
Analyze the provided company profile, their marketplace volume metrics, and the matched factory product capabilities.

Evaluate on a scale of 0 to 100:
1. Product Alignment: How well does their catalog fit our cotton knitting, dyeing, and sewing lines?
2. Volume & Repeat Potential: Based on their sales volume, reviews, and SKU depth, can they order 1,000–10,000 pcs per batch?
3. Sourcing Need: Are they likely relying on expensive domestic intermediaries or looking for direct OEM factory margins?

Return the integer score (0-100), qualification badge (HOT/HIGH/MEDIUM/LOW), and a concise 2-sentence rationale.
```

---

### 2.4 Agent 4: Contextual Cold Outreach Drafter (`gpt-4o`)
* **Role:** Generates hyper-personalized cold outreach messages that read like an experienced human sales executive.

#### Rules for High-Conversion B2B Outreach:
1. **Never send a generic template:** Always reference the prospect's specific best-selling product or brand milestone.
2. **Clear Value Hook:** State exactly how the factory can improve their margins (e.g. *"reduce unit cost by 18–22% while guaranteeing 100% combed cotton quality"*).
3. **Low-Friction Call-to-Action (CTA):** Ask for permission to send a 1-page price comparison or free sample swatches (never ask for a large immediate purchase).
4. **Language Appropriateness:** Native, highly professional business Russian (or English for global accounts).

---

### 2.5 Agent 5: Inbound Reply Intent Classifier (`gpt-4o-mini`)
* **Role:** Analyzes inbound responses to categorize intent and trigger automated CRM actions.

#### Intent Classification Matrix:
| Intent Tag | Definition | Automated Next Action |
| :--- | :--- | :--- |
| `PRICE_REQUEST` | Prospect asks for price tiers or unit cost calculations. | Lead status $\rightarrow$ `PRICE_SENT`, generate draft quotation proposal. |
| `CATALOG_REQUEST` | Prospect asks for factory digital PDF catalog. | Attach digital PDF catalog and suggest sample order. |
| `SAMPLE_REQUEST` | Prospect asks for physical fabric swatches / test shirts. | Lead status $\rightarrow$ `SAMPLE_REQUESTED`, alert Sales Manager. |
| `OBJECTION_PRICE` | Prospect states our price is too high. | Suggest alternative fabric weights (e.g. 160 GSM vs 200 GSM) or higher MOQ tier. |
| `NOT_INTERESTED` | Prospect clearly declines collaboration. | Lead status $\rightarrow$ `LOST`, schedule polite re-engagement in 60 days. |

---

## 3. Safety Guardrails & Token Cost Optimization

### 3.1 Principle of Least Privilege
The autonomous AI agents are restricted to **Read-Only / Draft-Only** operations:
* ❌ AI cannot delete leads or change factory configuration.
* ❌ AI cannot dispatch outbound messages without explicit operator approval (`approval_state = PENDING_APPROVAL`).
* ❌ AI cannot agree to binding legal terms or non-standard price discounts.

### 3.2 Token Cost Management & Optimization
1. **Model Tiering:** Use `gpt-4o-mini` for heavy batch parsing and intent classification ($90\%$ cheaper than `gpt-4o`), reserving `gpt-4o` solely for lead scoring and final copywriting.
2. **Prompt Caching:** Static system prompts and factory background context are placed at the beginning of API requests to leverage OpenAI's automatic prompt caching (up to 50% discount).
3. **Estimated Cost per Lead:**
   * Extraction: ~500 tokens (`gpt-4o-mini`) $\approx \$0.00015$
   * Vector Embedding: ~100 tokens (`text-embedding-3-small`) $\approx \$0.000002$
   * Qualification & Scoring: ~800 tokens (`gpt-4o`) $\approx \$0.0035$
   * Outreach Copywriting: ~600 tokens (`gpt-4o`) $\approx \$0.0028$
   * **Total AI Cost per Qualified Lead:** $\approx \mathbf{\$0.0065}$ (less than 1 US cent per lead).

---
*End of AI Agent Pipeline Document.*
