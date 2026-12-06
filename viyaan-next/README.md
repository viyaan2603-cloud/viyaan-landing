# Viyaan website (Next.js)

The Viyaan Software & AI Studio site: Next.js 16 (App Router), deployed to Cloudflare Workers with `@opennextjs/cloudflare`.
This is a faithful port of the earlier Vite site (`D:\mycom\site`, kept as the reference). All ten pages are static.

## Run

```
npm install
npm run dev        # http://localhost:3000
npm run build      # Next.js build (also type-checks)
npm start          # serve the build
npm run preview    # build for Cloudflare and run it in the Workers runtime (see Windows note)
npm run deploy     # build and deploy to Cloudflare (needs `wrangler login`; do not run until the domain is ready)
```

## Settings (`.env.local`, see `.env.example`)

- `NEXT_PUBLIC_SITE_URL`: the public address with no trailing slash (for example `https://yourname.com`). Used for the sitemap, robots, share cards and search-engine data. Set it before the first deploy.
- `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`: not used yet. `lib/supabase.ts` is ready for when a database is added.

## Layout

- `app/`: pages (`page.tsx` per route), `layout.tsx` (fonts, header, footer, search-engine data), `sitemap.ts`, `robots.ts`, `globals.css` (all styles).
- `components/`: `Header`, `Footer`, `EnquiryForm`, `Logo`, and `Boot` (the one client component: menu, fade-ins, the 3D V, the services carousel, forms, cookie panel).
- `lib/legacy/`: plain scripts ported from the Vite site: `forms.js`, `consent.js`, `reviews.js`, `hero.js` (3D V), `carousel.js` (services), `config.js` (contact details, analytics IDs), `logo.js`.
- Links are plain `<a>` tags, so each page is a full page load, like the old site.

## Contact details and reviews

Change the phone, WhatsApp and email in `lib/legacy/config.js` and in `components/Footer.tsx`, `app/privacy`, `app/terms`, `app/cookies`, `app/contact`, and the home page contact section (they show the same details as text and in `tel:` and `mailto:` links, and the JSON-LD in `app/layout.tsx`).
Reviews are not stored here. `lib/legacy/reviews.js` holds a list that starts empty; real reviews are added by hand (a CMS/CRM is planned to handle them).

## Forms

They never store anything: they open WhatsApp or the email app with the message already written. The enquiry form has an optional budget range. If a database is added later, update `app/privacy/page.tsx` first.

## Security headers

`next.config.ts` sets HSTS, nosniff, frame, referrer, permissions and a Content-Security-Policy (production only).
**The CSP allows `'unsafe-inline'` scripts**, because Next.js writes small inline scripts into every page. The earlier Vite site used a stricter hash-based policy. A nonce-based CSP is possible (Next.js middleware) but makes pages render per request instead of being static. Decide this before launch.
Test the headers on the real host after deploy (`curl -I https://yourdomain/`).

## Windows note

OpenNext's Cloudflare adapter has limited Windows support. If `npm run preview` or `npm run deploy` fails here, run it in WSL2 or from a CI service (GitHub Actions), or deploy from Cloudflare's own build service.

## Not done yet (owner steps)

1. Set `NEXT_PUBLIC_SITE_URL` to the real .com.
2. Add the domain in Cloudflare and point the Hostinger domain to it (usually by changing the nameservers at Hostinger to the two Cloudflare gives you).
3. Deploy, then test headers, forms, and the carousel on the real address.
4. Lawyer review of the privacy policy, terms and cookie policy.

## Production (Cloudflare Workers, no domain yet)
- Site: https://viyaan-site.workspace-mockup-sandbox.workers.dev  (`npm run deploy`)
- Admin: https://viyaan-admin.workspace-mockup-sandbox.workers.dev (in `viyaan-admin`, `npm run deploy`)
- Reminders: `viyaan-cron` worker calls the admin reminder route every 5 minutes.
- Secrets live in each Worker (`wrangler secret put`), never in git. NEXT_PUBLIC_* values are baked in at build time, so rebuild after changing them.
- Telegram bot webhook points at `/api/telegram` on the site and is protected by TELEGRAM_WEBHOOK_SECRET. After the real domain is added, update NEXT_PUBLIC_SITE_URL and ADMIN_URL, rebuild, and call setWebhook again.
- Tests: `npm test` (221 script, privacy, security and legal-wording tests) and `LIVE_URL=<site> npm run test:live` (47 checks of the live site).
