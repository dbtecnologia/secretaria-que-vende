# Banco de dados

## Migration inicial

`supabase/migrations/202611260001_foundation.sql` cria extensões, enums, entidades de identidade/tenant, planos e assinaturas, além de funções auxiliares e políticas RLS.

## Regras

- UUID como chave primária.
- Timestamps em UTC com `timestamptz`.
- `tenant_id` explícito em entidades de domínio.
- Slugs únicos por tenant quando aplicável.
- Soft delete apenas onde retenção/legislação justificar.
- Seeds apenas demonstrativos e sem dados de pacientes reais.

## RLS

As policies usam `public.is_tenant_member(tenant_id)` e `public.is_tenant_admin(tenant_id)`. A função consulta `memberships`, não claims editáveis de `user_metadata`. O service role só é usado pelo back-end em operações administrativas controladas.

## Próxima expansão

Adicionar as entidades operacionais do briefing (contacts, conversations, messages, opportunities, appointments, knowledge, audits e training) em migrations menores, cada uma com policy e testes de isolamento.

