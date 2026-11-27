import { NextResponse } from "next/server";
import { getPlatformAdminClient } from "@/lib/platform-admin-api";

export async function GET() {
  const auth = await getPlatformAdminClient();
  if ("response" in auth) return auth.response;
  const { data, error } = await auth.supabase.rpc("platform_list_tenants");
  if (error) return NextResponse.json({ error: "Não foi possível carregar os tenants." }, { status: 500 });
  return NextResponse.json(data ?? []);
}

export async function POST(request: Request) {
  const auth = await getPlatformAdminClient();
  if ("response" in auth) return auth.response;
  const body = await request.json().catch(() => null) as { name?: string; ownerName?: string; ownerEmail?: string } | null;
  const name = body?.name?.trim();
  const ownerName = body?.ownerName?.trim();
  const ownerEmail = body?.ownerEmail?.trim().toLowerCase();
  if (!name || !ownerName || !ownerEmail) return NextResponse.json({ error: "Nome, responsável e e-mail são obrigatórios." }, { status: 400 });
  const { data, error } = await auth.supabase.rpc("platform_create_tenant", {
    target_name: name,
    target_owner_name: ownerName,
    target_owner_email: ownerEmail,
  } as never);
  if (error) return NextResponse.json({ error: "Não foi possível criar a clínica." }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}

