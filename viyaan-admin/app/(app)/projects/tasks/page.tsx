import { addTask, moveTask, setTaskPriority } from '@/app/actions';
import ProjectTabs from '@/components/ProjectTabs';
import { requireAdmin } from '@/lib/auth';
import { day, daysLeft, PRIORITY, TASK_STATUS } from '@/lib/format';

export const metadata = { title: 'Task board' };
const COLS = ['todo', 'doing', 'review', 'done'] as const;
const NEXT: Record<string, string> = { todo: 'doing', doing: 'review', review: 'done' };

export default async function TaskBoard({ searchParams }: { searchParams: Promise<{ p?: string }> }) {
  const { supabase } = await requireAdmin();
  const { p } = await searchParams;
  const [{ data: projects }, { data: tasks }] = await Promise.all([
    supabase.from('projects').select('id,name,status').neq('status', 'done').order('name'),
    supabase.from('tasks').select('id,project_id,title,status,due_date,priority,created_at').order('created_at', { ascending: false }).limit(500),
  ]);
  const live = new Map((projects ?? []).map((x) => [x.id, x.name]));
  const filter = p && live.has(p) ? p : '';
  const rank: Record<string, number> = { high: 0, normal: 1, low: 2 };
  const mine = (tasks ?? []).filter((t) => live.has(t.project_id) && (!filter || t.project_id === filter));
  const col = (st: string) => mine.filter((t) => t.status === st).sort((a, b) => rank[a.priority] - rank[b.priority] || (a.due_date ?? '9999').localeCompare(b.due_date ?? '9999')).slice(0, st === 'done' ? 15 : 100);
  return (
    <main>
      <header className="pagehead"><span className="eyebrow">Delivery</span><h1>Task board</h1><p className="muted">Every open task across your running projects, in one place.</p></header>
      <ProjectTabs on="tasks" />
      <form action="/projects/tasks" className="row" style={{ marginBottom: 18 }}>
        <label>Project<select name="p" defaultValue={filter}><option value="">All projects</option>{(projects ?? []).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
        <button className="btn">Show</button>
      </form>
      <div className="board">
        {COLS.map((st) => (
          <section key={st} className="bcol" aria-label={TASK_STATUS[st]}>
            <h2>{TASK_STATUS[st]} <span className="muted small">{mine.filter((t) => t.status === st).length}</span></h2>
            {!col(st).length && <p className="muted small">Empty</p>}
            {col(st).map((t) => {
              const dl = daysLeft(t.due_date);
              return (
                <article key={t.id} className="bcard">
                  <b>{t.title}</b>
                  <a className="muted small" href={'/projects/' + t.project_id}>{live.get(t.project_id)}</a>
                  <span className="muted small">{t.due_date ? <span className={dl !== null && dl < 0 && st !== 'done' ? 'late' : ''}>Due {day(t.due_date)}{dl !== null && dl < 0 && st !== 'done' ? ' · overdue' : ''}</span> : 'No due date'}{t.priority === 'high' ? ' · High priority' : t.priority === 'low' ? ' · Low' : ''}</span>
                  <form action={moveTask} className="row">
                    <input type="hidden" name="id" value={t.id} /><input type="hidden" name="project_id" value={t.project_id} />
                    {NEXT[st] && <button className="chip go" name="status" value={NEXT[st]}>→ {TASK_STATUS[NEXT[st]]}</button>}
                    {st !== 'todo' && <button className="chip" name="status" value="todo">Back to to do</button>}
                  </form>
                  <form action={setTaskPriority} className="row">
                    <input type="hidden" name="id" value={t.id} /><input type="hidden" name="project_id" value={t.project_id} />
                    <select name="priority" aria-label="Priority" defaultValue={t.priority}>{Object.entries(PRIORITY).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
                    <button className="chip">Set</button>
                  </form>
                </article>);
            })}
          </section>))}
      </div>
      <h2>Add a task</h2>
      {!projects?.length ? <p className="muted">Add a project first.</p> : (
        <form action={addTask} className="grid4">
          <label>Project<select name="project_id" required defaultValue={filter || projects[0].id}>{projects.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
          <label>Task<input name="title" required maxLength={200} /></label>
          <label>Due date<input name="due_date" type="date" /></label>
          <label>Priority<select name="priority" defaultValue="normal">{Object.entries(PRIORITY).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <button className="btn dark">Add task</button>
        </form>)}
    </main>
  );
}
