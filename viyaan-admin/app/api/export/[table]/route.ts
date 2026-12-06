import { NextResponse } from 'next/server';
import { audit, requireAdmin } from '@/lib/auth';

// Downloads your own data. Admin only: requireAdmin sends anyone else to sign in.
// CSV cells that start with = + - @ are prefixed with an apostrophe so a spreadsheet never runs them as a formula.

export const dynamic = 'force-dynamic';

const TABLES = ['enquiries', 'clients', 'projects', 'tasks', 'milestones', 'payments', 'documents', 'doc_items', 'expenses', 'renewals', 'message_templates', 'faqs', 'reviews', 'site_prices'];
const PAGE = 1000, MAX = 50000;

async function all(supabase: Awaited<ReturnType<typeof requireAdmin>>['supabase'], table: string) {
  const rows: Record<string, unknown>[] = [];
  for (let from = 0; from < MAX; from += PAGE) {
    const { data, error } = await supabase.from(table).select('*').range(from, from + PAGE - 1);
    if (error || !data) return null;
    rows.push(...data);
    if (data.length < PAGE) break;
  }
  return rows;
}
const cell = (v: unknown) => {
  let s = v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};

export async function GET(_: Request, { params }: { params: Promise<{ table: string }> }) {
  const { table } = await params;
  const { supabase, user } = await requireAdmin();
  const stamp = new Date().toISOString().slice(0, 10);
  const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };

  if (table === 'everything') {
    const out: Record<string, unknown> = { exported_at: new Date().toISOString() };
    for (const t of TABLES) { const r = await all(supabase, t); if (!r) return new NextResponse(null, { status: 502 }); out[t] = r; }
    await audit(supabase, user.id, 'export everything', 'backup');
    return new NextResponse(JSON.stringify(out, null, 2), { headers: { ...headers, 'Content-Type': 'application/json; charset=utf-8', 'Content-Disposition': `attachment; filename="viyaan-backup-${stamp}.json"` } });
  }
  if (!TABLES.includes(table)) return new NextResponse(null, { status: 404 });
  const rows = await all(supabase, table);
  if (!rows) return new NextResponse(null, { status: 502 });
  const cols = rows.length ? Object.keys(rows[0]) : [];
  const csv = '\uFEFF' + [cols.join(','), ...rows.map((r) => cols.map((c) => cell(r[c])).join(','))].join('\r\n') + '\r\n';
  await audit(supabase, user.id, 'export', table);
  return new NextResponse(csv, { headers: { ...headers, 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="viyaan-${table}-${stamp}.csv"` } });
}
