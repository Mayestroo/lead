import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateQuotationDto } from "@lead/shared";

export interface SampleOrderInput {
  leadId: string;
  courierName: string;
  trackingCode?: string;
  shippingAddress: string;
}

@Injectable()
export class QuotationsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateQuotationDto, organizationId: string) {
    const lead = await this.prisma.client.lead.findFirst({
      where: { id: dto.leadId, organizationId },
      include: { company: true, organization: true }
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
        currency: dto.currency || "USD",
        deliveryTerms: dto.deliveryTerms || "FCA Tashkent, Uzbekistan",
        totalAmount,
        validUntil,
        status: "SENT",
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

    // Automatically transition lead status to PRICE_SENT
    await this.prisma.client.lead.update({
      where: { id: lead.id },
      data: { status: "PRICE_SENT" }
    });

    return quotation;
  }

  async getQuotationHtml(id: string, organizationId: string): Promise<string> {
    const quotation = await this.prisma.client.quotation.findFirst({
      where: {
        id,
        lead: { organizationId }
      },
      include: {
        lead: {
          include: { company: true, organization: true }
        },
        items: {
          include: { product: true }
        }
      }
    });

    if (!quotation) {
      throw new NotFoundException("Quotation not found");
    }

    const org = quotation.lead.organization;
    const company = quotation.lead.company;

    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Commercial Offer ${quotation.quotationNumber}</title>
  <style>
    body { font-family: 'Helvetica Neue', Arial, sans-serif; color: #1e293b; padding: 40px; }
    .header { border-bottom: 2px solid #3b82f6; padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between; }
    .title { font-size: 24px; font-weight: bold; color: #1e3a8a; }
    .meta { font-size: 12px; color: #64748b; }
    table { width: 100%; border-collapse: collapse; margin-top: 20px; margin-bottom: 30px; }
    th { background: #f1f5f9; text-align: left; padding: 12px; font-size: 12px; border-bottom: 1px solid #cbd5e1; }
    td { padding: 12px; font-size: 13px; border-bottom: 1px solid #e2e8f0; }
    .total-box { text-align: right; font-size: 16px; font-weight: bold; margin-top: 20px; }
    .terms { background: #f8fafc; padding: 15px; border-radius: 8px; font-size: 12px; color: #475569; margin-top: 30px; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="title">${org.name}</div>
      <div class="meta">Textile & Garment Manufacturing · Tashkent, Uzbekistan</div>
    </div>
    <div style="text-align: right;">
      <div style="font-size: 18px; font-weight: bold;">COMMERCIAL PROPOSAL</div>
      <div class="meta">Offer #: <strong>${quotation.quotationNumber}</strong></div>
      <div class="meta">Date: ${quotation.createdAt.toLocaleDateString()}</div>
      <div class="meta">Valid Until: ${quotation.validUntil.toLocaleDateString()}</div>
    </div>
  </div>

  <div style="margin-bottom: 20px; font-size: 13px;">
    <strong>Buyer / Client:</strong> ${company.name} (${company.legalName || "Wholesale Buyer"})<br>
    <strong>Country:</strong> ${company.country} · ${company.city || "CIS"}
  </div>

  <table>
    <thead>
      <tr>
        <th>Item / Garment Specification</th>
        <th>Fabric / GSM</th>
        <th>Quantity (pcs)</th>
        <th>Unit Price (${quotation.currency})</th>
        <th>Total Amount</th>
      </tr>
    </thead>
    <tbody>
      ${quotation.items.map(item => `
        <tr>
          <td><strong>${item.product.name}</strong></td>
          <td>${item.product.fabricType} · ${item.product.gsm} GSM</td>
          <td>${item.quantity.toLocaleString()}</td>
          <td>$${Number(item.unitPrice).toFixed(2)}</td>
          <td><strong>$${Number(item.totalPrice).toFixed(2)}</strong></td>
        </tr>
      `).join("")}
    </tbody>
  </table>

  <div class="total-box">
    Grand Total (${quotation.deliveryTerms}): <span style="color: #2563eb; font-size: 20px;">$${Number(quotation.totalAmount).toLocaleString()} ${quotation.currency}</span>
  </div>

  <div class="terms">
    <strong>Terms & Commercial Conditions:</strong><br>
    • Delivery Terms: ${quotation.deliveryTerms}<br>
    • Payment Terms: 50% Prepayment, 50% against Bill of Lading (FCA Warehouse Tashkent)<br>
    • Production Lead Time: 18-24 business days from fabric dyeing approval<br>
    • Packaging: Individual Polybag + 5-layer Corrugated Master Carton
  </div>
</body>
</html>
    `.trim();
  }

  async createSampleOrder(input: SampleOrderInput, organizationId: string) {
    const lead = await this.prisma.client.lead.findFirst({
      where: { id: input.leadId, organizationId }
    });

    if (!lead) {
      throw new NotFoundException("Lead not found");
    }

    const sample = await this.prisma.client.sampleOrder.create({
      data: {
        leadId: lead.id,
        courierName: input.courierName,
        trackingCode: input.trackingCode || `CDEK-${Date.now().toString().slice(-8)}`,
        shippingAddress: input.shippingAddress,
        status: "SHIPPED"
      }
    });

    // Update lead status to SAMPLE_SHIPPED
    await this.prisma.client.lead.update({
      where: { id: lead.id },
      data: { status: "SAMPLE_SHIPPED" }
    });

    return sample;
  }
}
