import { createServerClient } from "@supabase/ssr";
import type { Database } from "./index";

const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};

export function canUseSupabase() {
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  const key = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return Boolean(url && key && !url.includes("your-project"));
}

export function createSupabaseServerClient(cookieStore: {
  getAll(): { name: string; value: string }[];
  setAll(cookies: { name: string; value: string; options?: Record<string, unknown> }[]): void;
}) {
  if (!canUseSupabase()) return null;
  return createServerClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL!,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cookies) => cookieStore.setAll(cookies),
      },
    },
  );
}

