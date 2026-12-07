-- Tasks get a priority so the task board can show urgent work first. Additive only.
alter table public.tasks add column if not exists priority text not null default 'normal' check (priority in ('low','normal','high'));
create index if not exists tasks_due_idx on public.tasks (due_date) where status <> 'done';
