// Checks the live site from outside, like an attacker or a customer would.  Run:  LIVE_URL=https://... npm run test:live
// Kept to a few calls on the enquiry route on purpose: it is rate-limited, and these checks must never save fake enquiries.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const U = (process.env.LIVE_URL || '').replace(/\/$/, '');
const live = U ? test : test.skip;
// Network errors are retried a few times, so a flaky connection never looks like a product failure. HTTP answers are never retried.
const tryFetch = async (url: string, init: RequestInit): Promise<Response> => {
  let last: unknown;
  for (let i = 0; i < 4; i++) { try { return await fetch(url, { ...init, signal: AbortSignal.timeout(15000) }); } catch (e) { last = e; await new Promise((r) => setTimeout(r, 800 * (i + 1))); } }
  throw last;
};
const get = (p: string, init: RequestInit = {}) => tryFetch(U + p, { redirect: 'manual', ...init });
const post = (p: string, body: unknown, headers: Record<string, string> = {}) => tryFetch(U + p, { method: 'POST', redirect: 'manual', headers: { 'Content-Type': 'application/json', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) });

for (const p of ['/', '/contact', '/faq', '/terms', '/privacy', '/cookies', '/how-we-work', '/services/websites', '/services/booking-systems', '/services/business-software', '/services/ai-automation', '/services/customer-retention', '/reviews', '/blog'])
  live(`page loads: ${p}`, async () => { const r = await get(p); assert.equal(r.status, 200); });

live('unknown page is a clean 404', async () => { const r = await get('/no-such-page-xyz'); assert.equal(r.status, 404); assert.ok(!/at .*\.(js|ts):\d+/.test(await r.text())); });
live('old /chat page is gone', async () => assert.equal((await get('/chat')).status, 404));

for (const h of ['x-content-type-options', 'x-frame-options', 'referrer-policy', 'permissions-policy', 'strict-transport-security', 'content-security-policy', 'cross-origin-opener-policy'])
  live(`security header present: ${h}`, async () => { const r = await get('/'); assert.ok(r.headers.get(h), h); });
live('server does not reveal its framework', async () => assert.equal((await get('/')).headers.get('x-powered-by'), null));
live('CSP blocks framing and plugins', async () => { const c = (await get('/')).headers.get('content-security-policy') || ''; assert.match(c, /frame-ancestors 'none'/); assert.match(c, /object-src 'none'/); });
live('home page has no cookies set', async () => assert.equal((await get('/')).headers.get('set-cookie'), null));

for (const p of ['/.env', '/.env.local', '/.git/config', '/package.json', '/wrangler.jsonc', '/admin', '/_next/static/chunks/main.js.map'])
  live(`not exposed: ${p}`, async () => assert.notEqual((await get(p)).status, 200));

live('robots.txt and sitemap exist', async () => { assert.equal((await get('/robots.txt')).status, 200); assert.equal((await get('/sitemap.xml')).status, 200); });

// Telegram webhook
live('telegram: no secret is rejected', async () => assert.equal((await post('/api/telegram', {})).status, 401));
live('telegram: wrong secret is rejected', async () => assert.equal((await post('/api/telegram', {}, { 'x-telegram-bot-api-secret-token': 'wrong' })).status, 401));
live('telegram: GET is not allowed', async () => assert.ok([404, 405].includes((await get('/api/telegram')).status)));
live('telegram: secret in the URL does not work', async () => assert.equal((await post('/api/telegram?secret=abc', {})).status, 401));

// Enquiry route (each call below ends before anything is saved)
live('enquiry: other origin is refused', async () => assert.equal((await post('/api/enquiry', {}, { Origin: 'https://evil.example' })).status, 403));
live('enquiry: no consent is refused', async () => assert.equal((await post('/api/enquiry', { name: 'T', phone: '9876543210', message: 'x', consent: false }, { Origin: U })).status, 400));
live('enquiry: broken JSON is refused', async () => assert.equal((await post('/api/enquiry', '{not json', { Origin: U })).status, 400));
live('enquiry: oversized body is refused', async () => assert.equal((await post('/api/enquiry', 'x'.repeat(9000), { Origin: U })).status, 413));
live('enquiry: GET is not allowed', async () => assert.ok([404, 405].includes((await get('/api/enquiry')).status)));

// Tracking route
live('track: unknown event is refused', async () => { const r = await post('/api/track', { event: 'drop_table', path: '/' }, { Origin: U }); assert.ok([400, 204].includes(r.status)); });
live('track: other origin is refused', async () => assert.ok([403, 400].includes((await post('/api/track', { event: 'view', path: '/' }, { Origin: 'https://evil.example' })).status)));

// Legal pages carry the new business terms
live('terms mention maintenance, refund and notice', async () => { const t = await (await get('/terms')).text(); assert.match(t, /25%/); assert.match(t, /30 days/); assert.match(t, /No commission/i); });
live('privacy mentions the chat and Telegram', async () => { const t = await (await get('/privacy')).text(); assert.match(t, /Telegram/); assert.match(t, /I agree/); assert.match(t, /phone, tablet or computer/); });
