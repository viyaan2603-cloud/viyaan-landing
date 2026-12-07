// Live checks against the deployed admin and its database rules. Needs LIVE_URL (the admin address).
// The database checks also need the Supabase address, anon key and service key (run with: node --env-file=.env.local).
// Nothing here signs in and nothing is written.
import assert from 'node:assert/strict';
import test from 'node:test';

const U = (process.env.LIVE_URL || '').replace(/\/$/, '');
const live = (name: string, fn: () => Promise<void>) => test(name, { skip: !U && 'set LIVE_URL' }, fn);
// A flaky connection must not look like a product failure: network errors are retried a few times, HTTP answers never are.
const tryFetch = async (url: string, init: RequestInit): Promise<Response> => {
  let last: unknown;
  for (let i = 0; i < 4; i++) { try { return await fetch(url, { ...init, signal: AbortSignal.timeout(15000) }); } catch (e) { last = e; await new Promise((r) => setTimeout(r, 800 * (i + 1))); } }
  throw last;
};
const get = (p: string, init: RequestInit = {}) => tryFetch(U + p, { redirect: 'manual', ...init });

const PAGES = ['/', '/enquiries', '/enquiries/00000000-0000-0000-0000-000000000000', '/clients', '/clients/00000000-0000-0000-0000-000000000000', '/clients/renewals', '/projects', '/projects/tasks', '/projects/upcoming', '/projects/00000000-0000-0000-0000-000000000000', '/billing', '/billing/expenses', '/billing/settings', '/content', '/insights', '/alerts', '/templates', '/print/00000000-0000-0000-0000-000000000000', '/api/export/enquiries', '/security', '/print/contract/00000000-0000-0000-0000-000000000000', '/login/verify'];
for (const p of PAGES) live(`signed out: ${p} goes to the sign-in page`, async () => {
  const r = await get(p);
  assert.ok([302, 303, 307, 308].includes(r.status), String(r.status));
  assert.match(r.headers.get('location') || '', /\/login|\/setup/);
});
live('sign-in page loads', async () => { const r = await get('/login'); assert.equal(r.status, 200); assert.match(await r.text(), /Sign in/i); });
live('sign-in page is not indexed by search engines', async () => { const r = await get('/login'); const t = await r.text(); assert.ok(/noindex/i.test(t) || /noindex/i.test(r.headers.get('x-robots-tag') || '')); });
live('reminder route refuses a call with no secret', async () => assert.ok([401, 403, 404, 405].includes((await get('/api/cron/reminders', { method: 'POST' })).status)));
live('reminder route refuses a wrong secret', async () => assert.ok([401, 403].includes((await get('/api/cron/reminders', { method: 'POST', headers: { Authorization: 'Bearer wrong' } })).status)));
live('reminder route refuses GET with a wrong secret', async () => assert.ok([401, 403, 405].includes((await get('/api/cron/reminders', { headers: { Authorization: 'Bearer wrong' } })).status)));
live('no source maps or config files are served', async () => { for (const p of ['/wrangler.jsonc', '/.env', '/.env.local', '/package.json', '/_next/static/chunks/main.js.map']) assert.notEqual((await get(p)).status, 200, p); });
live('pages are not framed by other sites', async () => { const r = await get('/login'); const h = (r.headers.get('x-frame-options') || '') + (r.headers.get('content-security-policy') || ''); assert.match(h, /DENY|SAMEORIGIN|frame-ancestors/i); });
live('responses carry nosniff', async () => assert.match((await get('/login')).headers.get('x-content-type-options') || '', /nosniff/i));

// ---- Database rules: the public key must read nothing. Every table has one "admin only" policy for all actions and no public policy,
// so a table that hides its rows from the public key also refuses its writes. These checks only read; nothing is written or deleted. ----
const DB = process.env.NEXT_PUBLIC_SUPABASE_URL, ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, SVC = process.env.SUPABASE_SERVICE_ROLE_KEY;
const dbTest = (name: string, fn: () => Promise<void>) => test(name, { skip: (!DB || !ANON || !SVC) && 'needs the Supabase variables' }, fn);
const TABLES = ['admins', 'enquiries', 'clients', 'projects', 'tasks', 'milestones', 'payments', 'documents', 'doc_items', 'expenses', 'renewals', 'message_templates', 'faqs', 'reviews', 'site_prices', 'activities', 'audit_log', 'alert_log', 'site_events', 'bot_sessions'];
const rest = (path: string, key: string, init: RequestInit = {}) => tryFetch(`${DB}/rest/v1/${path}`, { ...init, headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Prefer: 'count=exact', ...(init.headers || {}) } });
for (const t of TABLES) {
  dbTest(`database: the public key reads no rows of ${t}`, async () => {
    const r = await rest(`${t}?select=*&limit=1`, ANON!);
    if (r.ok) assert.deepEqual(await r.json(), []);
    else assert.ok([401, 403, 404].includes(r.status), String(r.status));
  });
}
dbTest('database: public key sees nothing even where rows exist', async () => {
  let checked = 0;
  for (const t of TABLES) {
    const r = await rest(`${t}?select=*&limit=1`, SVC!, { headers: { Prefer: 'count=exact' } });
    if (!r.ok || !Array.isArray(await r.clone().json()) || !(await r.json()).length) continue;
    const a = await rest(`${t}?select=*&limit=1`, ANON!);
    if (a.ok) assert.deepEqual(await a.json(), [], `${t} leaks rows to the public key`);
    checked++;
  }
  assert.ok(checked >= 2, 'expected at least two tables with rows to check');
});
