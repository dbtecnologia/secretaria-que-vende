import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

export type Database = {
  public: {
    Tables: {
      tenants: { Row: { id: string; name: string; slug: string; status: string }; Insert: { name: string; slug: string }; Update: Partial<{ name: string; slug: string; status: string }> };
      memberships: { Row: { id: string; tenant_id: string; user_id: string; role: string; status: string }; Insert: { tenant_id: string; user_id: string; role: string }; Update: Partial<{ role: string; status: string }> };
      clinics: { Row: { id: string; tenant_id: string; name: string; timezone: string; ai_mode: string }; Insert: { tenant_id: string; name: string }; Update: Partial<{ name: string; timezone: string; ai_mode: string }> };
    };
    Views: Record<string, never>;
    Functions: {
      is_platform_admin: { Args: Record<string, never>; Returns: boolean };
      platform_overview: { Args: Record<string, never>; Returns: { active_tenants: number; onboarding_tenants: number; users: number; mrr_cents: number; audit_events_30d: number } };
      platform_list_tenants: { Args: Record<string, never>; Returns: Array<{ id: string; name: string; slug: string; status: string; created_at: string; owner_name: string | null; owner_email: string | null; active_members: number; clinic_count: number; plan_name: string | null }> };
      platform_create_tenant: { Args: { target_name: string; target_owner_name: string; target_owner_email: string }; Returns: { tenant: { id: string; name: string; owner_name: string; owner_email: string; status: string }; clinic: { id: string }; plan: string; status: string } };
      platform_update_tenant: { Args: { target_tenant_id: string; next_status: string }; Returns: { id: string; name: string; status: string } };
    };
    Enums: Record<string, string>;
    CompositeTypes: Record<string, never>;
  };
};

export function createBrowserSupabaseClient(): SupabaseClient<Database> | null {
  // Use direct references so Next.js inlines NEXT_PUBLIC_* values in the browser bundle.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key || url.includes("your-project")) return null;
  return createBrowserClient<Database>(url, key);
}

