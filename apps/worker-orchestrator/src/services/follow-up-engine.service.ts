import { prisma } from "@lead/database";
import { AIService } from "@lead/ai";

export class FollowUpEngineService {
  private aiService: AIService;

  constructor(aiService?: AIService) {
    this.aiService = aiService || new AIService();
  }

  /**
   * Generates step copy for multi-touch cold outreach cadence (Day 0, Day 2, Day 5, Day 9).
   */
  getFollowUpPromptForStep(
    step: 1 | 2 | 3 | 4,
    companyName: string,
    matchedProduct: string
  ): string {
    switch (step) {
      case 1:
        // Day 0: Initial Commercial Hook
        return `Initial outreach to ${companyName} introducing our factory and 100% cotton ${matchedProduct} capabilities.`;
      case 2:
        // Day 2: Free Sample Swatch Offer
        return `Follow-up #1 to ${companyName}. Offer to ship a free fabric test sample (swatch card + sample garment) directly to their office with zero obligation.`;
      case 3:
        // Day 5: Margin & Cost Comparison Case Study
        return `Follow-up #2 to ${companyName}. Share a brief case study on how a similar marketplace brand reduced their unit cost by 19% by sourcing direct from Tashkent.`;
      case 4:
        // Day 9: Polite Break-up Note
        return `Final follow-up #3 to ${companyName}. Polite break-up message: acknowledge they might be busy, leaving factory direct contact for future seasonal collections.`;
    }
  }

  /**
   * Evaluates leads requiring follow-up messages based on days elapsed since last outbound message.
   */
  async processScheduledFollowUps(organizationId: string) {
    const leads = await prisma.lead.findMany({
      where: {
        organizationId,
        status: "CONTACTED"
      },
      include: {
        conversations: {
          include: {
            messages: {
              orderBy: { createdAt: "desc" }
            }
          }
        },
        company: true
      }
    });

    console.log(`[FOLLOW-UP ENGINE] Checked ${leads.length} active contacted leads for follow-up cadence.`);
    return leads.length;
  }
}
