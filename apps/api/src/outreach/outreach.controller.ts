import { Controller, Get, Post, Body, Param, UseGuards, Request } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { TenantGuard } from "../auth/tenant.guard";
import { OutreachService } from "./outreach.service";
import { ApproveOutreachDto } from "@lead/shared";

@UseGuards(AuthGuard("jwt"), TenantGuard)
@Controller("outreach")
export class OutreachController {
  constructor(private readonly outreachService: OutreachService) {}

  @Get("pending")
  async getPendingApproval(@Request() req: any) {
    return this.outreachService.getPendingApproval(req.user.organizationId);
  }

  @Post(":id/approve")
  async approveDraft(
    @Param("id") id: string,
    @Body() dto: ApproveOutreachDto,
    @Request() req: any
  ) {
    return this.outreachService.approveDraft(id, dto, req.user.organizationId);
  }

  @Post(":id/reject")
  async rejectDraft(@Param("id") id: string, @Request() req: any) {
    return this.outreachService.rejectDraft(id, req.user.organizationId);
  }
}
