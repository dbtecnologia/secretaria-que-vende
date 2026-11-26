import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};

export type Database = {
  public: {
    Tables: {
      tenants: { Row: { id: string; name: string; slug: string; status: string }; Insert: { name: string; slug: string }; Update: Partial<{ name: string; slug: string; status: string }> };
      memberships: { Row: { id: string; tenant_id: string; user_id: string; role: string; status: string }; Insert: { tenant_id: string; user_id: string; role: string }; Update: Partial<{ role: string; status: string }> };
      clinics: { Row: { id: string; tenant_id: string; name: string; timezone: string; ai_mode: string }; Insert: { tenant_id: string; name: string }; Update: Partial<{ name: string; timezone: string; ai_mode: string }> };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, string>;
    CompositeTypes: Record<string, never>;
  };
};

export function createBrowserSupabaseClient(): SupabaseClient<Database> | null {
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  const key = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key || url.includes("your-project")) return null;
  return createBrowserClient<Database>(url, key);
}

