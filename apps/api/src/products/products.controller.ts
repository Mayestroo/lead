import { Controller, Get, Param, UseGuards, Request } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { TenantGuard } from "../auth/tenant.guard";
import { ProductsService } from "./products.service";

@UseGuards(AuthGuard("jwt"), TenantGuard)
@Controller("products")
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  async findAll(@Request() req: any) {
    return this.productsService.findAll(req.user.organizationId);
  }

  @Get(":id")
  async findOne(@Param("id") id: string, @Request() req: any) {
    return this.productsService.findOne(id, req.user.organizationId);
  }
}
