-- Where the Telegram enquiry bot remembers each chat between messages. Server only: RLS on and no policies,
-- so the public key can neither read nor write it. Old chats are deleted by the bot after a day.
create table if not exists public.bot_sessions (
  chat_id bigint primary key,
  step text not null,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.bot_sessions enable row level security;
