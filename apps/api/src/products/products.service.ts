import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(organizationId: string) {
    return this.prisma.client.product.findMany({
      where: { organizationId },
      include: { variants: true },
      orderBy: { createdAt: "desc" }
    });
  }

  async findOne(id: string, organizationId: string) {
    return this.prisma.client.product.findFirst({
      where: { id, organizationId },
      include: { variants: true }
    });
  }
}
