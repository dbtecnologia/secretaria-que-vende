import { z } from "zod";

export const roleSchema = z.enum([
  "super_admin",
  "owner",
  "admin",
  "commercial_manager",
  "doctor",
  "secretary",
  "supervisor",
  "training_user",
]);

export const aiModeSchema = z.enum(["copilot", "hybrid", "automatic"]);

export const tenantContextSchema = z.object({
  tenantId: z.string().uuid(),
  tenantName: z.string().min(1),
  role: roleSchema,
});

export type Role = z.infer<typeof roleSchema>;
export type AiMode = z.infer<typeof aiModeSchema>;
export type TenantContext = z.infer<typeof tenantContextSchema>;

export type IntegrationStatus = "not_configured" | "connected" | "error";

export type MetricCard = {
  label: string;
  value: string;
  change: string;
  trend: "up" | "down" | "neutral";
  note: string;
};

