import { Controller, Post, Get, Body, Param, UseGuards, Request, Header } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { TenantGuard } from "../auth/tenant.guard";
import { QuotationsService, SampleOrderInput } from "./quotations.service";
import { CreateQuotationDto } from "@lead/shared";

@UseGuards(AuthGuard("jwt"), TenantGuard)
@Controller("quotations")
export class QuotationsController {
  constructor(private readonly quotationsService: QuotationsService) {}

  @Post()
  async create(@Body() dto: CreateQuotationDto, @Request() req: any) {
    return this.quotationsService.create(dto, req.user.organizationId);
  }

  @Get(":id/preview")
  @Header("Content-Type", "text/html")
  async getQuotationHtml(@Param("id") id: string, @Request() req: any) {
    return this.quotationsService.getQuotationHtml(id, req.user.organizationId);
  }

  @Post("samples")
  async createSampleOrder(@Body() input: SampleOrderInput, @Request() req: any) {
    return this.quotationsService.createSampleOrder(input, req.user.organizationId);
  }
}
