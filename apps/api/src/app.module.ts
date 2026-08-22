import { Module } from "@nestjs/common";
import { PrismaModule } from "./prisma/prisma.module";
import { AuthModule } from "./auth/auth.module";
import { CampaignsModule } from "./campaigns/campaigns.module";
import { LeadsModule } from "./leads/leads.module";
import { OutreachModule } from "./outreach/outreach.module";
import { ProductsModule } from "./products/products.module";
import { QuotationsModule } from "./quotations/quotations.module";

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    CampaignsModule,
    LeadsModule,
    OutreachModule,
    ProductsModule,
    QuotationsModule
  ]
})
export class AppModule {}
