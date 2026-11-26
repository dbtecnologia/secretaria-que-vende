# Secretária que Vende — instruções do projeto

## Objetivo

Este monorepo abriga o SaaS **Secretária que Vende**, uma plataforma multiempresa para atendimento humanizado, CRM comercial, agenda, treinamento e automações para clínicas.

## Princípios obrigatórios

- Todo texto de produto é pt-BR.
- Uma clínica é um tenant. Toda leitura ou escrita de domínio deve ser autorizada pelo `tenant_id` no back-end e protegida por RLS no Supabase.
- `SUPABASE_SERVICE_ROLE_KEY`, tokens Meta, Asaas e chaves de criptografia nunca chegam ao navegador.
- A IA é assistiva e administrativa: não diagnostica, prescreve, promete resultado clínico ou inventa disponibilidade, preços ou diferenciais.
- Modo padrão de uma nova clínica: `copilot`.
- PDFs metodológicos só podem ser usados depois de adicionados a `knowledge/` e processados com referência de arquivo/capítulo/página.
- Integrações externas devem falhar de forma explícita quando credenciais estiverem ausentes; não simular sucesso.

## Estrutura

- `apps/web`: Next.js App Router, landing page, autenticação e painel.
- `apps/api`: NestJS, API REST versionada e Swagger.
- `apps/worker`: workers BullMQ para jobs assíncronos.
- `packages/ai`: tipos e orquestrador lógico seguro.
- `packages/database`: cliente Supabase e tipos compartilhados do banco.
- `packages/integrations`: contratos de Meta, Google Calendar e Asaas.
- `packages/shared`: tipos de domínio e validações compartilhadas.
- `supabase/migrations`: schema versionado, RLS e extensões.
- `knowledge`: fontes metodológicas fornecidas pelo cliente.
- `docs`: decisões e documentação funcional/técnica.

## Comandos

```bash
pnpm install
pnpm dev
pnpm typecheck
pnpm lint
pnpm build
```

## Decisões da Fase 1

- O front-end usa Next.js App Router com Tailwind CSS e tokens próprios em CSS, sem depender de um kit visual genérico.
- O domínio usa UUIDs, timestamps UTC e `tenant_id` explícito.
- Políticas RLS consultam `public.memberships` e não usam `user_metadata` para autorização.
- O dashboard inicial é orientado a dados demonstrativos rotulados como exemplo; métricas reais entram quando as tabelas operacionais forem alimentadas.
- A ausência de PDFs na entrega atual é pendência documentada, não uma autorização para inventar a metodologia.

