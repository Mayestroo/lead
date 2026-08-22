import { Controller, Get, Patch, Post, Body, Param, Query, UseGuards, Request } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { TenantGuard } from "../auth/tenant.guard";
import { LeadsService, InboundReplyDto } from "./leads.service";
import { UpdateLeadStatusDto } from "@lead/shared";

@UseGuards(AuthGuard("jwt"), TenantGuard)
@Controller("leads")
export class LeadsController {
  constructor(private readonly leadsService: LeadsService) {}

  @Get()
  async findAll(
    @Query("campaignId") campaignId: string,
    @Query("status") status: string,
    @Query("minScore") minScore: number,
    @Request() req: any
  ) {
    return this.leadsService.findAll(req.user.organizationId, campaignId, status, minScore);
  }

  @Get(":id")
  async findOne(@Param("id") id: string, @Request() req: any) {
    return this.leadsService.findOne(id, req.user.organizationId);
  }

  @Patch(":id/status")
  async updateStatus(
    @Param("id") id: string,
    @Body() dto: UpdateLeadStatusDto,
    @Request() req: any
  ) {
    return this.leadsService.updateStatus(id, dto, req.user.organizationId);
  }

  @Post(":id/inbound")
  async handleInboundReply(
    @Param("id") id: string,
    @Body() dto: Omit<InboundReplyDto, "leadId">,
    @Request() req: any
  ) {
    return this.leadsService.handleInboundReply({ ...dto, leadId: id }, req.user.organizationId);
  }
}
