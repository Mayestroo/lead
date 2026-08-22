import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { UpdateLeadStatusDto } from "@lead/shared";
import { AIService } from "@lead/ai";

export interface InboundReplyDto {
  leadId: string;
  channel: "EMAIL" | "TELEGRAM" | "WHATSAPP";
  messageText: string;
  senderName?: string;
}

@Injectable()
export class LeadsService {
  private aiService = new AIService();

  constructor(private readonly prisma: PrismaService) {}

  async findAll(organizationId: string, campaignId?: string, status?: string, minScore?: number) {
    const where: any = { organizationId };

    if (campaignId) {
      where.campaignId = campaignId;
    }

    if (status) {
      where.status = status;
    }

    if (minScore) {
      where.totalScore = { gte: Number(minScore) };
    }

    return this.prisma.client.lead.findMany({
      where,
      include: {
        company: {
          include: {
            contacts: true,
            sourceRecords: true
          }
        },
        scores: {
          orderBy: { evaluatedAt: "desc" },
          take: 1
        },
        conversations: {
          include: {
            messages: {
              orderBy: { createdAt: "desc" },
              take: 5
            }
          }
        }
      },
      orderBy: { totalScore: "desc" }
    });
  }

  async findOne(id: string, organizationId: string) {
    const lead = await this.prisma.client.lead.findFirst({
      where: { id, organizationId },
      include: {
        company: {
          include: {
            contacts: true,
            sourceRecords: true
          }
        },
        scores: {
          orderBy: { evaluatedAt: "desc" }
        },
        conversations: {
          include: {
            messages: {
              orderBy: { createdAt: "asc" }
            }
          }
        },
        quotations: {
          include: { items: { include: { product: true } } }
        },
        sampleOrders: true
      }
    });

    if (!lead) {
      throw new NotFoundException("Lead not found");
    }

    return lead;
  }

  async updateStatus(id: string, dto: UpdateLeadStatusDto, organizationId: string) {
    const lead = await this.prisma.client.lead.findFirst({
      where: { id, organizationId }
    });

    if (!lead) {
      throw new NotFoundException("Lead not found");
    }

    return this.prisma.client.lead.update({
      where: { id },
      data: {
        status: dto.status as any,
        notes: dto.notes ? dto.notes : lead.notes
      }
    });
  }

  /**
   * Processes an incoming response from a buyer, classifies intent, and creates suggested reply draft.
   */
  async handleInboundReply(dto: InboundReplyDto, organizationId: string) {
    const lead = await this.prisma.client.lead.findFirst({
      where: { id: dto.leadId, organizationId },
      include: { company: true }
    });

    if (!lead) {
      throw new NotFoundException("Lead not found");
    }

    // 1. AI Intent Classification
    const classified = await this.aiService.classifyInboundReply(dto.messageText);

    // 2. Map Intent to Next Lead Status
    let nextStatus: any = "REPLIED";
    if (classified.intent === "PRICE_REQUEST") nextStatus = "PRICE_SENT";
    if (classified.intent === "SAMPLE_REQUEST") nextStatus = "SAMPLE_REQUESTED";
    if (classified.intent === "NOT_INTERESTED") nextStatus = "LOST";

    // 3. Record Inbound Message
    let conversation = await this.prisma.client.conversation.findFirst({
      where: { leadId: lead.id }
    });

    if (!conversation) {
      conversation = await this.prisma.client.conversation.create({
        data: {
          leadId: lead.id,
          channel: dto.channel
        }
      });
    }

    const inboundMsg = await this.prisma.client.message.create({
      data: {
        conversationId: conversation.id,
        direction: "INBOUND",
        channel: dto.channel,
        body: dto.messageText,
        aiIntent: classified.intent,
        aiSentiment: classified.sentiment,
        approvalState: "APPROVED",
        deliveredAt: new Date()
      }
    });

    // 4. Update Lead Status
    await this.prisma.client.lead.update({
      where: { id: lead.id },
      data: { status: nextStatus }
    });

    return {
      inboundMessageId: inboundMsg.id,
      classifiedIntent: classified.intent,
      sentiment: classified.sentiment,
      suggestedAction: classified.suggestedAction,
      suggestedReplyDraft: classified.proposedReplyDraft
    };
  }
}
