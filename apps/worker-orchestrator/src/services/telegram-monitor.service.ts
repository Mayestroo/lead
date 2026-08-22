export interface TelegramWholesalePost {
  messageId: string;
  channelTitle: string;
  channelUsername: string;
  authorUsername?: string;
  authorFullName?: string;
  text: string;
  postedAt: Date;
}

export interface ExtractedBuyerInquiry {
  isRelevantInquiry: boolean;
  buyerName: string;
  telegramUsername?: string;
  category: string;
  estimatedQuantity?: number;
  rawText: string;
}

export class TelegramMonitorService {
  private targetKeywords = [
    "ищу фабрику",
    "ищем производство",
    "пошив футболок",
    "пошив худи",
    "пошив поло",
    "трикотаж оптом",
    "заказ на пошив",
    "требуется швейный цех",
    "отшив партии",
    "хлопок 100%",
    "купим оптом"
  ];

  /**
   * Evaluates if a public channel message contains a genuine wholesale purchase inquiry.
   */
  evaluateMessage(post: TelegramWholesalePost): ExtractedBuyerInquiry | null {
    const lowerText = post.text.toLowerCase();

    const isMatch = this.targetKeywords.some((kw) => lowerText.includes(kw));
    if (!isMatch) return null;

    // Detect category
    let category = "T-Shirts & Knitwear";
    if (lowerText.includes("худи") || lowerText.includes("hoodie") || lowerText.includes("толстовк")) {
      category = "Hoodies & Sweatshirts";
    } else if (lowerText.includes("поло") || lowerText.includes("polo")) {
      category = "Polo Shirts";
    }

    // Extract quantity if mentioned
    let estimatedQuantity: number | undefined;
    const qtyMatch = post.text.match(/(\d+[\s.,]?\d*)\s*(шт|ед|штук|pcs)/i);
    if (qtyMatch) {
      estimatedQuantity = parseInt(qtyMatch[1].replace(/\D/g, ""), 10);
    }

    return {
      isRelevantInquiry: true,
      buyerName: post.authorFullName || post.authorUsername || "Wholesale Buyer",
      telegramUsername: post.authorUsername ? `@${post.authorUsername.replace(/^@/, "")}` : undefined,
      category,
      estimatedQuantity: estimatedQuantity || 1000,
      rawText: post.text
    };
  }
}
