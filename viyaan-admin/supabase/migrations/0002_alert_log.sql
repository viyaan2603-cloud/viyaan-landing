-- Viyaan admin, phase 2: remembers which reminders were already sent so none is sent twice.
-- Additive only: safe to run more than once. Run in the Supabase SQL editor.

create table if not exists public.alert_log (
  key text primary key check (char_length(key) <= 200),
  kind text not null check (char_length(kind) <= 40),
  sent_at timestamptz not null default now()
);
create index if not exists alert_log_sent_idx on public.alert_log (sent_at desc);

alter table public.alert_log enable row level security;

-- The reminders route writes with the server-only secret key, which bypasses these policies.
-- Signed-in admins can only read the log. Nobody else (including the public key) can touch it.
drop policy if exists "admin read alert log" on public.alert_log;
create policy "admin read alert log" on public.alert_log for select to authenticated using (public.is_admin());
