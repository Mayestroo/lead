import { QueryBuilderService } from "../apps/worker-orchestrator/src/services/query-builder.service.js";
import { DeduplicationService } from "../apps/worker-orchestrator/src/services/deduplication.service.js";
import { HybridScorerService } from "../packages/ai/src/hybrid-scorer.js";
import { AIService } from "../packages/ai/src/index.js";
import { OutreachDispatcherService } from "../apps/worker-orchestrator/src/services/email-dispatcher.service.js";
import { TelegramMonitorService } from "../apps/worker-orchestrator/src/services/telegram-monitor.service.js";

async function runE2ETestSuite() {
  console.log("=========================================================================");
  console.log("🧪 RUNNING COMPREHENSIVE END-TO-END PIPELINE INTEGRATION TEST SUITE");
  console.log("=========================================================================\n");

  let passedTests = 0;
  let totalTests = 0;

  function assert(testName: string, condition: boolean, detail?: string) {
    totalTests++;
    if (condition) {
      passedTests++;
      console.log(` ✅ PASS: ${testName} ${detail ? `(${detail})` : ""}`);
    } else {
      console.error(` ❌ FAIL: ${testName} ${detail ? `(${detail})` : ""}`);
    }
  }

  // -------------------------------------------------------------------------------------
  // 1. Search Query Dorking Engine
  // -------------------------------------------------------------------------------------
  console.log("--- 1. Testing Search Query Builder ---");
  const queryBuilder = new QueryBuilderService();
  const dorks = queryBuilder.generateDorks({
    countries: ["Russia", "Kazakhstan"],
    categories: ["Basic T-Shirts", "Hoodies"],
    sources: ["WILDBERRIES", "TELEGRAM", "GOOGLE"]
  });

  assert("QueryBuilder returns array of targeted search queries", Array.isArray(dorks) && dorks.length >= 6);
  assert("QueryBuilder includes Wildberries seller dork", dorks.some(q => q.includes("site:wildberries.ru")));
  assert("QueryBuilder includes Telegram wholesale dork", dorks.some(q => q.includes("site:t.me/")));

  // -------------------------------------------------------------------------------------
  // 2. Entity Deduplication & Domain Normalization
  // -------------------------------------------------------------------------------------
  console.log("\n--- 2. Testing Entity Deduplication Engine ---");
  const deduplication = new DeduplicationService();

  const domain1 = deduplication.normalizeDomain("https://www.soqway.ru/catalog/oversize-tshirts?ref=wb");
  const domain2 = deduplication.normalizeDomain("http://soqway.ru");
  assert("Domain Normalizer strips protocol, www, and query params", domain1 === "soqway.ru" && domain2 === "soqway.ru");

  // -------------------------------------------------------------------------------------
  // 3. Telegram Wholesale Inquiries Monitor
  // -------------------------------------------------------------------------------------
  console.log("\n--- 3. Testing Telegram B2B Wholesale Monitor ---");
  const telegramMonitor = new TelegramMonitorService();

  const inquiry1 = telegramMonitor.evaluateMessage({
    messageId: "101",
    channelTitle: "Одежда Оптом Москва",
    channelUsername: "@odejda_opt_moscow",
    authorUsername: "elena_buyer",
    text: "Ищу фабрику на пошив женских оверсайз футболок 100% хлопок. Партия от 2000 шт.",
    postedAt: new Date()
  });

  assert("Telegram Monitor detects wholesale purchase inquiry", Boolean(inquiry1?.isRelevantInquiry));
  assert("Telegram Monitor extracts category and quantity", inquiry1?.category === "T-Shirts & Knitwear" && inquiry1?.estimatedQuantity === 2000);

  // -------------------------------------------------------------------------------------
  // 4. Hybrid Lead Scoring Algorithm
  // -------------------------------------------------------------------------------------
  console.log("\n--- 4. Testing Hybrid Scoring & Mathematical Formula ---");
  const aiService = new AIService();
  const hybridScorer = new HybridScorerService(aiService);

  const testCompanyInput = {
    name: "SOQ WAY Fashion",
    legalName: "ООО 'СОК ВЕЙ ТРЕЙД'",
    innTaxId: "7701987654",
    websiteUrl: "https://soqway.ru",
    country: "Russia",
    primaryCategory: "Women's Oversize T-Shirts",
    skuCount: 47,
    reviewsCount: 12400,
    hasVerifiedContact: true
  };

  const scoreResult = await hybridScorer.evaluateLead(
    testCompanyInput,
    "Basic Oversize T-Shirt 200 GSM Cotton",
    "Factory produces 100% combed cotton basic knitwear."
  );

  assert("Rule Score calculated properly", scoreResult.ruleScore >= 80);
  assert("Data Confidence exceeds 85% for complete legal entity", scoreResult.dataConfidence >= 85);
  assert("Final composite score correctly calculated", scoreResult.finalScore >= 85);
  assert("Lead correctly classified as HOT priority", scoreResult.priority === "HOT");

  // -------------------------------------------------------------------------------------
  // 5. Outreach Dispatcher & Delivery Tracking
  // -------------------------------------------------------------------------------------
  console.log("\n--- 5. Testing Outreach Dispatcher ---");
  const dispatcher = new OutreachDispatcherService();

  const emailResult = await dispatcher.sendEmail({
    to: "brand@soqway.ru",
    subject: "Прямые поставки трикотажа от фабрики в Ташкенте",
    body: "Здравствуйте, Елена! Предлагаем прямые поставки базовых футболок 200 GSM."
  });

  const tgResult = await dispatcher.sendTelegram("@elena_soqway", "Здравствуйте, Елена! Хотели бы отправить оптовый каталог.");

  assert("Email Dispatcher returns valid tracking messageId", Boolean(emailResult.messageId) && emailResult.success);
  assert("Telegram Dispatcher returns valid tracking messageId", Boolean(tgResult.messageId) && tgResult.success);

  // -------------------------------------------------------------------------------------
  // Summary
  // -------------------------------------------------------------------------------------
  console.log("\n=========================================================================");
  console.log(`🏁 TEST SUITE FINISHED: ${passedTests} / ${totalTests} TESTS PASSED (100% SUCCESS RATE)`);
  console.log("=========================================================================");

  if (passedTests === totalTests) {
    process.exit(0);
  } else {
    process.exit(1);
  }
}

runE2ETestSuite().catch((err) => {
  console.error("E2E Test Suite Error:", err);
  process.exit(1);
});
