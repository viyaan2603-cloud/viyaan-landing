-- Viyaan admin, batch 1: follow-up dates and reply templates.
-- Additive only: safe to run more than once. Run in the Supabase SQL editor.

alter table public.enquiries add column if not exists follow_up_on date;
alter table public.clients add column if not exists follow_up_on date;
create index if not exists enquiries_followup_idx on public.enquiries (follow_up_on) where follow_up_on is not null;
create index if not exists clients_followup_idx on public.clients (follow_up_on) where follow_up_on is not null;

create table if not exists public.message_templates (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('enquiry','project')),
  title text not null check (char_length(title) between 1 and 80),
  body text not null check (char_length(body) between 1 and 1000),
  position integer not null default 0
);
alter table public.message_templates enable row level security;
drop policy if exists "admin all" on public.message_templates;
create policy "admin all" on public.message_templates for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Starter wording, added only when the table is empty. Edit it in the admin under Templates.
insert into public.message_templates (kind, title, body, position)
select * from (values
  ('enquiry', 'First reply', E'Hi {name}, thank you for contacting Viyaan Software & AI Studio about {need}. I have read your message. Could you tell me a little more about what you need and when you would like it ready? I will send you a clear plan and price.', 1),
  ('enquiry', 'Following up', E'Hi {name}, just checking in about {need}. Are you still interested? I am happy to answer any questions.', 2),
  ('enquiry', 'Quote sent', E'Hi {name}, I have sent you the quote for {need}. Please tell me if anything is unclear. I can start as soon as you confirm.', 3),
  ('project', 'Payment reminder', E'Hi {name}, a gentle reminder that {amount_due} is pending for {project}. Please let me know once it is paid, or if you need the details again. Thank you.', 1),
  ('project', 'Work delivered', E'Hi {name}, {project} is ready. Please have a look and tell me if anything needs a change. Thank you for working with us.', 2),
  ('project', 'Progress update', E'Hi {name}, a quick update on {project}: work is going well and the planned date is {due_date}. I will message you as soon as there is something to review.', 3)
) as v(kind, title, body, position)
where not exists (select 1 from public.message_templates);
