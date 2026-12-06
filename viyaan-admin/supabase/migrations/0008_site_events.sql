-- Counts of website actions (a page viewed, "Get your free demo" tapped, "Call now" tapped, WhatsApp tapped).
-- No names, no IP addresses, no cookies: only the event, the page path and the time.
create table if not exists public.site_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  event text not null check (char_length(event) <= 40),
  path text not null check (char_length(path) <= 120)
);
create index if not exists site_events_created_idx on public.site_events (created_at desc);
alter table public.site_events enable row level security;
-- no policies: only the website's server (service key) writes, and only the owner's admin reads.
create policy "owner reads site events" on public.site_events for select using (public.is_admin());
