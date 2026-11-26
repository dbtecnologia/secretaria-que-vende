import { BadRequestException, CanActivate, ExecutionContext, ForbiddenException, Injectable, InternalServerErrorException, UnauthorizedException } from "@nestjs/common";
import { isUUID } from "class-validator";
import type { ApiRequest, TenantMembership } from "./auth.types";

@Injectable()
export class TenantGuard implements CanActivate {
  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<ApiRequest>();
    if (!request.auth) throw new UnauthorizedException("Autenticação obrigatória.");

    const tenantId = request.header("x-tenant-id");
    if (!tenantId || !isUUID(tenantId)) throw new BadRequestException("x-tenant-id deve ser um UUID válido.");

    const { data, error } = await request.auth.supabase
      .from("memberships")
      .select("id, tenant_id, role, status")
      .eq("tenant_id", tenantId)
      .eq("user_id", request.auth.user.id)
      .eq("status", "active")
      .maybeSingle();

    if (error) throw new InternalServerErrorException("Não foi possível validar o acesso à clínica.");
    if (!data) throw new ForbiddenException("Você não possui acesso ativo a esta clínica.");

    request.tenant = data as TenantMembership;
    return true;
  }
}

