import { CanActivate, ExecutionContext, ForbiddenException, Injectable, InternalServerErrorException, UnauthorizedException } from "@nestjs/common";
import type { ApiRequest } from "./auth.types";

@Injectable()
export class PlatformAdminGuard implements CanActivate {
  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<ApiRequest>();
    if (!request.auth) throw new UnauthorizedException("Autenticação obrigatória.");
    const { data, error } = await request.auth.supabase.rpc("is_platform_admin");
    if (error) throw new InternalServerErrorException("A permissão de plataforma ainda não foi configurada.");
    if (data !== true) throw new ForbiddenException("Acesso restrito ao administrador da plataforma.");
    return true;
  }
}

