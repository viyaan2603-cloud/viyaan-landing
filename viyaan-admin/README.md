# Viyaan admin

Private CRM, project management and content app for Viyaan. It is separate from the public website (`../viyaan-next`).

- **Dashboard and enquiries** (Corbel look): enquiries saved from the website form, status, notes, "make a client", win rate.
- **Clients, projects and tasks** (Fernly look): projects, a task board (To do, Doing, Review, Done), payments received and money still due.
- **Content and insights** (Serf look): starting prices, FAQ, reviews, and enquiry counts by period and service.
- Sign-in only. Every page and every action checks the owner on the server. Every change is written to `audit_log`.

## What you do (owner steps)

1. Create a Supabase project (free plan is enough to start). Choose the region nearest you.
2. In the SQL editor, run `supabase/migrations/0001_init.sql`.
3. Supabase, Authentication: turn **off** "Allow new users to sign up". Add your own user (email and a strong password). Turn on two-step sign-in for your own account if offered.
4. Copy your user's id and run: `insert into public.admins (user_id) values ('<your user id>');`
5. Copy `.env.example` to `.env.local` and fill in the project URL and the anon key (Project settings, API).
6. `npm install`, then `npm run dev` and open http://localhost:3200.
7. For the public website to save enquiries, give it the same URL plus the **service role key** as a server-only secret (`SUPABASE_SERVICE_ROLE_KEY`). Never put that key in a `NEXT_PUBLIC_` variable or in this app's browser code.
8. Back up: Supabase's free plan has no automatic backups. Export the tables regularly, or upgrade, and try a restore once.

## Safety notes

- Row-level security is on for every table. The public key can read and write nothing. Only users in `public.admins` can.
- Public sign-up must stay off. Even if it were on, a stranger would not be in `admins` and would see nothing.
- Payments here are records of money received. No money moves through this software.
- Not yet tested against a real database. It type-checks and builds, and every page redirects to sign-in. Test each screen once the project exists.

## Deploy

Not set up yet. It needs its own address, such as `admin.<your domain>`, behind sign-in. The public site and this app are built and deployed separately.

## Phone alerts and reminders

- **New enquiry**: the website sends a Telegram message the moment an enquiry is saved (needs `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` in both apps).
- **Reminders**: `GET/POST /api/cron/reminders` with header `Authorization: Bearer <CRON_SECRET>`. It messages you about enquiries still "New" after 15 minutes and again after 2 hours, and about projects due within 2 days or overdue. Each reminder is recorded in `alert_log`, so it is sent once.
- Needs `CRON_SECRET` (32+ characters), `SUPABASE_SERVICE_ROLE_KEY`, and the migration `supabase/migrations/0002_alert_log.sql`.
- Something must call the route every 5 minutes once the admin is hosted (a Cloudflare cron trigger or a free pinger that can send a header). Nothing calls it from a laptop on its own.

## What is in the admin

- **Today**: a "Needs you now" list (unanswered enquiries, follow-ups, deadlines, milestones, renewals, unpaid finished projects), then the numbers.
- **Enquiries and Clients**: stages, notes, follow-up dates, WhatsApp reply templates (edit them at `/templates`), renewals at `/clients/renewals`.
- **Projects**: details, milestones, tasks, payments, expenses, profit, quotes and invoices.
- **Money**: quotes and invoices with a printable page, business details, expenses.
- **Alerts**: phone alert test and data backup downloads (`/api/export/everything` and one CSV per list).
- Database changes are in `supabase/migrations/0001` to `0006`, all safe to run more than once.
