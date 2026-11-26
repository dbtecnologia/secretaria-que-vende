import { Injectable, InternalServerErrorException, Logger } from "@nestjs/common";
import type { AuthContext } from "./common/auth.types";

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  async record(input: {
    auth: AuthContext;
    tenantId: string;
    action: string;
    entityType: string;
    entityId?: string;
    metadata?: Record<string, string | number | boolean | null>;
  }) {
    const { error } = await input.auth.supabase.from("audit_logs").insert({
      tenant_id: input.tenantId,
      actor_user_id: input.auth.user.id,
      action: input.action,
      entity_type: input.entityType,
      entity_id: input.entityId ?? null,
      metadata: input.metadata ?? {},
    });
    if (error) {
      this.logger.error(`Falha ao registrar auditoria: ${error.code ?? "unknown"}`);
      throw new InternalServerErrorException("Não foi possível concluir a operação com auditoria.");
    }
  }
}

