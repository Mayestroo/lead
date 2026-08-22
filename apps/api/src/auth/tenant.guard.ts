import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from "@nestjs/common";

@Injectable()
export class TenantGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const headerOrgId = request.headers["x-organization-id"];

    if (!user) {
      return true; // Let AuthGuard handle missing auth
    }

    if (headerOrgId && headerOrgId !== user.organizationId && user.role !== "SUPER_ADMIN") {
      throw new ForbiddenException("Cross-tenant access forbidden");
    }

    // Attach organizationId to request context
    request.organizationId = user.organizationId;
    return true;
  }
}
