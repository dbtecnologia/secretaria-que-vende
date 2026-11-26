import { CanActivate, ExecutionContext, Injectable, ServiceUnavailableException, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createClient } from "@supabase/supabase-js";
import type { ApiRequest } from "./auth.types";

@Injectable()
export class SupabaseAuthGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<ApiRequest>();
    const authorization = request.header("authorization");
    const token = authorization?.startsWith("Bearer ") ? authorization.slice(7).trim() : "";

    if (!token || token.length < 20) {
      throw new UnauthorizedException("Bearer token obrigatório.");
    }

    const url = this.config.get<string>("SUPABASE_URL") ?? this.config.get<string>("NEXT_PUBLIC_SUPABASE_URL");
    const key = this.config.get<string>("SUPABASE_ANON_KEY") ?? this.config.get<string>("NEXT_PUBLIC_SUPABASE_ANON_KEY");
    if (!url || !key || url.includes("your-project")) {
      throw new ServiceUnavailableException("Autenticação Supabase ainda não configurada.");
    }

    const authClient = createClient(url, key, {
      auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    });
    const { data, error } = await authClient.auth.getUser(token);
    if (error || !data.user) throw new UnauthorizedException("Sessão inválida ou expirada.");

    request.auth = {
      accessToken: token,
      user: data.user,
      supabase: createClient(url, key, {
        auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
        global: { headers: { Authorization: `Bearer ${token}` } },
      }),
    };
    return true;
  }
}

