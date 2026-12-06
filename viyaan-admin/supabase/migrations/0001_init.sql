-- Viyaan admin: CRM, project management and content tables.
-- Run once in the Supabase SQL editor (or with the Supabase CLI) after the project is created.
-- Every table has row-level security on. Only people listed in public.admins can read or write.
-- The public website never reads these tables. It only inserts enquiries, from a server route using the secret key.

create extension if not exists pgcrypto;

create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ---------- CRM ----------
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 120),
  phone text check (char_length(phone) <= 30),
  email text check (char_length(email) <= 200),
  need text check (char_length(need) <= 120),
  budget text check (char_length(budget) <= 60),
  message text not null check (char_length(message) between 1 and 4000),
  consent_at timestamptz not null,
  marketing_ok boolean not null default false,
  status text not null default 'new' check (status in ('new','contacted','preview_sent','quoted','won','lost')),
  notes text not null default '' check (char_length(notes) <= 8000),
  last_contact_at timestamptz,
  check (phone is not null or email is not null)
);
create index if not exists enquiries_status_idx on public.enquiries (status, created_at desc);

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 120),
  business text check (char_length(business) <= 160),
  phone text check (char_length(phone) <= 30),
  email text check (char_length(email) <= 200),
  notes text not null default '' check (char_length(notes) <= 8000),
  enquiry_id uuid references public.enquiries (id) on delete set null
);

-- ---------- Projects and tasks ----------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  client_id uuid references public.clients (id) on delete set null,
  name text not null check (char_length(name) between 1 and 160),
  status text not null default 'pending' check (status in ('pending','running','paused','done')),
  quote_amount numeric(12,2) not null default 0 check (quote_amount >= 0),
  due_date date
);
create index if not exists projects_status_idx on public.projects (status);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  project_id uuid not null references public.projects (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  status text not null default 'todo' check (status in ('todo','doing','review','done')),
  due_date date
);
create index if not exists tasks_project_idx on public.tasks (project_id, status);

-- Payments are records of money received. No money moves through this software.
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  amount numeric(12,2) not null check (amount > 0),
  paid_on date not null default current_date,
  note text not null default '' check (char_length(note) <= 300)
);
create index if not exists payments_project_idx on public.payments (project_id);

-- ---------- Content (CMS) ----------
create table if not exists public.site_prices (
  service_key text primary key check (service_key in ('web','book','soft','ai','ret','new')),
  from_amount integer check (from_amount is null or from_amount >= 0),
  line text not null default '' check (char_length(line) <= 300),
  updated_at timestamptz not null default now()
);

create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  position integer not null default 0,
  question text not null check (char_length(question) between 1 and 200),
  answer text not null check (char_length(answer) between 1 and 3000),
  published boolean not null default true
);

-- Only genuine reviews. Hand-entered by the owner, or approved from customers who asked to be published.
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 120),
  business text check (char_length(business) <= 160),
  rating smallint not null check (rating between 1 and 5),
  body text not null check (char_length(body) between 1 and 2000),
  published boolean not null default false
);

-- ---------- Audit log ----------
create table if not exists public.audit_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  user_id uuid,
  action text not null,
  entity text not null,
  entity_id text
);

-- ---------- Row-level security ----------
alter table public.admins enable row level security;
alter table public.enquiries enable row level security;
alter table public.clients enable row level security;
alter table public.projects enable row level security;
alter table public.tasks enable row level security;
alter table public.payments enable row level security;
alter table public.site_prices enable row level security;
alter table public.faqs enable row level security;
alter table public.reviews enable row level security;
alter table public.audit_log enable row level security;

do $$
declare t text;
begin
  foreach t in array array['enquiries','clients','projects','tasks','payments','site_prices','faqs','reviews']
  loop
    execute format('drop policy if exists "admin all" on public.%I', t);
    execute format('create policy "admin all" on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

drop policy if exists "admin read own row" on public.admins;
create policy "admin read own row" on public.admins for select to authenticated using (user_id = auth.uid());

drop policy if exists "admin read audit" on public.audit_log;
create policy "admin read audit" on public.audit_log for select to authenticated using (public.is_admin());
drop policy if exists "admin write audit" on public.audit_log;
create policy "admin write audit" on public.audit_log for insert to authenticated with check (public.is_admin());

-- No policy for the anon role anywhere: the public website and anyone with the public key can read and write nothing.
-- After you create your own sign-in user in Supabase, run this once, with your user's id:
--   insert into public.admins (user_id) values ('<your user id>');
