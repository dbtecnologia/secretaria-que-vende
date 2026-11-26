import { Body, Controller, Get, InternalServerErrorException, Param, ParseUUIDPipe, Patch, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { CurrentAuth } from "./common/auth.decorators";
import type { AuthContext } from "./common/auth.types";
import { PlatformAdminGuard } from "./common/platform-admin.guard";
import { SupabaseAuthGuard } from "./common/supabase-auth.guard";
import { UpdatePlatformTenantDto } from "./dto/update-platform-tenant.dto";

@ApiTags("platform")
@ApiBearerAuth()
@Controller("platform")
@UseGuards(SupabaseAuthGuard, PlatformAdminGuard)
export class PlatformController {
  @Get("overview")
  @ApiOperation({ summary: "Métricas globais do SaaS para o painel Super Admin" })
  async overview(@CurrentAuth() auth: AuthContext) {
    const { data, error } = await auth.supabase.rpc("platform_overview");
    if (error) throw new InternalServerErrorException("Não foi possível carregar a visão global.");
    return data;
  }

  @Get("tenants")
  @ApiOperation({ summary: "Lista tenants sem expor tabelas globais ao cliente" })
  async tenants(@CurrentAuth() auth: AuthContext) {
    const { data, error } = await auth.supabase.rpc("platform_list_tenants");
    if (error) throw new InternalServerErrorException("Não foi possível carregar os tenants.");
    return data ?? [];
  }

  @Patch("tenants/:id")
  @ApiOperation({ summary: "Altera o status de um tenant pelo painel Super Admin" })
  async updateTenant(
    @Param("id", new ParseUUIDPipe()) id: string,
    @Body() dto: UpdatePlatformTenantDto,
    @CurrentAuth() auth: AuthContext,
  ) {
    const { data, error } = await auth.supabase.rpc("platform_update_tenant", {
      target_tenant_id: id,
      next_status: dto.status,
    });
    if (error) throw new InternalServerErrorException("Não foi possível atualizar o tenant.");
    return data;
  }
}

