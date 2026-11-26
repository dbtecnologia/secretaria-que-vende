# Progresso

## 2026-11-26 — Fase 1 / fundação

### Implementado

- Monorepo pnpm com `apps/web`, `apps/api`, `apps/worker` e packages compartilhados.
- Documentação mestre e instruções de contribuição.
- Landing page premium responsiva, SEO, sitemap, política e termos.
- Layout administrativo inicial com sidebar, dashboard, métricas, gráficos e estados demonstrativos.
- Cliente Supabase browser/server, middleware de sessão e página de login.
- Migration inicial com tenant, memberships, roles, clínicas, planos, subscriptions e RLS.
- Contratos iniciais para IA, integrações e worker.

### Pendências e limites honestos

- A pasta `knowledge/` não continha os nove PDFs solicitados; nenhum conteúdo metodológico foi inventado ou indexado.
- Não há credenciais Supabase/OpenAI/Meta/Google/Asaas no ambiente; integrações reais ficam preparadas, mas não são declaradas funcionais.
- Dados do dashboard ainda são demonstrativos e estão marcados como exemplo.
- Testes de browser contra a aplicação exigem `pnpm install` e variáveis de ambiente locais.

### Próxima etapa

Implementar operação comercial: clínicas, equipe, médicos, serviços, contatos, CRM e central de atendimento, substituindo o dashboard demonstrativo por queries autorizadas.

