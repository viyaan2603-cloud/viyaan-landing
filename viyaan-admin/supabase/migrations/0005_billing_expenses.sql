-- Viyaan admin, batch 2: quotes, invoices, business details and expenses.
-- Additive only: safe to run more than once. Run in the Supabase SQL editor.
-- These tables record what you charge and spend. No money moves through this software.

create table if not exists public.business_settings (
  id smallint primary key default 1 check (id = 1),
  name text not null default '' check (char_length(name) <= 160),
  address text not null default '' check (char_length(address) <= 500),
  phone text not null default '' check (char_length(phone) <= 30),
  email text not null default '' check (char_length(email) <= 200),
  tax_id text not null default '' check (char_length(tax_id) <= 40),
  pay_details text not null default '' check (char_length(pay_details) <= 600),
  terms text not null default '' check (char_length(terms) <= 1000),
  updated_at timestamptz not null default now()
);
insert into public.business_settings (id) values (1) on conflict (id) do nothing;

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('quote','invoice')),
  number text not null unique check (char_length(number) <= 30),
  project_id uuid references public.projects (id) on delete set null,
  bill_to text not null default '' check (char_length(bill_to) <= 500),
  issued_on date not null default current_date,
  due_on date,
  tax_percent numeric(5,2) not null default 0 check (tax_percent between 0 and 100),
  notes text not null default '' check (char_length(notes) <= 1000),
  status text not null default 'draft' check (status in ('draft','sent','accepted','declined','paid','void'))
);
create index if not exists documents_project_idx on public.documents (project_id);
create index if not exists documents_status_idx on public.documents (kind, status);

create table if not exists public.doc_items (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.documents (id) on delete cascade,
  position integer not null default 0,
  description text not null check (char_length(description) between 1 and 300),
  qty numeric(10,2) not null default 1 check (qty > 0 and qty <= 100000),
  rate numeric(12,2) not null default 0 check (rate >= 0 and rate <= 1000000000)
);
create index if not exists doc_items_doc_idx on public.doc_items (document_id, position);

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  project_id uuid references public.projects (id) on delete set null,
  spent_on date not null default current_date,
  title text not null check (char_length(title) between 1 and 160),
  amount numeric(12,2) not null check (amount > 0 and amount <= 1000000000),
  category text not null default 'other' check (category in ('domain','hosting','tools','software','other'))
);
create index if not exists expenses_project_idx on public.expenses (project_id);
create index if not exists expenses_date_idx on public.expenses (spent_on desc);

do $$
declare t text;
begin
  foreach t in array array['business_settings','documents','doc_items','expenses']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "admin all" on public.%I', t);
    execute format('create policy "admin all" on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;
