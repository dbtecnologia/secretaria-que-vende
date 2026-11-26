-- Secretária que Vende — Fase 1: identidade, tenant e assinatura
-- Sem dados de pacientes. Conteúdo metodológico só entra após aprovação em knowledge/.

create extension if not exists pgcrypto;
create extension if not exists vector;

create type public.tenant_status as enum ('trial', 'active', 'suspended', 'cancelled');
create type public.membership_status as enum ('invited', 'active', 'suspended');
create type public.app_role as enum ('super_admin', 'owner', 'admin', 'commercial_manager', 'doctor', 'secretary', 'supervisor', 'training_user');
create type public.ai_mode as enum ('copilot', 'hybrid', 'automatic');
create type public.subscription_status as enum ('trialing', 'active', 'past_due', 'cancelled', 'paused');

create table public.roles (
  key public.app_role primary key,
  label text not null,
  description text not null,
  created_at timestamptz not null default now()
);

create table public.permissions (
  key text primary key,
  label text not null,
  description text not null,
  created_at timestamptz not null default now()
);

create table public.tenants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  status public.tenant_status not null default 'trial',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  phone text,
  locale text not null default 'pt-BR',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.memberships (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null default 'training_user',
  status public.membership_status not null default 'invited',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tenant_id, user_id)
);

create table public.clinics (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  name text not null,
  legal_name text,
  timezone text not null default 'America/Sao_Paulo',
  ai_mode public.ai_mode not null default 'copilot',
  ai_assistant_name text not null default 'Clara',
  ai_response_length text not null default 'balanced' check (ai_response_length in ('short', 'balanced', 'detailed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tenant_id, name)
);

create table public.plans (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  name text not null,
  monthly_price_cents integer not null check (monthly_price_cents >= 0),
  limits jsonb not null default '{}'::jsonb,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  plan_id uuid not null references public.plans(id),
  status public.subscription_status not null default 'trialing',
  provider text not null default 'asaas',
  provider_customer_id text,
  provider_subscription_id text,
  current_period_start timestamptz,
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tenant_id)
);

create index memberships_user_idx on public.memberships (user_id, status);
create index memberships_tenant_idx on public.memberships (tenant_id, status);
create index clinics_tenant_idx on public.clinics (tenant_id);
create index subscriptions_tenant_idx on public.subscriptions (tenant_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger tenants_set_updated_at before update on public.tenants for each row execute function public.set_updated_at();
create trigger profiles_set_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger memberships_set_updated_at before update on public.memberships for each row execute function public.set_updated_at();
create trigger clinics_set_updated_at before update on public.clinics for each row execute function public.set_updated_at();
create trigger plans_set_updated_at before update on public.plans for each row execute function public.set_updated_at();
create trigger subscriptions_set_updated_at before update on public.subscriptions for each row execute function public.set_updated_at();

-- Authorization is based on membership rows, never on user-editable user_metadata.
create or replace function public.is_tenant_member(target_tenant_id uuid)
returns boolean
language sql
stable
security invoker
set search_path = public
as $$
  select exists (
    select 1 from public.memberships m
    where m.tenant_id = target_tenant_id
      and m.user_id = (select auth.uid())
      and m.status = 'active'
  );
$$;

create or replace function public.is_tenant_admin(target_tenant_id uuid)
returns boolean
language sql
stable
security invoker
set search_path = public
as $$
  select exists (
    select 1 from public.memberships m
    where m.tenant_id = target_tenant_id
      and m.user_id = (select auth.uid())
      and m.status = 'active'
      and m.role in ('owner', 'admin', 'supervisor')
  );
$$;

alter table public.roles enable row level security;
alter table public.permissions enable row level security;
alter table public.tenants enable row level security;
alter table public.profiles enable row level security;
alter table public.memberships enable row level security;
alter table public.clinics enable row level security;
alter table public.plans enable row level security;
alter table public.subscriptions enable row level security;

create policy "users read role catalog" on public.roles for select to authenticated using (true);
create policy "users read permission catalog" on public.permissions for select to authenticated using (true);

create policy "members read own memberships" on public.memberships for select to authenticated using (user_id = (select auth.uid()));
create policy "admins manage memberships" on public.memberships for all to authenticated
  using (public.is_tenant_admin(tenant_id))
  with check (public.is_tenant_admin(tenant_id));

create policy "members read tenants" on public.tenants for select to authenticated using (public.is_tenant_member(id));
create policy "owners update tenants" on public.tenants for update to authenticated
  using (public.is_tenant_admin(id)) with check (public.is_tenant_admin(id));

create policy "users read own profile" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "users update own profile" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "members read clinics" on public.clinics for select to authenticated using (public.is_tenant_member(tenant_id));
create policy "admins manage clinics" on public.clinics for all to authenticated
  using (public.is_tenant_admin(tenant_id)) with check (public.is_tenant_admin(tenant_id));

create policy "members read active plans" on public.plans for select to authenticated using (active = true);
create policy "members read subscriptions" on public.subscriptions for select to authenticated using (public.is_tenant_member(tenant_id));
create policy "admins manage subscriptions" on public.subscriptions for update to authenticated
  using (public.is_tenant_admin(tenant_id)) with check (public.is_tenant_admin(tenant_id));

insert into public.roles (key, label, description) values
  ('super_admin', 'Super Admin', 'Administração global da plataforma'),
  ('owner', 'Proprietário', 'Responsável pela clínica e assinatura'),
  ('admin', 'Administrador', 'Gestão operacional do tenant'),
  ('commercial_manager', 'Gestor comercial', 'Gestão de conversão e CRM'),
  ('doctor', 'Médico', 'Acesso profissional restrito'),
  ('secretary', 'Secretária', 'Atendimento e operação'),
  ('supervisor', 'Supervisor', 'Revisão de qualidade e equipe'),
  ('training_user', 'Usuário de treinamento', 'Acesso à academia e simulações')
on conflict (key) do nothing;

insert into public.permissions (key, label, description) values
  ('dashboard.read', 'Ver dashboard', 'Visualizar indicadores autorizados'),
  ('tenant.manage', 'Gerenciar tenant', 'Alterar configurações do tenant'),
  ('team.manage', 'Gerenciar equipe', 'Convidar e revisar membros'),
  ('ai.configure', 'Configurar IA', 'Alterar modo e limites da IA'),
  ('billing.manage', 'Gerenciar assinatura', 'Consultar e alterar assinatura')
on conflict (key) do nothing;

