import type { IntegrationStatus } from "@sqv/shared";

export type IntegrationResult<T> = { status: IntegrationStatus; data?: T; error?: string };

export interface WhatsAppAdapter {
  verifyWebhook(mode: string, token: string, challenge: string): string | null;
  sendText(input: { phoneNumberId: string; to: string; text: string }): Promise<IntegrationResult<{ messageId: string }>>;
}

export interface CalendarAdapter {
  getStatus(tenantId: string): Promise<IntegrationResult<{ accountEmail?: string }>>;
}

export interface BillingAdapter {
  getStatus(tenantId: string): Promise<IntegrationResult<{ subscriptionId?: string }>>;
}

export function notConfigured<T>(name: string): IntegrationResult<T> {
  return { status: "not_configured", error: `${name} ainda não foi configurada.` };
}

