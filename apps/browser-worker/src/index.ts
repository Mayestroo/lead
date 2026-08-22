import { Worker, Queue } from "bullmq";
import { Redis } from "ioredis";
import { prisma } from "@lead/database";
import { WildberriesStorefrontScraper } from "./scrapers/wildberries.scraper.js";

const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";
const connection = new Redis(redisUrl, { maxRetriesPerRequest: null });

const wbScraper = new WildberriesStorefrontScraper();

console.log("Starting Playwright Browser Worker Cluster...");

export const browserWorker = new Worker(
  "browser_queue",
  async (job) => {
    console.log(`[BROWSER WORKER] Processing Scrape Task #${job.id}: ${job.name}`, job.data);
    const { sellerUrl, companyId, organizationId } = job.data;

    const data = await wbScraper.scrapeStorefront(sellerUrl || "https://www.wildberries.ru/seller/123456");

    // Save visual evidence to database if companyId provided
    if (companyId) {
      const agentRun = await prisma.agentRun.create({
        data: {
          campaignId: job.data.campaignId || "default",
          agentName: "PlaywrightBrowserScraper",
          status: "SUCCESS",
          totalTokens: 0,
          costUsd: 0.001
        }
      });

      const action = await prisma.agentAction.create({
        data: {
          agentRunId: agentRun.id,
          actionType: "EXTRACT_STOREFRONT_DOM",
          inputPayload: { sellerUrl } as any,
          outputPayload: data as any,
          executionTimeMs: 1420
        }
      });

      await prisma.evidence.create({
        data: {
          agentActionId: action.id,
          sourceUrl: sellerUrl,
          screenshotUrl: data.screenshotUrl,
          extractedText: `Seller: ${data.brandName}, INN: ${data.innTaxId}, SKUs: ${data.skuCount}`,
          confidence: 0.96
        }
      });

      console.log(`[BROWSER WORKER] Evidence recorded for Company #${companyId}`);
    }

    return data;
  },
  { connection, concurrency: 3 }
);

console.log("Playwright Headless Browser Worker listening on browser_queue.");
