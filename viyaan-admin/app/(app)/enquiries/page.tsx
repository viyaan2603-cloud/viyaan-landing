import { requireAdmin } from '@/lib/auth';
import { day, ENQUIRY_STATUS } from '@/lib/format';

export const metadata = { title: 'Enquiries' };

export default async function Enquiries({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  const { supabase } = await requireAdmin();
  const { s } = await searchParams;
  const filter = s && ENQUIRY_STATUS[s] ? s : '';
  let q = supabase.from('enquiries').select('id,created_at,name,need,budget,status,phone,email').order('created_at', { ascending: false }).limit(200);
  if (filter) q = q.eq('status', filter);
  const { data } = await q;
  return (
    <main>
      <header className="pagehead"><span className="eyebrow">Sales</span><h1>Enquiries</h1><p className="muted">People who wrote to you from the website.</p></header>
      <div className="tabs" role="tablist" aria-label="Status">
        <a href="/enquiries" aria-current={!filter ? 'page' : undefined}>All</a>
        {Object.entries(ENQUIRY_STATUS).map(([k, v]) => <a key={k} href={`/enquiries?s=${k}`} aria-current={filter === k ? 'page' : undefined}>{v}</a>)}
      </div>
      {!data?.length ? <p className="empty">No enquiries{filter ? ' with this status' : ' yet'}. They appear here when someone sends the form on your website.</p> : (
        <table className="list">
          <thead><tr><th>Received</th><th>Name</th><th>Needs</th><th>Budget</th><th>Status</th></tr></thead>
          <tbody>{data.map((e) => (
            <tr key={e.id}>
              <td>{day(e.created_at)}</td>
              <td><div className="who-cell"><span className="avatar" aria-hidden="true">{e.name.trim().split(/\s+/).slice(0, 2).map((w: string) => w[0]).join('').toUpperCase()}</span><div><a href={`/enquiries/${e.id}`}>{e.name}</a><small>{e.phone || e.email || ''}</small></div></div></td>
              <td>{e.need ?? '—'}</td><td>{e.budget ?? '—'}</td>
              <td><span className={`pill s-${e.status}`}>{ENQUIRY_STATUS[e.status]}</span></td>
            </tr>))}</tbody>
        </table>
      )}
    </main>
  );
}
