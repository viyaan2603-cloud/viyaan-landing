import { NextResponse } from 'next/server';
import { advance, greeting, toEnquiry, type State } from '@/lib/chatflow';
import { notifyOwner } from '@/lib/notify';

// The Telegram enquiry bot. Telegram calls this address for every message sent to the bot (a "webhook").
// It asks the same short questions as the chat on the website, saves the enquiry for the admin app, and alerts the owner.
// Only requests carrying our secret header are accepted, so nobody else can post here.
const API = (m: string) => `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/${m}`;
const site = () => (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/$/, '');
const sb = (path: string, init: RequestInit = {}) => fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/${path}`, {
  ...init, signal: AbortSignal.timeout(6000),
  headers: { apikey: process.env.SUPABASE_SERVICE_ROLE_KEY!, Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`, 'Content-Type': 'application/json', ...(init.headers || {}) },
});

async function send(chat: number, text: string, options?: string[]) {
  await fetch(API('sendMessage'), {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(5000),
    body: JSON.stringify({ chat_id: chat, text: text.replace(/\{site\}/g, site()).slice(0, 3500), disable_web_page_preview: true,
      reply_markup: options ? { keyboard: options.map((o) => [{ text: o }]), one_time_keyboard: true, resize_keyboard: true } : { remove_keyboard: true } }),
  }).catch(() => null);
}

export async function POST(req: Request) {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!secret || !process.env.TELEGRAM_BOT_TOKEN || req.headers.get('x-telegram-bot-api-secret-token') !== secret) return new NextResponse(null, { status: 401 });
  const u = (await req.json().catch(() => null)) as { message?: { chat?: { id: number; type?: string }; text?: string; from?: { username?: string } } } | null;
  const m = u?.message;
  if (!m?.chat?.id || m.chat.type !== 'private') return NextResponse.json({ ok: true });
  const chat = m.chat.id;
  if (String(chat) === process.env.TELEGRAM_CHAT_ID) { await send(chat, 'This is your own bot. Clients who message it are asked the enquiry questions, and you get an alert here when one finishes.'); return NextResponse.json({ ok: true }); }
  const text = (m.text || '').slice(0, 1500);
  if (!text) { await send(chat, 'Please send text only. Type /start to begin.'); return NextResponse.json({ ok: true }); }

  // tidy up chats older than a day (best effort)
  void sb(`bot_sessions?updated_at=lt.${encodeURIComponent(new Date(Date.now() - 86400_000).toISOString())}`, { method: 'DELETE' }).catch(() => null);

  const found = (await (await sb(`bot_sessions?chat_id=eq.${chat}&select=step,data`)).json().catch(() => [])) as { step: State['step']; data: State['data'] }[];
  const fresh = !found[0] || /^\/?start/i.test(text);
  const turn = fresh ? greeting() : advance({ step: found[0].step, data: found[0].data }, text);

  if (turn.finished) {
    const d = turn.state.data;
    const e = toEnquiry(d, 'the Telegram bot' + (m.from?.username ? ' by @' + m.from.username : ''));
    const res = await sb('enquiries', { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify({
      name: e.name, phone: e.phone || null, email: e.email || null, need: e.need || null, budget: e.budget || null, message: e.message, consent_at: new Date().toISOString(), marketing_ok: false }) }).catch(() => null);
    if (!res?.ok) { await send(chat, 'Sorry, we could not save that just now. Please try again in a few minutes, or message +91 73391 29828.'); return NextResponse.json({ ok: true }); }
    const saved = (await res.json().catch(() => null)) as { id?: string }[] | null;
    const admin = (process.env.ADMIN_URL || '').replace(/\/$/, '');
    await notifyOwner(['New enquiry from the Telegram bot', `Name: ${d.name}`, `Business: ${d.biz}`, `Needs: ${d.need}`, d.budget ? `Budget: ${d.budget}` : '', d.phone ? `Phone: ${d.phone}` : '', d.email ? `Email: ${d.email}` : '', `Brief: ${e.message.slice(0, 600)}`, admin && saved?.[0]?.id ? `Open: ${admin}/enquiries/${saved[0].id}` : ''].filter(Boolean).join('\n'));
    await sb(`bot_sessions?chat_id=eq.${chat}`, { method: 'DELETE' }).catch(() => null);
  } else {
    await sb('bot_sessions?on_conflict=chat_id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ chat_id: chat, step: turn.state.step, data: turn.state.data, updated_at: new Date().toISOString() }) }).catch(() => null);
  }
  for (let i = 0; i < turn.say.length; i++) await send(chat, turn.say[i], i === turn.say.length - 1 ? turn.options : undefined);
  return NextResponse.json({ ok: true });
}
