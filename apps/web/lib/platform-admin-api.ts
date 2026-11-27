import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@sqv/database/server";

export async function getPlatformAdminClient() {
  const cookieStore = await cookies();
  const supabase = createSupabaseServerClient({
    getAll: () => cookieStore.getAll(),
    setAll: (values) => values.forEach(({ name, value, options }) => cookieStore.set(name, value, options)),
  });

  if (!supabase) return { response: NextResponse.json({ error: "Supabase não configurado." }, { status: 503 }) } as const;

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) return { response: NextResponse.json({ error: "Sessão expirada." }, { status: 401 }) } as const;

  const { data: isAdmin, error: adminError } = await supabase.rpc("is_platform_admin");
  if (adminError) return { response: NextResponse.json({ error: "A autorização do administrador não está disponível." }, { status: 503 }) } as const;
  if (!isAdmin) return { response: NextResponse.json({ error: "Acesso restrito ao administrador da plataforma." }, { status: 403 }) } as const;

  return { supabase, user: userData.user } as const;
}

