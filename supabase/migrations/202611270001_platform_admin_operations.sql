-- Operações persistentes do Super Admin.
-- Toda função valida private.platform_admins antes de alterar dados globais.

alter table public.tenants add column if not exists owner_name text;
alter table public.tenants add column if not exists owner_email text;

insert into public.plans (key, name, monthly_price_cents, limits) values
  ('essential', 'Essencial', 49000, '{"messages": 1000}'::jsonb),
  ('professional', 'Profissional', 99000, '{"messages": 5000}'::jsonb),
  ('premium', 'Premium', 189000, '{"messages": 20000}'::jsonb)
on conflict (key) do update set name = excluded.name, monthly_price_cents = excluded.monthly_price_cents, limits = excluded.limits, updated_at = now();

drop function if exists public.platform_list_tenants();

create or replace function public.platform_list_tenants()
returns table (
  id uuid,
  name text,
  slug text,
  status public.tenant_status,
  created_at timestamptz,
  owner_name text,
  owner_email text,
  active_members bigint,
  clinic_count bigint,
  plan_name text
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
    select t.id, t.name, t.slug, t.status, t.created_at, t.owner_name, t.owner_email,
      (select count(*) from public.memberships m where m.tenant_id = t.id and m.status = 'active'),
      (select count(*) from public.clinics c where c.tenant_id = t.id),
      (select p.name from public.subscriptions s join public.plans p on p.id = s.plan_id where s.tenant_id = t.id limit 1)
    from public.tenants t
    order by t.created_at desc;
end;
$$;

create or replace function public.platform_create_tenant(
  target_name text,
  target_owner_name text,
  target_owner_email text
)
returns jsonb
language plpgsql
security definer
set search_path = public, private, pg_temp
as $$
declare
  created_tenant public.tenants;
  created_clinic public.clinics;
  essential_plan uuid;
  base_slug text;
begin
  if not public.is_platform_admin() then
    raise exception 'platform admin required' using errcode = '42501';
  end if;
  if length(trim(target_name)) < 2 or length(trim(target_owner_name)) < 2 then
    raise exception 'invalid tenant data' using errcode = '22023';
  end if;
  if position('@' in trim(target_owner_email)) < 2 then
    raise exception 'invalid owner email' using errcode = '22023';
  end if;

  base_slug := trim(both '-' from regexp_replace(lower(trim(target_name)), '[^a-z0-9]+', '-', 'g'));
  if base_slug = '' then base_slug := 'clinica'; end if;

  insert into public.tenants (name, slug, owner_name, owner_email)
  values (trim(target_name), left(base_slug || '-' || substr(gen_random_uuid()::text, 1, 8), 80), trim(target_owner_name), lower(trim(target_owner_email)))
  returning * into created_tenant;

  insert into public.clinics (tenant_id, name)
  values (created_tenant.id, created_tenant.name)
  returning * into created_clinic;

  insert into public.memberships (tenant_id, user_id, role, status)
  values (created_tenant.id, (select auth.uid()), 'owner', 'active');

  select id into essential_plan from public.plans where key = 'essential' and active = true limit 1;
  if essential_plan is not null then
    insert into public.subscriptions (tenant_id, plan_id, status, provider, current_period_start, current_period_end)
    values (created_tenant.id, essential_plan, 'trialing', 'internal', now(), now() + interval '14 days');
  end if;

  insert into public.audit_logs (tenant_id, actor_user_id, action, entity_type, entity_id, metadata)
  values (created_tenant.id, (select auth.uid()), 'platform.tenant_created', 'tenant', created_tenant.id,
    jsonb_build_object('owner_email', created_tenant.owner_email, 'trial_days', 14));

  return jsonb_build_object(
    'tenant', to_jsonb(created_tenant),
    'clinic', to_jsonb(created_clinic),
    'plan', 'Essencial',
    'status', 'Trial'
  );
end;
$$;

revoke all on function public.platform_list_tenants() from public, anon;
revoke all on function public.platform_create_tenant(text, text, text) from public, anon;
grant execute on function public.platform_list_tenants() to authenticated;
grant execute on function public.platform_create_tenant(text, text, text) to authenticated;

