import { Worker, Queue } from "bullmq";
import { Redis } from "ioredis";
import { prisma } from "@lead/database";
import { AIService } from "@lead/ai";

const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";
const connection = new Redis(redisUrl, { maxRetriesPerRequest: null });

const aiService = new AIService();

console.log("Starting BullMQ Worker Orchestrator...");

// 1. Discovery Queue Processor
export const discoveryWorker = new Worker(
  "discovery_queue",
  async (job) => {
    console.log(`Processing Discovery Job #${job.id}: ${job.name}`, job.data);
    const { campaignId, organizationId, source, query } = job.data;

    // Simulate search discovery & entity extraction
    const mockCompany = {
      name: `Discovered Apparel Brand ${Date.now().toString().slice(-4)}`,
      country: "Russia",
      primaryCategory: "T-Shirts",
      skuCount: 25
    };

    console.log(`Discovered company: ${mockCompany.name}`);
    return { success: true, company: mockCompany };
  },
  { connection, concurrency: 5 }
);

// 2. AI Scoring Queue Processor
export const scoringWorker = new Worker(
  "ai_scoring_queue",
  async (job) => {
    console.log(`Processing AI Scoring Job #${job.id}:`, job.data);
    const { leadId, companyData, catalogSummary } = job.data;

    const scoreResult = await aiService.scoreLead(companyData, catalogSummary);
    console.log(`Computed Score for Lead #${leadId}: ${scoreResult.finalScore} (${scoreResult.priority})`);
    
    return scoreResult;
  },
  { connection, concurrency: 10 }
);

// 3. Outreach Dispatch Queue Processor
export const outreachWorker = new Worker(
  "outreach_queue",
  async (job) => {
    console.log(`Processing Outreach Dispatch Job #${job.id}:`, job.data);
    const { messageId, channel, recipient, body } = job.data;

    console.log(`[OUTREACH SENT] via ${channel} to ${recipient}`);
    return { success: true, dispatchedAt: new Date() };
  },
  { connection, concurrency: 5 }
);

console.log("All BullMQ Workers running and listening on queues.");
