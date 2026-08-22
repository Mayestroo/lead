import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateQuotationDto } from "@lead/shared";

@Injectable()
export class QuotationsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateQuotationDto, organizationId: string) {
    const lead = await this.prisma.client.lead.findFirst({
      where: { id: dto.leadId, organizationId }
    });

    if (!lead) {
      throw new NotFoundException("Lead not found");
    }

    const totalAmount = dto.items.reduce((acc, curr) => acc + (curr.quantity * curr.unitPrice), 0);
    const quotationNumber = `QUO-${Date.now().toString().slice(-6)}`;
    const validUntil = new Date(Date.now() + (dto.validDays * 24 * 60 * 60 * 1000));

    const quotation = await this.prisma.client.quotation.create({
      data: {
        leadId: lead.id,
        quotationNumber,
        currency: dto.currency,
        deliveryTerms: dto.deliveryTerms,
        totalAmount,
        validUntil,
        status: "DRAFT",
        items: {
          create: dto.items.map(item => ({
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            totalPrice: item.quantity * item.unitPrice
          }))
        }
      },
      include: {
        items: { include: { product: true } }
      }
    });

    // Update lead status to PRICE_SENT
    await this.prisma.client.lead.update({
      where: { id: lead.id },
      data: { status: "PRICE_SENT" }
    });

    return quotation;
  }
}
