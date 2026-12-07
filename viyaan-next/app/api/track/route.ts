import { NextResponse } from 'next/server';

// Counts website actions without cookies, names or IP addresses: only the event, the page and the time.
const EVENTS = new Set(['view', 'demo_click', 'call_click', 'whatsapp_click', 'sample_open', 'chat_start', 'chat_done']);
const DEVICES = new Set(['phone', 'tablet', 'computer']);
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
  let b: { e?: unknown; p?: unknown; r?: unknown; u?: unknown; d?: unknown };
  try { b = JSON.parse(raw); } catch { return new NextResponse(null, { status: 400 }); }
  const event = String(b.e ?? ''), path = String(b.p ?? '').split('?')[0].slice(0, 120);
  if (!EVENTS.has(event) || !path.startsWith('/')) return new NextResponse(null, { status: 400 });
  // Only on a page view: the referring site's host, a campaign tag and the device kind. Anything odd is dropped.
  const ref = typeof b.r === 'string' && /^[a-z0-9.-]{1,60}$/i.test(b.r) ? b.r.toLowerCase() : null;
  const utm = typeof b.u === 'string' && /^[\w .+/-]{1,60}$/.test(b.u) ? b.u : null;
  const device = typeof b.d === 'string' && DEVICES.has(b.d) ? b.d : null;
  const extra = event === 'view' ? { ref, utm, device } : {};

  await fetch(`${url}/rest/v1/site_events`, {
    method: 'POST', headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ event, path, ...extra }), signal: AbortSignal.timeout(5000),
  }).catch(() => null);
  return new NextResponse(null, { status: 204 });
}
