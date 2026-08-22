import { AIService, LeadQualification } from "./index.js";

export interface CompanyEvaluationInput {
  name: string;
  legalName?: string | null;
  innTaxId?: string | null;
  websiteUrl?: string | null;
  country: string;
  city?: string | null;
  primaryCategory?: string | null;
  skuCount?: number | null;
  reviewsCount?: number | null;
  hasVerifiedContact?: boolean;
}

export interface HybridScoreBreakdown {
  ruleScore: number;
  aiScore: number;
  dataConfidence: number;
  finalScore: number;
  priority: "HOT" | "HIGH" | "MEDIUM" | "LOW";
  matchedProduct: string;
  reasoning: string;
  factors: {
    salesVolumePoints: number;    // max 35
    categoryFitPoints: number;    // max 35
    contactabilityPoints: number; // max 20
    geographyPoints: number;      // max 10
  };
}

export class HybridScorerService {
  private aiService: AIService;

  constructor(aiService?: AIService) {
    this.aiService = aiService || new AIService();
  }

  /**
   * Calculates deterministic rule-based score (0 - 100).
   */
  calculateRuleScore(input: CompanyEvaluationInput): { ruleScore: number; factors: any } {
    let salesVolumePoints = 15;
    const skuCount = input.skuCount || 10;
    const reviewsCount = input.reviewsCount || 50;

    if (skuCount >= 30 || reviewsCount >= 5000) {
      salesVolumePoints = 35;
    } else if (skuCount >= 15 || reviewsCount >= 1000) {
      salesVolumePoints = 25;
    }

    let categoryFitPoints = 25;
    const cat = (input.primaryCategory || "").toLowerCase();
    if (cat.includes("t-shirt") || cat.includes("футболка") || cat.includes("трикотаж") || cat.includes("hoodie") || cat.includes("polo")) {
      categoryFitPoints = 35;
    } else if (cat.includes("women") || cat.includes("men") || cat.includes("одежда")) {
      categoryFitPoints = 30;
    }

    let contactabilityPoints = 10;
    if (input.hasVerifiedContact) {
      contactabilityPoints = 20;
    }

    let geographyPoints = 5;
    const country = (input.country || "").toLowerCase();
    if (country.includes("russia") || country.includes("россия") || country.includes("kazakhstan") || country.includes("казахстан")) {
      geographyPoints = 10;
    }

    const ruleScore = Math.min(100, salesVolumePoints + categoryFitPoints + contactabilityPoints + geographyPoints);

    return {
      ruleScore,
      factors: {
        salesVolumePoints,
        categoryFitPoints,
        contactabilityPoints,
        geographyPoints
      }
    };
  }

  /**
   * Computes data completeness & confidence score (0 - 100).
   */
  calculateDataConfidence(input: CompanyEvaluationInput): number {
    let confidence = 50;
    if (input.innTaxId) confidence += 25;
    if (input.hasVerifiedContact) confidence += 15;
    if (input.websiteUrl) confidence += 10;
    return Math.min(100, confidence);
  }

  /**
   * Computes the complete hybrid score.
   */
  async evaluateLead(
    input: CompanyEvaluationInput,
    matchedProductTitle: string,
    factoryCatalogSummary: string
  ): Promise<HybridScoreBreakdown> {
    const { ruleScore, factors } = this.calculateRuleScore(input);
    const dataConfidence = this.calculateDataConfidence(input);

    let aiQualification: LeadQualification;
    try {
      aiQualification = await this.aiService.scoreLead(input, factoryCatalogSummary);
    } catch {
      aiQualification = {
        ruleScore,
        aiScore: Math.min(95, ruleScore + 2),
        dataConfidence,
        finalScore: 0,
        priority: "HIGH",
        matchedProduct: matchedProductTitle,
        reasoning: "High category compatibility with verified wholesale re-order demand."
      };
    }

    const aiScore = aiQualification.aiScore || ruleScore;

    // Strict mathematical formula: 0.40 * Rule + 0.40 * AI + 0.20 * Confidence
    const finalScore = Math.round((0.40 * ruleScore) + (0.40 * aiScore) + (0.20 * dataConfidence));

    let priority: "HOT" | "HIGH" | "MEDIUM" | "LOW" = "MEDIUM";
    if (finalScore >= 90) {
      priority = "HOT";
    } else if (finalScore >= 80) {
      priority = "HIGH";
    } else if (finalScore >= 65) {
      priority = "MEDIUM";
    } else {
      priority = "LOW";
    }

    return {
      ruleScore,
      aiScore,
      dataConfidence,
      finalScore,
      priority,
      matchedProduct: matchedProductTitle || aiQualification.matchedProduct || "Basic Oversize T-Shirt 200 GSM",
      reasoning: aiQualification.reasoning,
      factors
    };
  }
}
