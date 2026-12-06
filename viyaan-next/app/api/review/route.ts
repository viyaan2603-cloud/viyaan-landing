import { NextResponse } from 'next/server';
import { notifyOwner } from '@/lib/notify';

// Saves a review sent from the website. It is stored as NOT published: nothing appears on the site until
// the owner approves it in the Viyaan admin app. Uses the server-only secret key; no public key can read or write this table.

const hits = new Map<string, number[]>(); // best effort, per server instance
const text = (v: unknown, max: number) => String(v ?? '').replace(/\r/g, '').trim().slice(0, max);

export async function POST(req: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return new NextResponse(null, { status: 503 });

  const origin = req.headers.get('origin');
  if (origin && new URL(origin).host !== req.headers.get('host')) return new NextResponse(null, { status: 403 });

  const ip = req.headers.get('cf-connecting-ip') || req.headers.get('x-forwarded-for') || 'unknown';
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 3600_000);
  if (recent.length >= 3) return new NextResponse(null, { status: 429 });
  hits.set(ip, [...recent, now]);
  if (hits.size > 5000) hits.clear();

  const raw = await req.text();
  if (raw.length > 6000) return new NextResponse(null, { status: 413 });
  let b: Record<string, unknown>;
  try { b = JSON.parse(raw); } catch { return new NextResponse(null, { status: 400 }); }

  if (text(b.website, 50)) return new NextResponse(null, { status: 204 }); // honeypot: pretend it worked
  const name = text(b.name, 120), body = text(b.review, 800), rating = Math.round(Number(b.rating));
  if (!name || body.length < 10 || !(rating >= 1 && rating <= 5) || b.consent !== true) return new NextResponse(null, { status: 400 });
  const business = text(b.business, 160) || null, service = text(b.service, 80) || null;

  const res = await fetch(`${url}/rest/v1/reviews`, {
    method: 'POST',
    headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, business, service, rating, body, published: false, source: 'website', consent_at: new Date().toISOString() }),
    signal: AbortSignal.timeout(8000),
  }).catch(() => null);
  if (!res?.ok) return new NextResponse(null, { status: 502 });

  const admin = (process.env.ADMIN_URL || '').replace(/\/$/, '');
  await notifyOwner([
    'New review waiting for your approval',
    `From: ${name}${business ? ' (' + business + ')' : ''}`,
    `Rating: ${rating} out of 5`,
    `Review: ${body.slice(0, 300)}`,
    admin ? `Approve or hide it: ${admin}/content` : '',
  ].filter(Boolean).join('\n'));
  return new NextResponse(null, { status: 204 });
}
