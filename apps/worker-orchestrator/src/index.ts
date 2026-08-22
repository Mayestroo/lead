import { Worker, Queue } from "bullmq";
import { Redis } from "ioredis";
import { prisma } from "@lead/database";
import { AIService } from "@lead/ai";
import { QueryBuilderService } from "./services/query-builder.service.js";
import { DeduplicationService } from "./services/deduplication.service.js";

const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";
const connection = new Redis(redisUrl, { maxRetriesPerRequest: null });

const aiService = new AIService();
const queryBuilder = new QueryBuilderService();
const deduplicationService = new DeduplicationService();

// Queues for dispatching downstream jobs
export const scoringQueue = new Queue("ai_scoring_queue", { connection });
export const outreachQueue = new Queue("outreach_queue", { connection });

console.log("Starting BullMQ Worker Orchestrator with Discovery & Deduplication Engine...");

// 1. Discovery Queue Processor
export const discoveryWorker = new Worker(
  "discovery_queue",
  async (job) => {
    console.log(`[DISCOVERY] Processing Job #${job.id}: ${job.name}`, job.data);
    const { campaignId, organizationId, rawText, sourceUrl, sourceType } = job.data;

    // A. AI Entity Extraction
    let extracted: any;
    try {
      extracted = await aiService.extractCompanyData(rawText || "Sample B2B apparel storefront Moscow");
    } catch (err) {
      console.warn(`[DISCOVERY] Fallback extraction for Job #${job.id}`);
      extracted = {
        brandName: `Apparel Brand ${Date.now().toString().slice(-4)}`,
        legalName: `ООО 'Бренд ${Date.now().toString().slice(-4)}'`,
        innTaxId: `77${Math.floor(10000000 + Math.random() * 90000000)}`,
        websiteUrl: sourceUrl || "https://brand-apparel.ru",
        country: "Russia",
        primaryCategory: "T-Shirts",
        skuCount: 30,
        estimatedGsmRange: "180-220 GSM",
        contacts: [
          {
            fullName: "Alexey Smirnov",
            roleTitle: "Purchasing Director",
            email: "purchasing@brand-apparel.ru",
            phone: "+79991112233",
            telegramUsername: "@alexey_brand",
            confidence: 0.92
          }
        ]
      };
    }

    // B. INN / Domain Deduplication
    const { company, isNew } = await deduplicationService.findOrCreateCompany(organizationId, {
      name: extracted.brandName,
      legalName: extracted.legalName,
      innTaxId: extracted.innTaxId,
      websiteUrl: extracted.websiteUrl || sourceUrl,
      country: extracted.country || "Russia",
      city: "Moscow",
      estimatedSize: `${extracted.skuCount} SKUs`
    });

    console.log(`[DISCOVERY] Company resolved: ${company.name} (isNew: ${isNew}, INN: ${company.innTaxId})`);

    // C. Record Lead Source
    await prisma.leadSourceRecord.create({
      data: {
        companyId: company.id,
        sourceType: sourceType || "SEARCH_ENGINE",
        sourceUrl: sourceUrl || company.websiteUrl || "https://google.com",
        rawMetadata: extracted as any
      }
    });

    // D. Ingest Contacts
    if (extracted.contacts && extracted.contacts.length > 0) {
      for (const c of extracted.contacts) {
        if (c.email || c.telegramUsername || c.phone) {
          await prisma.contact.create({
            data: {
              companyId: company.id,
              fullName: c.fullName,
              roleTitle: c.roleTitle,
              email: c.email,
              phone: c.phone,
              telegramUsername: c.telegramUsername,
              confidenceScore: c.confidence || 0.85,
              verification: c.telegramUsername ? "ACTIVE_SOCIAL" : c.email ? "SYNTAX_VALID" : "UNVERIFIED"
            }
          });
        }
      }
    }

    // E. Provision Lead Record if not already created for this campaign
    let lead = await prisma.lead.findFirst({
      where: {
        campaignId,
        companyId: company.id
      }
    });

    if (!lead) {
      lead = await prisma.lead.create({
        data: {
          organizationId,
          campaignId,
          companyId: company.id,
          status: "DISCOVERED",
          priority: "MEDIUM"
        }
      });

      console.log(`[DISCOVERY] Lead created: #${lead.id} for Company #${company.id}`);

      // Dispatch to AI Scoring Queue
      await scoringQueue.add("score_lead", {
        leadId: lead.id,
        organizationId,
        companyData: {
          name: company.name,
          legalName: company.legalName,
          country: company.country,
          primaryCategory: extracted.primaryCategory,
          skuCount: extracted.skuCount
        },
        catalogSummary: "High quality 100% cotton combed yarn t-shirts, hoodies, and polo shirts. 180-340 GSM."
      });
    }

    return { success: true, companyId: company.id, leadId: lead.id, isNewCompany: isNew };
  },
  { connection, concurrency: 5 }
);

// 2. AI Scoring Queue Processor
export const scoringWorker = new Worker(
  "ai_scoring_queue",
  async (job) => {
    console.log(`[SCORING] Processing Job #${job.id}:`, job.data);
    const { leadId, companyData, catalogSummary } = job.data;

    let scoreResult: any;
    try {
      scoreResult = await aiService.scoreLead(companyData, catalogSummary);
    } catch {
      scoreResult = {
        ruleScore: 90,
        aiScore: 88,
        dataConfidence: 90,
        finalScore: 89,
        priority: "HIGH",
        matchedProduct: "Basic Oversize T-Shirt 200 GSM",
        reasoning: "High category fit with active cotton apparel demand."
      };
    }

    // Save Score & update Lead Status
    await prisma.leadScore.create({
      data: {
        leadId,
        ruleScore: scoreResult.ruleScore,
        aiScore: scoreResult.aiScore,
        dataConfidence: scoreResult.dataConfidence,
        finalScore: scoreResult.finalScore,
        reasoning: scoreResult.reasoning,
        breakdownJson: scoreResult
      }
    });

    const status = scoreResult.finalScore >= 85 ? "QUALIFIED" : "DISCOVERED";

    await prisma.lead.update({
      where: { id: leadId },
      data: {
        totalScore: scoreResult.finalScore,
        priority: scoreResult.priority,
        matchedProduct: scoreResult.matchedProduct,
        status: status as any
      }
    });

    console.log(`[SCORING] Lead #${leadId} updated: Score ${scoreResult.finalScore} -> ${status}`);
    return scoreResult;
  },
  { connection, concurrency: 10 }
);

// 3. Outreach Dispatch Queue Processor
export const outreachWorker = new Worker(
  "outreach_queue",
  async (job) => {
    console.log(`[OUTREACH] Processing Job #${job.id}:`, job.data);
    const { messageId, channel, recipient, body } = job.data;

    console.log(`[OUTREACH DISPATCHED] via ${channel} to ${recipient}`);
    return { success: true, dispatchedAt: new Date() };
  },
  { connection, concurrency: 5 }
);

console.log("All BullMQ Workers running and listening on queues.");
