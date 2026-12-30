-- LifeOS v5 — sync entre aparelhos + caixa de entrada do Jarvis
-- Rodar uma vez no SQL Editor do Supabase (projeto qcdooflbskqfhtrdxrcl).
-- Não altera nutri_states nem habit_*.

create table if not exists public.life_states (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  settings jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.life_inbox (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('priority','note','idea','calendar','week')),
  payload jsonb not null default '{}'::jsonb,
  source text not null default 'jarvis',
  created_at timestamptz not null default now(),
  applied_at timestamptz
);

create index if not exists life_inbox_pending_idx
  on public.life_inbox (user_id, created_at)
  where applied_at is null;

alter table public.life_states enable row level security;
alter table public.life_inbox enable row level security;

drop policy if exists life_states_own on public.life_states;
create policy life_states_own on public.life_states
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists life_inbox_own on public.life_inbox;
create policy life_inbox_own on public.life_inbox
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Conferência
select table_name from information_schema.tables
where table_schema = 'public' and table_name in ('life_states','life_inbox')
order by table_name;
