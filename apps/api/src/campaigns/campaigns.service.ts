import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateCampaignDto } from "@lead/shared";

@Injectable()
export class CampaignsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(organizationId: string) {
    return this.prisma.client.campaign.findMany({
      where: { organizationId },
      include: {
        _count: {
          select: { leads: true, agentRuns: true }
        }
      },
      orderBy: { createdAt: "desc" }
    });
  }

  async findOne(id: string, organizationId: string) {
    return this.prisma.client.campaign.findFirst({
      where: { id, organizationId },
      include: {
        leads: {
          take: 10,
          orderBy: { totalScore: "desc" },
          include: { company: true }
        },
        _count: {
          select: { leads: true }
        }
      }
    });
  }

  async create(dto: CreateCampaignDto, organizationId: string) {
    return this.prisma.client.campaign.create({
      data: {
        organizationId,
        name: dto.name,
        targetCountries: dto.targetCountries,
        targetCategories: dto.targetCategories,
        targetSources: dto.targetSources,
        minLeadScore: dto.minLeadScore,
        dailyLimit: dto.dailyLimit,
        status: "ACTIVE"
      }
    });
  }

  async getStats(id: string, organizationId: string) {
    const leads = await this.prisma.client.lead.findMany({
      where: { campaignId: id, organizationId }
    });

    const totalLeads = leads.length;
    const hotLeads = leads.filter(l => l.priority === "HOT" || l.totalScore >= 90).length;
    const contacted = leads.filter(l => ["CONTACTED", "REPLIED", "PRICE_SENT", "WON"].includes(l.status)).length;
    const replied = leads.filter(l => ["REPLIED", "PRICE_SENT", "WON"].includes(l.status)).length;

    return {
      campaignId: id,
      metrics: {
        rawDiscovered: totalLeads * 3, // Mocked total discovered before filter
        deduplicatedCompanies: totalLeads,
        qualifiedHotLeads: hotLeads,
        approvedSent: contacted,
        repliesReceived: replied,
        conversionRate: totalLeads > 0 ? `${((replied / totalLeads) * 100).toFixed(1)}%` : "0%"
      }
    };
  }
}
