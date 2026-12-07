import { setEnquiryStatus } from '@/app/actions';
import { requireAdmin } from '@/lib/auth';
import { day, daysLeft, ENQUIRY_STATUS, sourceOf } from '@/lib/format';

export const metadata = { title: 'Enquiries' };
const FLOW = ['new', 'contacted', 'preview_sent', 'quoted', 'won', 'lost'];

export default async function Enquiries({ searchParams }: { searchParams: Promise<{ s?: string; q?: string; v?: string }> }) {
  const { supabase } = await requireAdmin();
  const { s, q: qs, v } = await searchParams;
  const board = v === 'board';
  const term = (qs ?? '').trim().slice(0, 80).replace(/[^\p{L}\p{N} .'-]/gu, ' ').trim();
  const filter = s && ENQUIRY_STATUS[s] ? s : '';
  let q = supabase.from('enquiries').select('id,created_at,name,need,budget,status,phone,email,message,follow_up_on').order('created_at', { ascending: false }).limit(board ? 300 : 200);
  if (filter && !board) q = q.eq('status', filter);
  if (term) q = q.or(`name.ilike.%${term}%,phone.ilike.%${term}%,email.ilike.%${term}%,message.ilike.%${term}%`);
  const { data } = await q;
  const rows = data ?? [];
  const keep = (extra: Record<string, string>) => { const p = new URLSearchParams(); if (term) p.set('q', term); Object.entries(extra).forEach(([k, x]) => x && p.set(k, x)); const t = p.toString(); return '/enquiries' + (t ? '?' + t : ''); };
  return (
    <main>
      <header className="pagehead"><span className="eyebrow">Sales</span><h1>Enquiries</h1><p className="muted">People who wrote to you through the website chat, the Telegram bot or the contact page.</p></header>
      <form className="searchbar" action="/enquiries"><input name="q" type="search" aria-label="Search by name, phone, email or what they wrote" placeholder="Search name, phone, email or message" defaultValue={term} maxLength={80} />{filter && <input type="hidden" name="s" value={filter} />}{board && <input type="hidden" name="v" value="board" />}<button className="btn">Search</button></form>
      <div className="tabs" aria-label="View">
        <a href={keep({})} aria-current={!board ? 'page' : undefined}>List</a>
        <a href={keep({ v: 'board' })} aria-current={board ? 'page' : undefined}>Pipeline board</a>
      </div>
      {!board && <div className="tabs" role="tablist" aria-label="Status">
        <a href={keep({})} aria-current={!filter ? 'page' : undefined}>All</a>
        {Object.entries(ENQUIRY_STATUS).map(([k, x]) => <a key={k} href={keep({ s: k })} aria-current={filter === k ? 'page' : undefined}>{x}</a>)}
      </div>}
      {!rows.length ? <div className="empty"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v12H4zM4 7l8 6 8-6" /></svg><b>No enquiries{filter || term ? ' match' : ' yet'}</b>They appear here when someone finishes the chat on your website or the Telegram bot.</div> : board ? (
        <div className="board" aria-label="Pipeline">
          {FLOW.map((st, i) => {
            const col = rows.filter((e) => e.status === st);
            const next = FLOW[i + 1] && st !== 'quoted' ? FLOW[i + 1] : st === 'quoted' ? 'won' : null;
            return (
              <section key={st} className="bcol" aria-label={ENQUIRY_STATUS[st]}>
                <h2><span className={`pill s-${st}`}>{ENQUIRY_STATUS[st]}</span> <span className="muted small">{col.length}</span></h2>
                {!col.length && <p className="muted small">Empty</p>}
                {col.map((e) => {
                  const fl = daysLeft(e.follow_up_on);
                  return (
                    <article key={e.id} className="bcard">
                      <a href={`/enquiries/${e.id}`}><b>{e.name}</b></a>
                      <span className="muted small">{e.need ?? 'Not said'} · {sourceOf(e.message)}</span>
                      <span className="muted small">Received {day(e.created_at)}{fl !== null && <> · <span className={fl < 0 ? 'late' : ''}>{fl < 0 ? 'follow-up overdue' : fl === 0 ? 'follow up today' : 'follow up ' + day(e.follow_up_on)}</span></>}</span>
                      <form action={setEnquiryStatus} className="row">
                        <input type="hidden" name="id" value={e.id} />
                        {next && <button className="chip go" name="status" value={next}>→ {ENQUIRY_STATUS[next]}</button>}
                        {st !== 'lost' && st !== 'won' && <button className="chip del" name="status" value="lost">Lost</button>}
                      </form>
                    </article>);
                })}
              </section>);
          })}
        </div>
      ) : (
        <table className="list">
          <thead><tr><th>Received</th><th>Name</th><th>Needs</th><th>Came from</th><th>Budget</th><th>Status</th></tr></thead>
          <tbody>{rows.map((e) => (
            <tr key={e.id}>
              <td>{day(e.created_at)}</td>
              <td><div className="who-cell"><span className="avatar" aria-hidden="true">{e.name.trim().split(/\s+/).slice(0, 2).map((w: string) => w[0]).join('').toUpperCase()}</span><div><a href={`/enquiries/${e.id}`}>{e.name}</a><small>{e.phone || e.email || ''}</small></div></div></td>
              <td>{e.need ?? '—'}</td><td>{sourceOf(e.message)}</td><td>{e.budget ?? '—'}</td>
              <td><span className={`pill s-${e.status}`}>{ENQUIRY_STATUS[e.status]}</span></td>
            </tr>))}</tbody>
        </table>
      )}
    </main>
  );
}
