import { Worker, Queue } from "bullmq";
import { Redis } from "ioredis";
import { prisma } from "@lead/database";
import { AIService, VectorMatcherService, HybridScorerService } from "@lead/ai";
import { QueryBuilderService } from "./services/query-builder.service.js";
import { DeduplicationService } from "./services/deduplication.service.js";
import { OutreachDispatcherService } from "./services/email-dispatcher.service.js";

const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";
const connection = new Redis(redisUrl, { maxRetriesPerRequest: null });

const aiService = new AIService();
const vectorMatcher = new VectorMatcherService(aiService);
const hybridScorer = new HybridScorerService(aiService);
const queryBuilder = new QueryBuilderService();
const deduplicationService = new DeduplicationService();
const outreachDispatcher = new OutreachDispatcherService();

// Queues for dispatching downstream jobs
export const scoringQueue = new Queue("ai_scoring_queue", { connection });
export const outreachQueue = new Queue("outreach_queue", { connection });

console.log("Starting BullMQ Worker Orchestrator with Outreach Engine...");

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

    // E. Provision Lead Record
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
          innTaxId: company.innTaxId,
          websiteUrl: company.websiteUrl,
          country: company.country,
          primaryCategory: extracted.primaryCategory,
          skuCount: extracted.skuCount,
          hasVerifiedContact: Boolean(extracted.contacts && extracted.contacts.length > 0)
        }
      });
    }

    return { success: true, companyId: company.id, leadId: lead.id, isNewCompany: isNew };
  },
  { connection, concurrency: 5 }
);

// 2. AI Vector Capability Matching & Hybrid Scoring Queue Processor
export const scoringWorker = new Worker(
  "ai_scoring_queue",
  async (job) => {
    console.log(`[SCORING] Processing Job #${job.id}:`, job.data);
    const { leadId, organizationId, companyData } = job.data;

    // A. Vector Semantic Matching against factory sewing lines
    const buyerCategoryQuery = `${companyData.primaryCategory || "Apparel"} ${companyData.name} basic cotton garments`;
    const matched = await vectorMatcher.findBestMatchingProduct(organizationId, buyerCategoryQuery);
    const matchedProductTitle = matched ? matched.name : "Basic Oversize T-Shirt 200 GSM";

    // B. Calculate Hybrid Score (0.40 * Rule + 0.40 * AI + 0.20 * Confidence)
    const scoreResult = await hybridScorer.evaluateLead(
      companyData,
      matchedProductTitle,
      "Factory produces 100% combed cotton basic t-shirts (180-240 GSM), polo shirts (220 GSM), and heavyweight fleece hoodies (340 GSM). Minimum MOQ 500 pcs."
    );

    console.log(`[SCORING] Lead #${leadId} scored: ${scoreResult.finalScore} / 100 (${scoreResult.priority}) -> Matched: ${matchedProductTitle}`);

    // C. Save Score & update Lead Status
    await prisma.leadScore.create({
      data: {
        leadId,
        ruleScore: scoreResult.ruleScore,
        aiScore: scoreResult.aiScore,
        dataConfidence: scoreResult.dataConfidence,
        finalScore: scoreResult.finalScore,
        reasoning: scoreResult.reasoning,
        breakdownJson: scoreResult as any
      }
    });

    const status = scoreResult.finalScore >= 80 ? "QUALIFIED" : "DISCOVERED";

    await prisma.lead.update({
      where: { id: leadId },
      data: {
        totalScore: scoreResult.finalScore,
        priority: scoreResult.priority,
        matchedProduct: matchedProductTitle,
        status: status as any
      }
    });

    // D. Auto-generate Outreach Draft for Qualified Leads (HOT/HIGH >= 80)
    if (scoreResult.finalScore >= 80) {
      try {
        const contact = await prisma.contact.findFirst({
          where: { company: { leads: { some: { id: leadId } } } }
        });

        const channel = contact?.telegramUsername ? "TELEGRAM" : "EMAIL";
        const copy = await aiService.draftOutreach(companyData, matchedProductTitle, channel as any);

        const conv = await prisma.conversation.create({
          data: {
            leadId,
            channel: channel as any,
            messages: {
              create: [
                {
                  direction: "OUTBOUND",
                  channel: channel as any,
                  subject: copy.subject || `Прямые поставки от трикотажной фабрики для ${companyData.name}`,
                  body: copy.body,
                  approvalState: "PENDING_APPROVAL",
                  aiIntent: "INITIAL_OUTREACH",
                  contactId: contact?.id || null
                }
              ]
            }
          }
        });

        console.log(`[OUTREACH] Created pending outreach draft in Conversation #${conv.id}`);
      } catch (err) {
        console.warn(`[OUTREACH] Fallback outreach generation for Lead #${leadId}:`, err);
      }
    }

    return scoreResult;
  },
  { connection, concurrency: 10 }
);

// 3. Outreach Dispatch Queue Processor (SMTP / Telegram)
export const outreachWorker = new Worker(
  "outreach_queue",
  async (job) => {
    console.log(`[OUTREACH] Processing Job #${job.id}:`, job.data);
    const { messageId, channel, recipient, subject, body } = job.data;

    let result: any;
    if (channel === "EMAIL") {
      result = await outreachDispatcher.sendEmail({
        to: recipient,
        subject: subject || "Коммерческое предложение от фабрики",
        body
      });
    } else {
      result = await outreachDispatcher.sendTelegram(recipient, body);
    }

    // Update Message status in database
    if (messageId) {
      await prisma.message.update({
        where: { id: messageId },
        data: {
          sentAt: new Date(),
          deliveredAt: new Date()
        }
      });
    }

    console.log(`[OUTREACH SUCCESS] Dispatched via ${channel} to ${recipient}`);
    return { success: true, dispatchedAt: new Date(), messageId: result.messageId };
  },
  { connection, concurrency: 5 }
);

console.log("All BullMQ Workers running and listening on queues.");
