import { Controller, Post, Body, UseGuards, Request } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { TenantGuard } from "../auth/tenant.guard";
import { QuotationsService } from "./quotations.service";
import { CreateQuotationDto } from "@lead/shared";

@UseGuards(AuthGuard("jwt"), TenantGuard)
@Controller("quotations")
export class QuotationsController {
  constructor(private readonly quotationsService: QuotationsService) {}

  @Post()
  async create(@Body() dto: CreateQuotationDto, @Request() req: any) {
    return this.quotationsService.create(dto, req.user.organizationId);
  }
}
