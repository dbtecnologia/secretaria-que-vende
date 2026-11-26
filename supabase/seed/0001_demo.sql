-- Seed opcional: catálogo de planos sem clientes ou dados reais.
insert into public.plans (key, name, monthly_price_cents, limits)
values
  ('essential', 'Essencial', 19700, '{"users": 3, "clinics": 1, "whatsapp_numbers": 1, "ai_messages": 1000}'::jsonb),
  ('professional', 'Profissional', 39700, '{"users": 10, "clinics": 3, "whatsapp_numbers": 3, "ai_messages": 5000}'::jsonb),
  ('premium', 'Premium', 69700, '{"users": 30, "clinics": 10, "whatsapp_numbers": 10, "ai_messages": 15000}'::jsonb)
on conflict (key) do update set
  name = excluded.name,
  monthly_price_cents = excluded.monthly_price_cents,
  limits = excluded.limits;

