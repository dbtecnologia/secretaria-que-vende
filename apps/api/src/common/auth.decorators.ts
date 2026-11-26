import { createParamDecorator, ExecutionContext, SetMetadata } from "@nestjs/common";
import type { ApiRequest, AuthContext, MembershipRole, TenantMembership } from "./auth.types";

export const CurrentAuth = createParamDecorator((_data: unknown, context: ExecutionContext): AuthContext => {
  const request = context.switchToHttp().getRequest<ApiRequest>();
  if (!request.auth) throw new Error("AuthContext ausente");
  return request.auth;
});

export const CurrentTenant = createParamDecorator((_data: unknown, context: ExecutionContext): TenantMembership => {
  const request = context.switchToHttp().getRequest<ApiRequest>();
  if (!request.tenant) throw new Error("TenantContext ausente");
  return request.tenant;
});

export const ROLES_KEY = "sqv:roles";
export const Roles = (...roles: MembershipRole[]) => SetMetadata(ROLES_KEY, roles);

