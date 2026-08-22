import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { UpdateLeadStatusDto } from "@lead/shared";

@Injectable()
export class LeadsService {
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
}
