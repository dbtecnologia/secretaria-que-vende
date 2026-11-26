import { Controller, Get, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiHeader, ApiOperation, ApiTags } from "@nestjs/swagger";
import { CurrentAuth, CurrentTenant } from "./common/auth.decorators";
import type { AuthContext, TenantMembership } from "./common/auth.types";
import { SupabaseAuthGuard } from "./common/supabase-auth.guard";
import { TenantGuard } from "./common/tenant.guard";
import { TenantsService } from "./tenants.service";

@ApiTags("tenants")
@ApiBearerAuth()
@ApiHeader({ name: "x-tenant-id", required: true, description: "UUID da clínica selecionada" })
@Controller("tenants")
@UseGuards(SupabaseAuthGuard, TenantGuard)
export class TenantContextController {
  constructor(private readonly tenants: TenantsService) {}

  @Get("context")
  @ApiOperation({ summary: "Retorna o contexto selecionado do tenant" })
  getContext(@CurrentAuth() auth: AuthContext, @CurrentTenant() tenant: TenantMembership) {
    return this.tenants.getContext(auth, tenant);
  }
}

