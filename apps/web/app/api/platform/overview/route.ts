import { NextResponse } from "next/server";
import { getPlatformAdminClient } from "@/lib/platform-admin-api";

export async function GET() {
  const auth = await getPlatformAdminClient();
  if ("response" in auth) return auth.response;
  const { data, error } = await auth.supabase.rpc("platform_overview");
  if (error) return NextResponse.json({ error: "Não foi possível carregar a visão global." }, { status: 500 });
  return NextResponse.json(data ?? {});
}

