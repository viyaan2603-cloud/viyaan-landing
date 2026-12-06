import { NextResponse } from 'next/server';

// Counts website actions without cookies, names or IP addresses: only the event, the page and the time.
const EVENTS = new Set(['view', 'demo_click', 'call_click', 'whatsapp_click', 'sample_open']);
const hits = new Map<string, number[]>();

export async function POST(req: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return new NextResponse(null, { status: 204 });
  const origin = req.headers.get('origin');
  if (origin && new URL(origin).host !== req.headers.get('host')) return new NextResponse(null, { status: 403 });

  const ip = req.headers.get('cf-connecting-ip') || req.headers.get('x-forwarded-for') || 'unknown';
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= 40) return new NextResponse(null, { status: 204 });
  hits.set(ip, [...recent, now]);
  if (hits.size > 5000) hits.clear();

  const raw = await req.text();
  if (raw.length > 400) return new NextResponse(null, { status: 413 });
  let b: { e?: unknown; p?: unknown };
  try { b = JSON.parse(raw); } catch { return new NextResponse(null, { status: 400 }); }
  const event = String(b.e ?? ''), path = String(b.p ?? '').split('?')[0].slice(0, 120);
  if (!EVENTS.has(event) || !path.startsWith('/')) return new NextResponse(null, { status: 400 });

  await fetch(`${url}/rest/v1/site_events`, {
    method: 'POST', headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ event, path }), signal: AbortSignal.timeout(5000),
  }).catch(() => null);
  return new NextResponse(null, { status: 204 });
}
