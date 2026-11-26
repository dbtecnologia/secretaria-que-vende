# PRD — Secretária que Vende

## Visão

Uma plataforma SaaS para clínicas e consultórios transformarem atendimento em relacionamento comercial responsável, com IA sob supervisão, CRM, agenda, follow-up e treinamento.

## Usuários

- Proprietário ou gestor da clínica
- Secretária e supervisor
- Médico/profissional de saúde
- Usuário de treinamento
- Super Admin da plataforma

## Fase 1 entregue

- Monorepo pnpm com web, API, worker e packages de domínio.
- Landing page comercial em pt-BR com SEO básico, política e termos.
- Layout administrativo com sidebar recolhível, dashboard, métricas e gráficos.
- Fundação de autenticação Supabase e seleção de tenant.
- Migration inicial com tenants, perfis, memberships, clínicas, planos, assinaturas e RLS.
- Onboarding inicial e estado de configuração da IA.

## Fora da Fase 1

WhatsApp conectado, ingestão de PDFs, CRM operacional completo, agenda real, cobrança Asaas e agentes de IA em produção. Interfaces e contratos ficam preparados nas fases seguintes.

## Critérios de aceite

- `pnpm typecheck`, `pnpm lint` e `pnpm build` passam quando as dependências são instaladas.
- Sem credenciais externas, o produto identifica a pendência e não exibe falso sucesso.
- RLS impede acesso cross-tenant no schema inicial.

