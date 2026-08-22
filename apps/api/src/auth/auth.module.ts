import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { PassportModule } from "@nestjs/passport";
import { AuthService } from "./auth.service";
import { AuthController } from "./auth.controller";
import { JwtStrategy } from "./jwt.strategy";
import { TenantGuard } from "./tenant.guard";

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: "jwt" }),
    JwtModule.register({
      secret: process.env.JWT_SECRET || "development-secret-jwt-key-change-in-production-12345",
      signOptions: { expiresIn: "1h" }
    })
  ],
  providers: [AuthService, JwtStrategy, TenantGuard],
  controllers: [AuthController],
  exports: [AuthService, TenantGuard]
})
export class AuthModule {}
