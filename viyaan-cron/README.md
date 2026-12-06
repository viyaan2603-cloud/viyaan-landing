# viyaan-cron
Tiny Cloudflare Worker that calls the admin app's reminder route every 5 minutes.
Deploy: `npx wrangler deploy` then `npx wrangler secret put CRON_SECRET` (same value as the admin app) and set ADMIN_URL below.
