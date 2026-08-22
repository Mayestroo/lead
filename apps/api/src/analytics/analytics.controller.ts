import { Controller, Get, UseGuards, Request } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { TenantGuard } from "../auth/tenant.guard";
import { AnalyticsService } from "./analytics.service";

@UseGuards(AuthGuard("jwt"), TenantGuard)
@Controller("analytics")
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get("overview")
  async getOverview(@Request() req: any) {
    return this.analyticsService.getOverview(req.user.organizationId);
  }

  @Get("roi")
  async getRoiBenchmarks(@Request() req: any) {
    return this.analyticsService.getRoiBenchmarks(req.user.organizationId);
  }
}
