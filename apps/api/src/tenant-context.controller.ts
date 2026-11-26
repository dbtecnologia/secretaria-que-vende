import { Controller, Get, Headers } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";

@ApiTags("tenants")
@Controller("tenants")
export class TenantContextController {
  @Get("context")
  @ApiOperation({ summary: "Retorna o contexto selecionado do tenant" })
  getContext(@Headers("x-tenant-id") tenantId?: string) {
    return {
      tenantId: tenantId ?? null,
      status: tenantId ? "requires_membership_validation" : "not_selected",
      message: "A validação de membership será ligada ao Supabase na etapa de operação comercial.",
    };
  }
}

