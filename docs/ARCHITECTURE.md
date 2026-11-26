# Arquitetura

## Visão de implantação

```text
Browser
  │
  ▼
Next.js / Vercel (apps/web) ── Supabase Auth / Data API
  │
  └──────── REST /api/v1 ───────► NestJS (apps/api)
                                      │
                                      ├── Supabase PostgreSQL + RLS
                                      ├── Redis / BullMQ
                                      └── adapters Meta / Google / Asaas

Worker persistente (apps/worker) ◄──── jobs de mensagens, IA e automações
```

## Fronteiras

- `apps/web` não acessa service role, banco ou segredos de integrações.
- `apps/api` é a fronteira de autorização e orquestração de domínio.
- `packages/ai` define schemas e regras; chamadas OpenAI ficam atrás de um adaptador.
- `packages/integrations` mantém contratos e estados explícitos (`not_configured`, `connected`, `error`).
- Supabase Realtime entra apenas em canais autorizados por tenant.

## Multi-tenant

O tenant é identificado pela membership do usuário autenticado. O back-end valida o tenant solicitado contra as memberships; o banco repete a garantia via RLS. Uma clínica pertence a um tenant e seus dados operacionais terão `tenant_id` obrigatório.

## Fluxo de autenticação

1. Supabase Auth autentica o usuário.
2. A sessão é persistida em cookies httpOnly pelo middleware/server client.
3. O dashboard consulta memberships autorizadas.
4. O usuário escolhe uma clínica/tenant quando possui mais de uma.

## Dados demonstrativos

Os cartões do dashboard usam dados de amostra rotulados. A Fase 2 substituirá os adaptadores por queries reais das tabelas operacionais.

