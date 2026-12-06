-- Viyaan admin, phase 3: more detail on each project, plus milestones.
-- Additive only: safe to run more than once. Run in the Supabase SQL editor.

alter table public.projects add column if not exists description text not null default '' check (char_length(description) <= 4000);
alter table public.projects add column if not exists start_date date;
alter table public.projects add column if not exists live_url text check (live_url is null or (char_length(live_url) <= 300 and live_url ~* '^https?://'));
alter table public.projects add column if not exists repo_url text check (repo_url is null or (char_length(repo_url) <= 300 and repo_url ~* '^https?://'));
alter table public.projects add column if not exists priority text not null default 'normal' check (priority in ('low','normal','high'));
alter table public.projects add column if not exists notes text not null default '' check (char_length(notes) <= 8000);

create table if not exists public.milestones (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  project_id uuid not null references public.projects (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  due_date date,
  done boolean not null default false
);
create index if not exists milestones_project_idx on public.milestones (project_id, due_date);

alter table public.milestones enable row level security;
drop policy if exists "admin all" on public.milestones;
create policy "admin all" on public.milestones for all to authenticated using (public.is_admin()) with check (public.is_admin());
