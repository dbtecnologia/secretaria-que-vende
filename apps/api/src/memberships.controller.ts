import { Body, Controller, Get, InternalServerErrorException, Param, ParseUUIDPipe, Patch, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiHeader, ApiOperation, ApiTags } from "@nestjs/swagger";
import { AuditService } from "./audit.service";
import { CurrentAuth, CurrentTenant, Roles } from "./common/auth.decorators";
import type { AuthContext, TenantMembership } from "./common/auth.types";
import { RolesGuard } from "./common/roles.guard";
import { SupabaseAuthGuard } from "./common/supabase-auth.guard";
import { TenantGuard } from "./common/tenant.guard";
import { UpdateMembershipDto } from "./dto/update-membership.dto";
import { TenantsService } from "./tenants.service";

@ApiTags("memberships")
@ApiBearerAuth()
@ApiHeader({ name: "x-tenant-id", required: true, description: "UUID da clínica selecionada" })
@Controller("memberships")
@UseGuards(SupabaseAuthGuard, TenantGuard, RolesGuard)
export class MembershipsController {
  constructor(private readonly tenants: TenantsService, private readonly audit: AuditService) {}

  @Get()
  @Roles("owner", "admin", "supervisor")
  @ApiOperation({ summary: "Lista membros da clínica autenticada" })
  list(@CurrentAuth() auth: AuthContext, @CurrentTenant() tenant: TenantMembership) {
    return this.tenants.listMemberships(auth, tenant.tenant_id);
  }

  @Patch(":id")
  @Roles("owner", "admin")
  @ApiOperation({ summary: "Atualiza papel e status de um membro" })
  async update(
    @Param("id", new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateMembershipDto,
    @CurrentAuth() auth: AuthContext,
    @CurrentTenant() tenant: TenantMembership,
  ) {
    const { data, error } = await auth.supabase
      .from("memberships")
      .update(dto)
      .eq("id", id)
      .eq("tenant_id", tenant.tenant_id)
      .select("id, user_id, role, status, updated_at")
      .maybeSingle();
    if (error) throw new InternalServerErrorException("Não foi possível atualizar o membro.");
    if (!data) return { updated: false };

    await this.audit.record({
      auth,
      tenantId: tenant.tenant_id,
      action: "membership.updated",
      entityType: "membership",
      entityId: id,
      metadata: { role: dto.role, status: dto.status },
    });
    return data;
  }
}

