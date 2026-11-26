import { Body, Controller, Get, InternalServerErrorException, NotFoundException, Param, ParseUUIDPipe, Patch, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiHeader, ApiOperation, ApiTags } from "@nestjs/swagger";
import { AuditService } from "./audit.service";
import { CurrentAuth, CurrentTenant, Roles } from "./common/auth.decorators";
import type { AuthContext, TenantMembership } from "./common/auth.types";
import { RolesGuard } from "./common/roles.guard";
import { SupabaseAuthGuard } from "./common/supabase-auth.guard";
import { TenantGuard } from "./common/tenant.guard";
import { UpdateClinicDto } from "./dto/update-clinic.dto";

@ApiTags("clinics")
@ApiBearerAuth()
@ApiHeader({ name: "x-tenant-id", required: true, description: "UUID da clínica selecionada" })
@Controller("clinics")
@UseGuards(SupabaseAuthGuard, TenantGuard, RolesGuard)
export class ClinicsController {
  constructor(private readonly audit: AuditService) {}

  @Get()
  @ApiOperation({ summary: "Lista as unidades da clínica autenticada" })
  async list(@CurrentAuth() auth: AuthContext, @CurrentTenant() tenant: TenantMembership) {
    const { data, error } = await auth.supabase
      .from("clinics")
      .select("id, name, legal_name, timezone, ai_mode, ai_assistant_name, ai_response_length, created_at, updated_at")
      .eq("tenant_id", tenant.tenant_id)
      .order("created_at", { ascending: true });
    if (error) throw new InternalServerErrorException("Não foi possível carregar as unidades.");
    return data ?? [];
  }

  @Patch(":id")
  @Roles("owner", "admin", "supervisor")
  @ApiOperation({ summary: "Atualiza uma unidade sem sair do tenant" })
  async update(
    @Param("id", new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateClinicDto,
    @CurrentAuth() auth: AuthContext,
    @CurrentTenant() tenant: TenantMembership,
  ) {
    const { data, error } = await auth.supabase
      .from("clinics")
      .update(dto)
      .eq("id", id)
      .eq("tenant_id", tenant.tenant_id)
      .select("id, name, legal_name, timezone, ai_mode, ai_assistant_name, ai_response_length, updated_at")
      .maybeSingle();
    if (error) throw new InternalServerErrorException("Não foi possível atualizar a unidade.");
    if (!data) throw new NotFoundException("Unidade não encontrada.");

    await this.audit.record({
      auth,
      tenantId: tenant.tenant_id,
      action: "clinic.updated",
      entityType: "clinic",
      entityId: id,
      metadata: { changed_fields: Object.keys(dto).join(",") },
    });
    return data;
  }
}

