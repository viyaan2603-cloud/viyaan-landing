-- A timeline of what happened with each enquiry or client: notes, calls, messages, status changes.
-- Additive only. Row-level security is on, and only listed admins can read or write. No anon access.
create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  entity text not null check (entity in ('enquiry','client')),
  entity_id uuid not null,
  kind text not null default 'note' check (kind in ('note','call','whatsapp','email','meeting','status')),
  body text not null check (char_length(body) between 1 and 2000)
);
create index if not exists activities_entity_idx on public.activities (entity, entity_id, created_at desc);

alter table public.activities enable row level security;
drop policy if exists "admin all" on public.activities;
create policy "admin all" on public.activities for all to authenticated using (public.is_admin()) with check (public.is_admin());
