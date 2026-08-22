import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { ApproveOutreachDto } from "@lead/shared";

@Injectable()
export class OutreachService {
  constructor(private readonly prisma: PrismaService) {}

  async getPendingApproval(organizationId: string) {
    const messages = await this.prisma.client.message.findMany({
      where: {
        approvalState: "PENDING_APPROVAL",
        direction: "OUTBOUND",
        conversation: {
          lead: { organizationId }
        }
      },
      include: {
        contact: true,
        conversation: {
          include: {
            lead: {
              include: {
                company: true,
                scores: { take: 1, orderBy: { evaluatedAt: "desc" } }
              }
            }
          }
        }
      },
      orderBy: { createdAt: "desc" }
    });

    return {
      pendingCount: messages.length,
      drafts: messages.map(m => ({
        messageId: m.id,
        leadId: m.conversation.lead.id,
        companyName: m.conversation.lead.company.name,
        country: m.conversation.lead.company.country,
        matchedProduct: m.conversation.lead.matchedProduct,
        channel: m.channel,
        recipient: m.contact?.telegramUsername || m.contact?.email || m.contact?.phone || "Unknown",
        recipientName: m.contact?.fullName,
        recipientRole: m.contact?.roleTitle,
        subject: m.subject,
        body: m.body,
        leadScore: m.conversation.lead.totalScore,
        createdAt: m.createdAt
      }))
    };
  }

  async approveDraft(id: string, dto: ApproveOutreachDto, organizationId: string) {
    const message = await this.prisma.client.message.findFirst({
      where: {
        id,
        conversation: {
          lead: { organizationId }
        }
      },
      include: {
        conversation: { include: { lead: true } }
      }
    });

    if (!message) {
      throw new NotFoundException("Message draft not found");
    }

    const updated = await this.prisma.client.message.update({
      where: { id },
      data: {
        body: dto.editedBody ? dto.editedBody : message.body,
        channel: (dto.approvedChannel as any) || message.channel,
        approvalState: dto.editedBody ? "EDITED_AND_APPROVED" : "APPROVED",
        sentAt: new Date()
      }
    });

    // Update lead status to CONTACTED
    await this.prisma.client.lead.update({
      where: { id: message.conversation.lead.id },
      data: { status: "CONTACTED" }
    });

    return {
      messageId: updated.id,
      approvalState: updated.approvalState,
      dispatchedAt: updated.sentAt
    };
  }

  async rejectDraft(id: string, organizationId: string) {
    const message = await this.prisma.client.message.findFirst({
      where: {
        id,
        conversation: {
          lead: { organizationId }
        }
      }
    });

    if (!message) {
      throw new NotFoundException("Message draft not found");
    }

    return this.prisma.client.message.update({
      where: { id },
      data: {
        approvalState: "REJECTED"
      }
    });
  }
}
