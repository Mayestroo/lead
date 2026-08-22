import { Controller, Get, Post, Body, Param, UseGuards, Request } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { TenantGuard } from "../auth/tenant.guard";
import { CampaignsService } from "./campaigns.service";
import { CreateCampaignDto } from "@lead/shared";

@UseGuards(AuthGuard("jwt"), TenantGuard)
@Controller("campaigns")
export class CampaignsController {
  constructor(private readonly campaignsService: CampaignsService) {}

  @Get()
  async findAll(@Request() req: any) {
    return this.campaignsService.findAll(req.user.organizationId);
  }

  @Get(":id")
  async findOne(@Param("id") id: string, @Request() req: any) {
    return this.campaignsService.findOne(id, req.user.organizationId);
  }

  @Get(":id/stats")
  async getStats(@Param("id") id: string, @Request() req: any) {
    return this.campaignsService.getStats(id, req.user.organizationId);
  }

  @Post()
  async create(@Body() dto: CreateCampaignDto, @Request() req: any) {
    return this.campaignsService.create(dto, req.user.organizationId);
  }
}
