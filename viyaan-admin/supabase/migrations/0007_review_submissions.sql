-- Viyaan admin, batch 4: reviews can now be sent from the website and wait for your approval.
-- Additive only: safe to run more than once. Run in the Supabase SQL editor.

alter table public.reviews add column if not exists service text check (service is null or char_length(service) <= 80);
alter table public.reviews add column if not exists consent_at timestamptz;
alter table public.reviews add column if not exists source text not null default 'owner' check (source in ('owner','website'));
-- Visitor submissions arrive unpublished. The website only ever shows rows where published is true.
create index if not exists reviews_published_idx on public.reviews (published, created_at desc);
