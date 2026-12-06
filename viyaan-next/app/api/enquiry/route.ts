import { NextResponse } from 'next/server';
import { notifyOwner } from '@/lib/notify';

// Saves an enquiry to the private database so it shows up in the Viyaan admin app.
// The visitor's WhatsApp or email still opens either way, so a failure here never loses an enquiry.
// Uses the server-only secret key. No policy lets the public key read or write these tables.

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
  if (recent.length >= 5) return new NextResponse(null, { status: 429 });
  hits.set(ip, [...recent, now]);
  if (hits.size > 5000) hits.clear();

  const raw = await req.text();
  if (raw.length > 8000) return new NextResponse(null, { status: 413 });
  let b: Record<string, unknown>;
  try { b = JSON.parse(raw); } catch { return new NextResponse(null, { status: 400 }); }

  if (text(b.website, 50)) return new NextResponse(null, { status: 204 }); // honeypot: pretend it worked
  const name = text(b.name, 120), message = text(b.message, 4000);
  const phone = text(b.phone, 30) || null, email = text(b.email, 200) || null;
  if (!name || !message || (!phone && !email) || b.consent !== true) return new NextResponse(null, { status: 400 });

  const res = await fetch(`${url}/rest/v1/enquiries`, {
    method: 'POST',
    headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Prefer: 'return=representation' },
    body: JSON.stringify({
      name, phone, email, message,
      need: text(b.need, 120) || null,
      budget: text(b.budget, 60) || null,
      marketing_ok: b.marketing === true,
      consent_at: new Date().toISOString(),
    }),
    signal: AbortSignal.timeout(8000),
  }).catch(() => null);
  if (!res?.ok) return new NextResponse(null, { status: 502 });

  // Alert the owner's phone. Never lets a failure here change the visitor's result.
  const saved = (await res.json().catch(() => null)) as { id?: string }[] | null;
  const admin = (process.env.ADMIN_URL || '').replace(/\/$/, '');
  let digits = (phone ?? '').replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  if (digits.length === 10) digits = '91' + digits; // wa.me needs the country code
  const wa = digits.length >= 11 ? 'https://wa.me/' + digits : '';
  await notifyOwner([
    'New enquiry on Viyaan',
    `Name: ${name}`,
    `Needs: ${text(b.need, 120) || 'not said'}`,
    `Budget: ${text(b.budget, 60) || 'not said'}`,
    phone ? `Phone: ${phone}` : '',
    email ? `Email: ${email}` : '',
    `Message: ${message.slice(0, 400)}`,
    wa ? `WhatsApp: ${wa}` : '',
    admin && saved?.[0]?.id ? `Open: ${admin}/enquiries/${saved[0].id}` : '',
  ].filter(Boolean).join('\n'));
  return new NextResponse(null, { status: 204 });
}
