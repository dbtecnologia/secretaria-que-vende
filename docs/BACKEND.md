# Backend seguro — Secretária que Vende

## Arquitetura

- `apps/api`: NestJS com API REST versionada em `/api/v1`.
- Supabase Auth: validação de Bearer token com `auth.getUser`.
- Supabase Data API: queries usam o token do usuário, preservando RLS.
- Postgres: isolamento por `tenant_id`, policies e funções privadas de autorização.
- Auditoria: alterações administrativas entram em `public.audit_logs`.
- Proteções HTTP: Helmet, CORS por allowlist, limite de body e rate limit.

## Fluxo de autorização

1. `SupabaseAuthGuard` valida o token e anexa o usuário à requisição.
2. `TenantGuard` exige `x-tenant-id`, UUID válido e membership ativa.
3. `RolesGuard` valida o papel requerido pela operação.
4. A query filtra o tenant e o RLS aplica a mesma barreira no banco.
5. Operações de alteração registram somente metadados seguros na auditoria.

O cookie `sqv_admin_session` existe apenas para demonstração do front-end. Ele não autentica a API e não substitui o Supabase Auth.

## Configuração de produção

Defina no ambiente da API:

- `SUPABASE_URL` ou `NEXT_PUBLIC_SUPABASE_URL`;
- `SUPABASE_ANON_KEY` ou `NEXT_PUBLIC_SUPABASE_ANON_KEY`;
- `APP_URL` e `CORS_ORIGINS` com domínios exatos, separados por vírgula;
- `NODE_ENV=production`;
- `ENABLE_API_DOCS=false`.

Nunca coloque `SUPABASE_SERVICE_ROLE_KEY`, tokens de provedores ou chaves de criptografia em variáveis `NEXT_PUBLIC_*`.

## Aplicação da migração

Execute `supabase/migrations/202611260002_backend_security.sql` no projeto Supabase depois da migração de fundação. Em produção, valide as policies com dois usuários de tenants diferentes e confirme que um token não consegue consultar o tenant errado.

Depois de criar o primeiro usuário no Supabase Auth, provisionar o administrador global diretamente no banco, com o UUID do usuário:

```sql
insert into private.platform_admins (user_id)
values ('UUID_DO_USUARIO_SUPABASE');
```

Não use o e-mail ou o cookie administrativo de demonstração para esse provisionamento.

