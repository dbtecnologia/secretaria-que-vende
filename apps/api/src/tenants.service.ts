import { Injectable, InternalServerErrorException, NotFoundException } from "@nestjs/common";
import type { AuthContext, TenantMembership } from "./common/auth.types";

@Injectable()
export class TenantsService {
  async getContext(auth: AuthContext, membership: TenantMembership) {
    const { data: tenant, error: tenantError } = await auth.supabase
      .from("tenants")
      .select("id, name, slug, status")
      .eq("id", membership.tenant_id)
      .maybeSingle();
    if (tenantError) throw new InternalServerErrorException("Não foi possível carregar a clínica.");
    if (!tenant) throw new NotFoundException("Clínica não encontrada.");

    const { data: clinics, error: clinicsError } = await auth.supabase
      .from("clinics")
      .select("id, name, legal_name, timezone, ai_mode, ai_assistant_name, ai_response_length")
      .eq("tenant_id", membership.tenant_id)
      .order("created_at", { ascending: true });
    if (clinicsError) throw new InternalServerErrorException("Não foi possível carregar as unidades.");

    return { tenant, membership, clinics: clinics ?? [] };
  }

  async listMemberships(auth: AuthContext, tenantId: string) {
    const { data, error } = await auth.supabase
      .from("memberships")
      .select("id, user_id, role, status, created_at")
      .eq("tenant_id", tenantId)
      .order("created_at", { ascending: true });
    if (error) throw new InternalServerErrorException("Não foi possível carregar a equipe.");
    return data ?? [];
  }
}

