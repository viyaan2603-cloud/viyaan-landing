import { requireAdmin } from '@/lib/auth';
import { addDays, day, daysLeft, ENQUIRY_STATUS, inr, monthStart, todayIST } from '@/lib/format';

export const metadata = { title: 'Today' };

export default async function Dashboard() {
  const { supabase } = await requireAdmin();
  const from = monthStart();
  const count = async (table: string, f?: (q: any) => any) => {
    let q: any = supabase.from(table).select('id', { count: 'exact', head: true });
    if (f) q = f(q);
    const { count: c } = await q;
    return c ?? 0;
  };
  const [fresh, wonMonth, lostMonth, running, pending, doneP, openTasks] = await Promise.all([
    count('enquiries', (q) => q.eq('status', 'new')),
    count('enquiries', (q) => q.eq('status', 'won').gte('created_at', from)),
    count('enquiries', (q) => q.eq('status', 'lost').gte('created_at', from)),
    count('projects', (q) => q.eq('status', 'running')),
    count('projects', (q) => q.eq('status', 'pending')),
    count('projects', (q) => q.eq('status', 'done')),
    count('tasks', (q) => q.neq('status', 'done')),
  ]);
  const [{ data: pays }, { data: projs }, { data: allPays }] = await Promise.all([
    supabase.from('payments').select('amount').gte('paid_on', from.slice(0, 10)),
    supabase.from('projects').select('id,quote_amount').neq('status', 'done'),
    supabase.from('payments').select('amount,project_id'),
  ]);
  const received = (pays ?? []).reduce((a, p) => a + Number(p.amount), 0);
  const ids = new Set((projs ?? []).map((p) => p.id));
  const quoted = (projs ?? []).reduce((a, p) => a + Number(p.quote_amount), 0);
  const paidOnOpen = (allPays ?? []).filter((p) => ids.has(p.project_id)).reduce((a, p) => a + Number(p.amount), 0);
  const due = Math.max(0, quoted - paidOnOpen);
  const decided = wonMonth + lostMonth;
  const rate = decided ? Math.round((wonMonth / decided) * 100) + '%' : '—';

  const { data: stages } = await supabase.from('enquiries').select('status');
  const stageN = Object.keys(ENQUIRY_STATUS).map((k) => ({ k, label: ENQUIRY_STATUS[k], n: (stages ?? []).filter((r) => r.status === k).length }));
  const stageTotal = stageN.reduce((a, x) => a + x.n, 0);
  const [{ data: dueP }, { data: openT }, { data: acts }] = await Promise.all([
    supabase.from('projects').select('id,name,due_date,status').neq('status', 'done').not('due_date', 'is', null).order('due_date').limit(4),
    supabase.from('tasks').select('id,title,status,project_id,due_date').neq('status', 'done').order('created_at', { ascending: false }).limit(5),
    supabase.from('audit_log').select('id,at,action,entity').order('at', { ascending: false }).limit(6),
  ]);
  const { data: recent } = await supabase.from('enquiries').select('id,created_at,name,need,status').order('created_at', { ascending: false }).limit(5);
  const since = new Date(); since.setMonth(since.getMonth() - 5, 1); since.setHours(0, 0, 0, 0);
  const { data: six } = await supabase.from('enquiries').select('created_at').gte('created_at', since.toISOString()).limit(5000);
  const months = Array.from({ length: 6 }, (_, i) => { const d = new Date(since); d.setMonth(since.getMonth() + i); return { k: d.getFullYear() + '-' + d.getMonth(), label: d.toLocaleDateString('en-IN', { month: 'short' }), n: 0 }; });
  (six ?? []).forEach((r) => { const d = new Date(r.created_at); const m = months.find((x) => x.k === d.getFullYear() + '-' + d.getMonth()); if (m) m.n++; });
  const top = Math.max(1, ...months.map((m) => m.n));
  // ---- what needs the owner now ----
  const today = todayIST(), soon = addDays(2);
  const [{ data: nNew }, { data: fuE }, { data: fuC }, { data: dueNow }, { data: lateM }, { data: doneP2 }, { data: revs }, { data: renew }] = await Promise.all([
    supabase.from('enquiries').select('id,name,need,created_at').eq('status', 'new').order('created_at').limit(20),
    supabase.from('enquiries').select('id,name,follow_up_on').lte('follow_up_on', today).not('status', 'in', '(won,lost)').order('follow_up_on').limit(20),
    supabase.from('clients').select('id,name,follow_up_on').lte('follow_up_on', today).order('follow_up_on').limit(20),
    supabase.from('projects').select('id,name,due_date').neq('status', 'done').not('due_date', 'is', null).lte('due_date', soon).order('due_date').limit(20),
    supabase.from('milestones').select('id,title,due_date,project_id,projects(name)').eq('done', false).lte('due_date', today).order('due_date').limit(20),
    supabase.from('projects').select('id,name,quote_amount').eq('status', 'done'),
    supabase.from('reviews').select('id,name,rating').eq('published', false).eq('source', 'website').order('created_at').limit(10),
    supabase.from('renewals').select('id,title,renews_on,client_id').lte('renews_on', addDays(30)).order('renews_on').limit(20),
  ]);
  type Item = { kind: string; text: string; note: string; href: string; urgent: boolean };
  const items: Item[] = [];
  (nNew ?? []).forEach((e) => { const h = Math.floor((Date.now() - Date.parse(e.created_at)) / 3600_000); items.push({ kind: 'Reply', text: e.name, note: (e.need ?? 'New enquiry') + ' · waiting ' + (h < 1 ? 'under an hour' : h < 48 ? h + ' h' : Math.floor(h / 24) + ' days'), href: '/enquiries/' + e.id, urgent: true }); });
  (fuE ?? []).forEach((e) => items.push({ kind: 'Follow up', text: e.name, note: (daysLeft(e.follow_up_on) ?? 0) < 0 ? 'was due ' + day(e.follow_up_on) : 'due today', href: '/enquiries/' + e.id, urgent: (daysLeft(e.follow_up_on) ?? 0) < 0 }));
  (fuC ?? []).forEach((c) => items.push({ kind: 'Follow up', text: c.name, note: (daysLeft(c.follow_up_on) ?? 0) < 0 ? 'client, was due ' + day(c.follow_up_on) : 'client, due today', href: '/clients#c' + c.id, urgent: (daysLeft(c.follow_up_on) ?? 0) < 0 }));
  (dueNow ?? []).forEach((p) => { const l = daysLeft(p.due_date) ?? 0; items.push({ kind: 'Deadline', text: p.name, note: l < 0 ? -l + ' day' + (l === -1 ? '' : 's') + ' overdue' : l === 0 ? 'due today' : 'due in ' + l + ' day' + (l === 1 ? '' : 's'), href: '/projects/' + p.id, urgent: l <= 0 }); });
  (lateM ?? []).forEach((m: any) => items.push({ kind: 'Milestone', text: m.title, note: (m.projects?.name ?? 'Project') + ' · was due ' + day(m.due_date), href: '/projects/' + m.project_id, urgent: true }));
  (doneP2 ?? []).forEach((p) => { const owed = Math.max(0, Number(p.quote_amount) - (allPays ?? []).filter((x) => x.project_id === p.id).reduce((a, x) => a + Number(x.amount), 0)); if (owed > 0) items.push({ kind: 'Collect', text: p.name, note: inr(owed) + ' still unpaid on a finished project', href: '/projects/' + p.id, urgent: false }); });
  (renew ?? []).forEach((r) => { const l = daysLeft(r.renews_on) ?? 0; items.push({ kind: 'Renewal', text: r.title, note: l < 0 ? -l + ' day' + (l === -1 ? '' : 's') + ' overdue' : l === 0 ? 'renews today' : 'renews in ' + l + ' day' + (l === 1 ? '' : 's'), href: '/clients/renewals', urgent: l <= 7 }); });
  (revs ?? []).forEach((r) => items.push({ kind: 'Review', text: r.name, note: r.rating + ' star review waiting for your approval', href: '/content', urgent: false }));
  items.sort((a, b) => Number(b.urgent) - Number(a.urgent));
  const shown = items.slice(0, 12);

  const hour = Number(new Date().toLocaleString('en-IN', { hour: 'numeric', hour12: false, timeZone: 'Asia/Kolkata' }));
  const hello = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const initials = (n: string) => n.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

  return (
    <main>
      <header className="hero"><div><span className="eyebrow">Viyaan Software &amp; AI Studio</span><h1 className="greet">{hello}. <em>Here is today.</em></h1><p className="muted">Where your enquiries, projects and money stand.</p></div>
        <div className="actions"><a className="btn gold" href="/enquiries?s=new">Reply to new enquiries</a><a className="btn" href="/projects">New project</a></div></header>
      <section className="panel now" aria-label="Needs you now">
        <h2>Needs you now {items.length > 0 && <span className="count">{items.length}</span>}</h2>
        {!shown.length ? <p className="muted">You are all caught up. Nothing is waiting for a reply, follow-up or deadline.</p> : (
          <ul className="feed">{shown.map((i, k) => (
            <li key={k}><span className={'pill k-' + i.kind.toLowerCase().replace(' ', '')}>{i.kind}</span>
              <span className="grow"><a href={i.href}>{i.text}</a><small className={i.urgent ? 'late' : ''}>{i.note}</small></span></li>))}</ul>)}
        {items.length > shown.length && <p className="muted small">And {items.length - shown.length} more.</p>}
      </section>
      <section aria-label="Sales" className="figs">
        <a className="fig dark" href="/enquiries?s=new"><h2>New enquiries</h2><p className="big">{fresh}</p><span>waiting for a reply</span></a>
        <a className="fig" href="/enquiries?s=won"><h2>Won this month</h2><p className="big">{wonMonth}</p><span>{lostMonth} lost</span></a>
        <div className="fig"><h2>Win rate</h2><p className="big">{rate}</p><span>won of decided, this month</span></div>
        <a className="fig green" href="/projects"><h2>Received this month</h2><p className="big">{inr(received)}</p><span>{inr(due)} still due on open projects</span></a>
      </section>
      <div className="dash">
        <section className="panel" aria-label="Recent enquiries">
          <h2>Latest enquiries <a href="/enquiries">See all</a></h2>
          {!recent?.length ? <p className="muted">Nothing yet. New enquiries from your website appear here.</p> : (
            <ul className="feed">{recent.map((e) => (
              <li key={e.id}><span className="avatar" aria-hidden="true">{initials(e.name)}</span>
                <span className="grow"><a href={`/enquiries/${e.id}`}>{e.name}</a><small>{e.need ?? 'No service chosen'} · {day(e.created_at)}</small></span>
                <span className={`pill s-${e.status}`}>{ENQUIRY_STATUS[e.status]}</span></li>))}</ul>)}
        </section>
        <div style={{ display: 'grid', gap: 20 }}>
          <section className="panel" aria-label="Pipeline">
            <h2>Pipeline <a href="/enquiries">Open</a></h2>
            {stageTotal ? <div className="funnel" role="img" aria-label="Enquiries by stage">{stageN.filter((x) => x.n).map((x) => <i key={x.k} className={'f-' + x.k} style={{ flex: x.n }} />)}</div> : <p className="muted small">No enquiries yet.</p>}
            <ul className="legend">{stageN.map((x) => <li key={x.k}><i className={'f-' + x.k} />{x.label} {x.n}</li>)}</ul>
          </section>
          <section className="panel" aria-label="Enquiries by month">
            <h2>Enquiries, last 6 months</h2>
            <ol className="mini">{months.map((m) => (
              <li key={m.k}><b>{m.n}</b><span className="bar" style={{ height: `${Math.max(4, (m.n / top) * 80)}%` }} /><span>{m.label}</span></li>))}</ol>
          </section>
          <section className="panel" aria-label="Projects">
            <h2>Projects <a href="/projects">Open</a></h2>
            <ul className="feed">
              <li><span className="grow">Running</span><b>{running}</b></li>
              <li><span className="grow">Pending</span><b>{pending}</b></li>
              <li><span className="grow">Finished</span><b>{doneP}</b></li>
              <li><span className="grow">Open tasks</span><b>{openTasks}</b></li>
            </ul>
          </section>
        </div>
      </div>
      <div className="dash" style={{ marginTop: 20 }}>
        <section className="panel" aria-label="Open tasks">
          <h2>Open tasks <a href="/projects">Projects</a></h2>
          {!openT?.length ? <p className="muted">No open tasks. Add tasks inside a project.</p> : <ul className="feed">{openT.map((t) => <li key={t.id}><i className="dot" /><span className="grow"><a href={`/projects/${t.project_id}`}>{t.title}</a><small>{t.status === 'doing' ? 'In progress' : t.status === 'review' ? 'In review' : 'To do'}{t.due_date ? ' · due ' + day(t.due_date) : ''}</small></span></li>)}</ul>}
        </section>
        <div style={{ display: 'grid', gap: 20 }}>
          <section className="panel" aria-label="Deadlines">
            <h2>Coming deadlines</h2>
            {!dueP?.length ? <p className="muted">No dates set on open projects.</p> : <ul className="feed">{dueP.map((p) => <li key={p.id}><span className="grow"><a href={`/projects/${p.id}`}>{p.name}</a></span><small>{day(p.due_date)}</small></li>)}</ul>}
          </section>
          <section className="panel" aria-label="Recent activity">
            <h2>Recent activity</h2>
            {!acts?.length ? <p className="muted">Changes you make are listed here.</p> : <ul className="feed">{acts.map((a) => <li key={a.id}><i className="dot" /><span className="grow">{a.action} · {a.entity}<small>{day(a.at)}</small></span></li>)}</ul>}
          </section>
        </div>
      </div>
      <p className="muted small spaced">Numbers come only from what you have entered. Nothing here is estimated.</p>
    </main>
  );
}
