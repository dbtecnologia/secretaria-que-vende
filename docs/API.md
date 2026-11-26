# API

## Convenções

- Prefixo: `/api/v1`.
- Erros padronizados pelo NestJS.
- DTOs e validação na borda.
- `x-tenant-id` é aceito apenas após validação da membership do usuário.
- Swagger em `/docs` no serviço API.

## Fase 1

- `GET /api/v1/health`
- `GET /api/v1/tenants/context`

Os módulos de domínio serão adicionados incrementalmente. A ausência de integração externa não é escondida por mocks de sucesso.

