import ProjectTabs from '@/components/ProjectTabs';
import { requireAdmin } from '@/lib/auth';
import { day, daysLeft } from '@/lib/format';

export const metadata = { title: 'Upcoming' };
type Item = { when: string; kind: string; title: string; href: string; sub?: string };

// One list of everything with a date: tasks, milestones, project deadlines, renewals and follow-ups.
export default async function Upcoming() {
  const { supabase } = await requireAdmin();
  const [{ data: projects }, { data: tasks }, { data: miles }, { data: renewals }, { data: enq }, { data: cli }] = await Promise.all([
    supabase.from('projects').select('id,name,status,due_date').neq('status', 'done').not('due_date', 'is', null),
    supabase.from('tasks').select('id,project_id,title,due_date').neq('status', 'done').not('due_date', 'is', null).limit(500),
    supabase.from('milestones').select('id,project_id,title,due_date').eq('done', false).not('due_date', 'is', null).limit(500),
    supabase.from('renewals').select('id,title,renews_on').limit(500),
    supabase.from('enquiries').select('id,name,follow_up_on').not('follow_up_on', 'is', null).limit(500),
    supabase.from('clients').select('id,name,follow_up_on').not('follow_up_on', 'is', null).limit(500),
  ]);
  const pname = new Map((projects ?? []).map((p) => [p.id, p.name]));
  const items: Item[] = [
    ...(projects ?? []).map((p) => ({ when: p.due_date as string, kind: 'Project due', title: p.name, href: '/projects/' + p.id })),
    ...(tasks ?? []).filter((t) => pname.has(t.project_id)).map((t) => ({ when: t.due_date as string, kind: 'Task', title: t.title, href: '/projects/' + t.project_id, sub: pname.get(t.project_id) })),
    ...(miles ?? []).filter((m) => pname.has(m.project_id)).map((m) => ({ when: m.due_date as string, kind: 'Milestone', title: m.title, href: '/projects/' + m.project_id, sub: pname.get(m.project_id) })),
    ...(renewals ?? []).map((r) => ({ when: r.renews_on as string, kind: 'Renewal', title: r.title, href: '/clients/renewals' })),
    ...(enq ?? []).map((e) => ({ when: e.follow_up_on as string, kind: 'Follow up', title: e.name, href: '/enquiries/' + e.id })),
    ...(cli ?? []).map((c) => ({ when: c.follow_up_on as string, kind: 'Follow up', title: c.name, href: '/clients/' + c.id })),
  ].sort((a, b) => a.when.localeCompare(b.when));
  const groups: [string, Item[]][] = [
    ['Overdue', items.filter((i) => (daysLeft(i.when) ?? 0) < 0)],
    ['Today', items.filter((i) => daysLeft(i.when) === 0)],
    ['Next 7 days', items.filter((i) => { const d = daysLeft(i.when) ?? 99; return d >= 1 && d <= 7; })],
    ['Next 30 days', items.filter((i) => { const d = daysLeft(i.when) ?? 99; return d >= 8 && d <= 30; })],
  ];
  return (
    <main>
      <header className="pagehead"><span className="eyebrow">Delivery</span><h1>Upcoming</h1><p className="muted">Everything with a date, so nothing slips: tasks, milestones, project deadlines, renewals and follow-ups.</p></header>
      <ProjectTabs on="upcoming" />
      {groups.map(([label, list]) => (
        <section key={label} aria-label={label}>
          <h2>{label} <span className="muted small">{list.length}</span></h2>
          {!list.length ? <p className="muted small">Nothing.</p> : (
            <table className="list"><tbody>{list.map((i, n) => (
              <tr key={i.kind + i.href + n}><td className="nowrap">{day(i.when)}</td><td><span className="pill">{i.kind}</span></td><td><a href={i.href}>{i.title}</a>{i.sub && <small> · {i.sub}</small>}</td></tr>))}</tbody></table>)}
        </section>))}
    </main>
  );
}
