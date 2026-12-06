-- Viyaan admin, batch 3: renewals (domains, hosting, maintenance plans) so a paid-for service is never missed.
-- Additive only: safe to run more than once. Run in the Supabase SQL editor.

create table if not exists public.renewals (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  client_id uuid references public.clients (id) on delete set null,
  kind text not null default 'other' check (kind in ('domain','hosting','maintenance','other')),
  title text not null check (char_length(title) between 1 and 160),
  renews_on date not null,
  amount numeric(12,2) check (amount is null or (amount >= 0 and amount <= 1000000000)),
  notes text not null default '' check (char_length(notes) <= 1000)
);
create index if not exists renewals_date_idx on public.renewals (renews_on);

alter table public.renewals enable row level security;
drop policy if exists "admin all" on public.renewals;
create policy "admin all" on public.renewals for all to authenticated using (public.is_admin()) with check (public.is_admin());
