import { z } from "zod";
import { aiModeSchema, type AiMode } from "@sqv/shared";

export const intentSchema = z.enum([
  "greeting",
  "service_information",
  "price_information",
  "availability",
  "booking",
  "reschedule",
  "cancellation",
  "objection",
  "clinical_question",
  "possible_emergency",
  "unknown",
]);

export const aiDecisionSchema = z.object({
  intent: intentSchema,
  response: z.string().optional(),
  requiresHuman: z.boolean(),
  tool: z.string().optional(),
  reason: z.string(),
});

export type AiDecision = z.infer<typeof aiDecisionSchema>;
export type AiSettings = { mode: AiMode; assistantName: string; responseLength: "short" | "balanced" | "detailed" };

export function createSafeAiSettings(input?: Partial<AiSettings>): AiSettings {
  const mode = aiModeSchema.safeParse(input?.mode).success ? input?.mode! : "copilot";
  return {
    mode,
    assistantName: input?.assistantName?.trim() || "Clara",
    responseLength: input?.responseLength ?? "balanced",
  };
}

export function classifyWithoutModel(message: string): AiDecision {
  const normalized = message.toLocaleLowerCase("pt-BR");
  if (/(urgência|emergência|falta de ar|dor intensa|desmaio)/.test(normalized)) {
    return { intent: "possible_emergency", requiresHuman: true, reason: "Sinal de possível emergência; interromper fluxo comercial." };
  }
  if (/(preço|valor|quanto custa|orçamento)/.test(normalized)) {
    return { intent: "price_information", requiresHuman: false, reason: "Pedido administrativo de preço; consultar valor vigente." };
  }
  if (/(agendar|agenda|horário|marcar)/.test(normalized)) {
    return { intent: "availability", requiresHuman: false, reason: "Pedido de disponibilidade; consultar agenda real." };
  }
  if (/(dói|diagnóstico|remédio|medicamento|sintoma)/.test(normalized)) {
    return { intent: "clinical_question", requiresHuman: true, reason: "Dúvida clínica; encaminhar a profissional habilitado." };
  }
  return { intent: "unknown", requiresHuman: false, reason: "Intenção não classificada sem modelo; pedir contexto com transparência." };
}

