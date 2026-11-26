import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_SESSION_COOKIE } from "@/lib/admin-auth";

export async function middleware(request: NextRequest) {
  const response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!request.nextUrl.pathname.startsWith("/app")) return response;
  if (url && key && !url.includes("your-project")) {
    const supabase = createServerClient(url, key, { cookies: { getAll: () => request.cookies.getAll(), setAll: (cookies) => cookies.forEach(({ name, value, options }) => response.cookies.set(name, value, options)) } });
    const { data: { user } } = await supabase.auth.getUser();
    if (user || request.cookies.has(ADMIN_SESSION_COOKIE)) return response;
  } else if (request.cookies.has(ADMIN_SESSION_COOKIE)) {
    return response;
  }
  return NextResponse.redirect(new URL("/login", request.url));
}

export const config = { matcher: ["/app/:path*"] };

