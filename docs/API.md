# API

## Convenções

- Prefixo: `/api/v1`.
- Erros padronizados pelo NestJS.
- DTOs e validação na borda.
- `x-tenant-id` é aceito apenas após validação da membership do usuário.
- Swagger em `/docs` somente fora de produção e quando habilitado explicitamente.
- Bearer token, Helmet, CORS por allowlist, limite de payload e rate limit protegem a borda.
- Queries usam o token do usuário e o RLS reforça o isolamento por `tenant_id`.
- Alterações administrativas geram auditoria sem salvar segredos ou conteúdo clínico desnecessário.

## Fase 1

- `GET /api/v1/health`
- `GET /api/v1/tenants/context` — Bearer + `x-tenant-id`
- `GET /api/v1/clinics` — Bearer + `x-tenant-id`
- `PATCH /api/v1/clinics/:id` — owner/admin/supervisor
- `GET /api/v1/memberships` — owner/admin/supervisor
- `PATCH /api/v1/memberships/:id` — owner/admin
- `GET /api/v1/platform/overview` — `platform_admin`
- `GET /api/v1/platform/tenants` — `platform_admin`
- `PATCH /api/v1/platform/tenants/:id` — `platform_admin`

Os módulos de domínio serão adicionados incrementalmente. A ausência de integração externa não é escondida por mocks de sucesso. O cookie administrativo de demonstração não autentica a API.

