import { createHash, timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import { notifyOwner } from '@/lib/notify';

// Called on a schedule from outside (a free pinger or a Cloudflare cron). It tells the owner's phone about:
//  - enquiries still "new" after 15 minutes, and again after 2 hours (then stops)
//  - projects due within 2 days, and projects past their due date (once each)
//  - renewals (domains, hosting, care plans) 30 days and 7 days ahead, and when overdue (once each)
//  - follow-ups you set on enquiries and clients, when their date arrives (once each)
// Follow-ups and deadlines are held back between 10 pm and 7 am India time. New-enquiry reminders are not.
// Every reminder is recorded in alert_log first, so repeated calls never send the same one twice.
// Needs CRON_SECRET and SUPABASE_SERVICE_ROLE_KEY (server only). Without CRON_SECRET it refuses everything.

export const dynamic = 'force-dynamic';

const FIRST_MIN = 15, SECOND_MIN = 120, STALE_DAYS = 3, SOON_DAYS = 2, MAX_LINES = 12;

const sha = (s: string) => createHash('sha256').update(s).digest();
const same = (a: string, b: string) => timingSafeEqual(sha(a), sha(b));
const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

type Enq = { id: string; name: string; need: string | null; created_at: string };
type Proj = { id: string; name: string; due_date: string };
type Ren = { id: string; title: string; renews_on: string };
type Fu = { id: string; name: string; follow_up_on: string };

async function handle(req: Request) {
  const secret = process.env.CRON_SECRET;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret || secret.length < 24 || !url || !key) return new NextResponse(null, { status: 503 });

  const given = (req.headers.get('authorization') || '').replace(/^Bearer /, '');
  if (!given || !same(given, secret)) return new NextResponse(null, { status: 401 });

  const h = { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
  const rest = (path: string, init?: RequestInit) =>
    fetch(`${url}/rest/v1/${path}`, { ...init, headers: { ...h, ...(init?.headers as object) }, signal: AbortSignal.timeout(8000) });

  const now = Date.now();
  const ist = new Date(now + 5.5 * 3600_000).toISOString().slice(0, 10); // today's date in India
  const todayUtc = Date.parse(ist + 'T00:00:00Z');
  const oldest = new Date(now - STALE_DAYS * 86400_000).toISOString();
  const soonLimit = new Date(todayUtc + SOON_DAYS * 86400_000).toISOString().slice(0, 10);

  const renewLimit = new Date(todayUtc + 30 * 86400_000).toISOString().slice(0, 10);
  const [er, pr, fe, fc, rr] = await Promise.all([
    rest(`enquiries?select=id,name,need,created_at&status=eq.new&created_at=gte.${oldest}&order=created_at.asc&limit=50`).catch(() => null),
    rest(`projects?select=id,name,due_date&status=neq.done&due_date=not.is.null&due_date=lte.${soonLimit}&order=due_date.asc&limit=50`).catch(() => null),
    rest(`enquiries?select=id,name,follow_up_on&follow_up_on=lte.${ist}&status=not.in.(won,lost)&order=follow_up_on.asc&limit=50`).catch(() => null),
    rest(`clients?select=id,name,follow_up_on&follow_up_on=lte.${ist}&order=follow_up_on.asc&limit=50`).catch(() => null),
    rest(`renewals?select=id,title,renews_on&renews_on=lte.${renewLimit}&order=renews_on.asc&limit=50`).catch(() => null),
  ]);
  if (!er?.ok || !pr?.ok || !fe?.ok || !fc?.ok || !rr?.ok) return NextResponse.json({ ok: false }, { status: 502 });
  const enquiries = (await er.json()) as Enq[];
  const projects = (await pr.json()) as Proj[];
  const fuEnq = (await fe.json()) as Fu[];
  const fuCli = (await fc.json()) as Fu[];
  const renewals = (await rr.json()) as Ren[];
  const hourIST = new Date(now + 5.5 * 3600_000).getUTCHours();
  const quiet = hourIST >= 22 || hourIST < 7; // no night-time pings for things that can wait

  // Work out every reminder that is due, each with a stable key.
  const due: { key: string; kind: string; line: string }[] = [];
  const admin = (process.env.ADMIN_URL || '').replace(/\/$/, '');
  for (const e of enquiries) {
    const mins = (now - Date.parse(e.created_at)) / 60000;
    const stage = mins >= SECOND_MIN ? 2 : mins >= FIRST_MIN ? 1 : 0;
    if (!stage) continue;
    const ago = mins >= 120 ? `${Math.floor(mins / 60)} h` : `${Math.floor(mins)} min`;
    due.push({ key: `enquiry:${e.id}:r${stage}`, kind: 'enquiry', line: `• ${clip(e.name, 40)} (${clip(e.need || 'no need given', 40)}) waiting ${ago}${admin ? ` ${admin}/enquiries/${e.id}` : ''}` });
  }
  for (const p of quiet ? [] : projects) {
    const left = Math.round((Date.parse(p.due_date + 'T00:00:00Z') - todayUtc) / 86400_000);
    const stage = left < 0 ? 'overdue' : 'soon';
    const when = left < 0 ? `${-left} day${left === -1 ? '' : 's'} overdue` : left === 0 ? 'due TODAY' : `due in ${left} day${left === 1 ? '' : 's'}`;
    due.push({ key: `project:${p.id}:${p.due_date}:${stage}`, kind: 'project', line: `• ${clip(p.name, 60)} ${when}${admin ? ` ${admin}/projects/${p.id}` : ''}` });
  }
  for (const [list, table, path] of quiet ? [] : [[fuEnq, 'enquiry', 'enquiries/'], [fuCli, 'client', 'clients#c']] as const) {
    for (const f of list) {
      const late = Math.round((todayUtc - Date.parse(f.follow_up_on + 'T00:00:00Z')) / 86400_000);
      due.push({ key: `followup:${table}:${f.id}:${f.follow_up_on}`, kind: 'followup', line: `• ${clip(f.name, 40)} (${table})${late > 0 ? `, was due ${late} day${late === 1 ? '' : 's'} ago` : ', due today'}${admin ? ` ${admin}/${path}${f.id}` : ''}` });
    }
  }
  for (const r of quiet ? [] : renewals) {
    const left = Math.round((Date.parse(r.renews_on + 'T00:00:00Z') - todayUtc) / 86400_000);
    const stage = left < 0 ? 'late' : left <= 7 ? '7d' : '30d';
    const when = left < 0 ? `${-left} day${left === -1 ? '' : 's'} overdue` : left === 0 ? 'renews TODAY' : `renews in ${left} day${left === 1 ? '' : 's'}`;
    due.push({ key: `renewal:${r.id}:${r.renews_on}:${stage}`, kind: 'renewal', line: `• ${clip(r.title, 60)} ${when}${admin ? ` ${admin}/clients/renewals` : ''}` });
  }
  if (!due.length) return NextResponse.json({ ok: true, sent: 0 });

  // Claim each key first. Only keys we newly inserted are ours to send; duplicates are ignored.
  const claim = await rest('alert_log?select=key,kind', {
    method: 'POST',
    headers: { Prefer: 'resolution=ignore-duplicates,return=representation' },
    body: JSON.stringify(due.map(({ key, kind }) => ({ key, kind }))),
  }).catch(() => null);
  if (!claim?.ok) return NextResponse.json({ ok: false }, { status: 502 });
  const won = new Set(((await claim.json()) as { key: string }[]).map((r) => r.key));
  const mine = due.filter((d) => won.has(d.key));
  if (!mine.length) return NextResponse.json({ ok: true, sent: 0 });

  const enq = mine.filter((d) => d.kind === 'enquiry'), proj = mine.filter((d) => d.kind === 'project'), fol = mine.filter((d) => d.kind === 'followup'), ren = mine.filter((d) => d.kind === 'renewal');
  const parts = [
    enq.length ? `Unanswered enquiries (${enq.length}). Reply now:\n${enq.slice(0, MAX_LINES).map((d) => d.line).join('\n')}` : '',
    fol.length ? `Follow-ups due (${fol.length}). Message them today:\n${fol.slice(0, MAX_LINES).map((d) => d.line).join('\n')}` : '',
    ren.length ? `Renewals coming up (${ren.length}). Tell the client and collect payment:\n${ren.slice(0, MAX_LINES).map((d) => d.line).join('\n')}` : '',
    proj.length ? `Project deadlines (${proj.length}):\n${proj.slice(0, MAX_LINES).map((d) => d.line).join('\n')}` : '',
  ].filter(Boolean);
  const sent = await notifyOwner('Viyaan reminder\n\n' + parts.join('\n\n'));

  if (!sent) {
    // Release the claims so the next run tries again.
    const list = mine.map((d) => `"${d.key.replace(/"/g, '')}"`).join(',');
    await rest(`alert_log?key=in.(${encodeURIComponent(list)})`, { method: 'DELETE' }).catch(() => null);
    return NextResponse.json({ ok: false, sent: 0 }, { status: 502 });
  }
  return NextResponse.json({ ok: true, sent: mine.length });
}

export const GET = handle;
export const POST = handle;
