import { Injectable, Logger } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { AIService } from "@lead/ai";

export interface MetaWebhookPayload {
  object: string;
  entry: Array<{
    id: string;
    changes: Array<{
      value: {
        messaging_product: string;
        metadata: {
          display_phone_number: string;
          phone_number_id: string;
        };
        contacts?: Array<{
          profile: { name: string };
          wa_id: string;
        }>;
        messages?: Array<{
          from: string;
          id: string;
          timestamp: string;
          type: "text" | "interactive" | "image" | "document";
          text?: { body: string };
          interactive?: {
            type: "button_reply" | "list_reply";
            button_reply?: { id: string; title: string };
          };
        }>;
        statuses?: Array<{
          id: string;
          status: "sent" | "delivered" | "read" | "failed";
          timestamp: string;
          recipient_id: string;
        }>;
      };
      field: string;
    }>;
  }>;
}

@Injectable()
export class WhatsAppWebhookService {
  private readonly logger = new Logger(WhatsAppWebhookService.name);
  private aiService = new AIService();

  constructor(private readonly prisma: PrismaService) {}

  verifyWebhook(mode: string, token: string, challenge: string): string | null {
    const expectedToken = process.env.WHATSAPP_VERIFY_TOKEN || "lead_ai_webhook_secret_token";
    if (mode === "subscribe" && token === expectedToken) {
      this.logger.log("[WHATSAPP WEBHOOK] Handshake verified successfully");
      return challenge;
    }
    this.logger.warn("[WHATSAPP WEBHOOK] Invalid verify token");
    return null;
  }

  async processIncomingPayload(payload: MetaWebhookPayload): Promise<void> {
    if (payload.object !== "whatsapp_business_account") return;

    for (const entry of payload.entry) {
      for (const change of entry.changes) {
        const value = change.value;

        // 1. Handle Status Updates (sent, delivered, read)
        if (value.statuses && value.statuses.length > 0) {
          for (const status of value.statuses) {
            this.logger.log(`[WHATSAPP STATUS] Message ${status.id} -> ${status.status.toUpperCase()}`);
            // In production, update message delivery record by external ID
          }
        }

        // 2. Handle Inbound Messages & Interactive Button Replies
        if (value.messages && value.messages.length > 0) {
          const contact = value.contacts?.[0];
          const senderPhone = contact?.wa_id;
          const senderName = contact?.profile?.name || "WhatsApp Buyer";

          for (const msg of value.messages) {
            await this.handleSingleMessage(senderPhone, senderName, msg);
          }
        }
      }
    }
  }

  private async handleSingleMessage(
    senderPhone: string | undefined,
    senderName: string,
    msg: any
  ): Promise<void> {
    this.logger.log(`[WHATSAPP INBOUND] Received from +${senderPhone} (Type: ${msg.type})`);

    // Match or create lead by contact phone number
    const contact = await this.prisma.client.contact.findFirst({
      where: {
        OR: [
          { phone: { contains: senderPhone?.slice(-9) } },
          { telegramUsername: senderPhone }
        ]
      },
      include: {
        company: {
          include: { leads: true }
        }
      }
    });

    let lead = contact?.company?.leads?.[0];

    // Handle Quick-Reply CTA Buttons
    if (msg.type === "interactive" && msg.interactive?.button_reply) {
      const buttonId = msg.interactive.button_reply.id;
      const buttonTitle = msg.interactive.button_reply.title;

      this.logger.log(`[WHATSAPP CTA CLICKED] Button: "${buttonTitle}" (Payload: ${buttonId})`);

      if (lead) {
        if (buttonId === "REQUEST_SWATCH") {
          await this.prisma.client.lead.update({
            where: { id: lead.id },
            data: { status: "SAMPLE_REQUESTED" }
          });
          this.logger.log(`[DEAL TRANSITION] Lead #${lead.id} moved to SAMPLE_REQUESTED`);
        } else if (buttonId === "VIEW_PRICELIST") {
          await this.prisma.client.lead.update({
            where: { id: lead.id },
            data: { status: "PRICE_SENT" }
          });
          this.logger.log(`[DEAL TRANSITION] Lead #${lead.id} moved to PRICE_SENT`);
        } else {
          await this.prisma.client.lead.update({
            where: { id: lead.id },
            data: { status: "REPLIED" }
          });
        }
      }
      return;
    }

    // Handle Standard Text Inbound Messages
    if (msg.type === "text" && msg.text?.body) {
      const textBody = msg.text.body;
      const classified = await this.aiService.classifyInboundReply(textBody);

      this.logger.log(`[WHATSAPP AI INTENT] "${textBody}" -> Intent: ${classified.intent} (${classified.sentiment})`);

      if (lead) {
        let conversation = await this.prisma.client.conversation.findFirst({
          where: { leadId: lead.id }
        });

        if (!conversation) {
          conversation = await this.prisma.client.conversation.create({
            data: {
              leadId: lead.id,
              channel: "WHATSAPP"
            }
          });
        }

        await this.prisma.client.message.create({
          data: {
            conversationId: conversation.id,
            direction: "INBOUND",
            channel: "WHATSAPP",
            body: textBody,
            aiIntent: classified.intent,
            aiSentiment: classified.sentiment,
            approvalState: "APPROVED",
            deliveredAt: new Date()
          }
        });

        // Update lead status
        let nextStatus: any = "REPLIED";
        if (classified.intent === "PRICE_REQUEST") nextStatus = "PRICE_SENT";
        if (classified.intent === "SAMPLE_REQUEST") nextStatus = "SAMPLE_REQUESTED";
        if (classified.intent === "NOT_INTERESTED") nextStatus = "LOST";

        await this.prisma.client.lead.update({
          where: { id: lead.id },
          data: { status: nextStatus }
        });
      }
    }
  }
}
