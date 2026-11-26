-- Backend seguro: remove recursão de RLS, centraliza auditoria e limita grants.
-- Funções SECURITY DEFINER ficam no schema privado e só são executáveis por usuários autenticados.

create schema if not exists private;
revoke all on schema private from public;
revoke all on schema private from anon, authenticated;
grant usage on schema private to authenticated;

drop policy if exists "admins manage memberships" on public.memberships;
drop policy if exists "members read tenants" on public.tenants;
drop policy if exists "owners update tenants" on public.tenants;
drop policy if exists "members read clinics" on public.clinics;
drop policy if exists "admins manage clinics" on public.clinics;
drop policy if exists "members read subscriptions" on public.subscriptions;
drop policy if exists "admins manage subscriptions" on public.subscriptions;

drop function if exists public.is_tenant_member(uuid);
drop function if exists public.is_tenant_admin(uuid);

create or replace function private.is_tenant_member(target_tenant_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select (select auth.uid()) is not null
    and exists (
      select 1
      from public.memberships m
      where m.tenant_id = target_tenant_id
        and m.user_id = (select auth.uid())
        and m.status = 'active'
    );
$$;

create or replace function private.is_tenant_admin(target_tenant_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select (select auth.uid()) is not null
    and exists (
      select 1
      from public.memberships m
      where m.tenant_id = target_tenant_id
        and m.user_id = (select auth.uid())
        and m.status = 'active'
        and m.role in ('super_admin', 'owner', 'admin', 'supervisor')
    );
$$;

revoke all on function private.is_tenant_member(uuid) from public;
revoke all on function private.is_tenant_admin(uuid) from public;
grant execute on function private.is_tenant_member(uuid) to authenticated;
grant execute on function private.is_tenant_admin(uuid) to authenticated;

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  actor_user_id uuid not null references auth.users(id) on delete restrict,
  action text not null check (char_length(action) between 3 and 120),
  entity_type text not null check (char_length(entity_type) between 2 and 80),
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists audit_logs_tenant_created_idx on public.audit_logs (tenant_id, created_at desc);
create index if not exists audit_logs_actor_created_idx on public.audit_logs (actor_user_id, created_at desc);
alter table public.audit_logs enable row level security;

create policy "tenant admins read audit logs" on public.audit_logs
  for select to authenticated
  using (private.is_tenant_admin(tenant_id));

create policy "members insert own audit logs" on public.audit_logs
  for insert to authenticated
  with check (
    actor_user_id = (select auth.uid())
    and private.is_tenant_member(tenant_id)
  );

create policy "members read tenants" on public.tenants
  for select to authenticated
  using (private.is_tenant_member(id));

create policy "admins update tenants" on public.tenants
  for update to authenticated
  using (private.is_tenant_admin(id))
  with check (private.is_tenant_admin(id));

create policy "admins manage memberships" on public.memberships
  for all to authenticated
  using (private.is_tenant_admin(tenant_id))
  with check (private.is_tenant_admin(tenant_id));

create policy "members read clinics" on public.clinics
  for select to authenticated
  using (private.is_tenant_member(tenant_id));

create policy "admins manage clinics" on public.clinics
  for all to authenticated
  using (private.is_tenant_admin(tenant_id))
  with check (private.is_tenant_admin(tenant_id));

create policy "members read subscriptions" on public.subscriptions
  for select to authenticated
  using (private.is_tenant_member(tenant_id));

create policy "admins update subscriptions" on public.subscriptions
  for update to authenticated
  using (private.is_tenant_admin(tenant_id))
  with check (private.is_tenant_admin(tenant_id));

revoke all on public.roles, public.permissions, public.tenants, public.profiles, public.memberships, public.clinics, public.plans, public.subscriptions, public.audit_logs from anon;
grant select on public.roles, public.permissions, public.tenants, public.profiles, public.memberships, public.clinics, public.plans, public.subscriptions, public.audit_logs to authenticated;
grant update on public.tenants, public.profiles, public.memberships, public.clinics, public.subscriptions to authenticated;
grant insert on public.audit_logs to authenticated;

-- Administradores globais ficam fora do schema exposto e são provisionados manualmente
-- após o usuário existir no Supabase Auth.
create table if not exists private.platform_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
revoke all on private.platform_admins from public, anon, authenticated;

create or replace function public.is_platform_admin()
returns boolean
language sql
stable
security definer
set search_path = private, pg_temp
as $$
  select (select auth.uid()) is not null
    and exists (
      select 1 from private.platform_admins p
      where p.user_id = (select auth.uid()) and p.active = true
    );
$$;

revoke all on function public.is_platform_admin() from public, anon;
grant execute on function public.is_platform_admin() to authenticated;

create or replace function public.platform_overview()
returns jsonb
language plpgsql
stable
security definer
set search_path = public, private, pg_temp
as $$
begin
  if not public.is_platform_admin() then
    raise exception 'platform admin required' using errcode = '42501';
  end if;

  return jsonb_build_object(
    'active_tenants', (select count(*) from public.tenants where status = 'active'),
    'onboarding_tenants', (select count(*) from public.tenants where status = 'trial'),
    'users', (select count(distinct user_id) from public.memberships where status = 'active'),
    'mrr_cents', coalesce((select sum(p.monthly_price_cents) from public.subscriptions s join public.plans p on p.id = s.plan_id where s.status in ('trialing', 'active')), 0),
    'audit_events_30d', (select count(*) from public.audit_logs where created_at >= now() - interval '30 days')
  );
end;
$$;

create or replace function public.platform_list_tenants()
returns table (
  id uuid,
  name text,
  slug text,
  status public.tenant_status,
  created_at timestamptz,
  active_members bigint,
  clinic_count bigint
)
language plpgsql
stable
security definer
set search_path = public, private, pg_temp
as $$
begin
  if not public.is_platform_admin() then
    raise exception 'platform admin required' using errcode = '42501';
  end if;

  return query
    select t.id, t.name, t.slug, t.status, t.created_at,
      (select count(*) from public.memberships m where m.tenant_id = t.id and m.status = 'active'),
      (select count(*) from public.clinics c where c.tenant_id = t.id)
    from public.tenants t
    order by t.created_at desc;
end;
$$;

create or replace function public.platform_update_tenant(target_tenant_id uuid, next_status public.tenant_status)
returns public.tenants
language plpgsql
security definer
set search_path = public, private, pg_temp
as $$
declare updated_tenant public.tenants;
begin
  if not public.is_platform_admin() then
    raise exception 'platform admin required' using errcode = '42501';
  end if;

  update public.tenants
  set status = next_status, updated_at = now()
  where id = target_tenant_id
  returning * into updated_tenant;
  if updated_tenant.id is null then raise exception 'tenant not found' using errcode = 'P0002'; end if;
  insert into public.audit_logs (tenant_id, actor_user_id, action, entity_type, entity_id, metadata)
  values (updated_tenant.id, (select auth.uid()), 'platform.tenant_status_updated', 'tenant', updated_tenant.id, jsonb_build_object('status', next_status));
  return updated_tenant;
end;
$$;

revoke all on function public.platform_overview() from public, anon;
revoke all on function public.platform_list_tenants() from public, anon;
revoke all on function public.platform_update_tenant(uuid, public.tenant_status) from public, anon;
grant execute on function public.platform_overview() to authenticated;
grant execute on function public.platform_list_tenants() to authenticated;
grant execute on function public.platform_update_tenant(uuid, public.tenant_status) to authenticated;

