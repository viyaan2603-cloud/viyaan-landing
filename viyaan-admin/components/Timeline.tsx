import { addActivity } from '@/app/actions';

export const KINDS: Record<string, string> = { note: 'Note', call: 'Call', whatsapp: 'WhatsApp', email: 'Email', meeting: 'Meeting', status: 'Status' };

type Row = { id: string; created_at: string; kind: string; body: string };

// What has happened with this person, newest first, with a small form to add a note or log a call.
export default function Timeline({ entity, id, rows }: { entity: 'enquiry' | 'client'; id: string; rows: Row[] }) {
  return (
    <section aria-label="Timeline">
      <h2>Timeline</h2>
      <form action={addActivity} className="stack">
        <input type="hidden" name="entity" value={entity} /><input type="hidden" name="entity_id" value={id} />
        <div className="row">
          <select name="kind" aria-label="What happened" defaultValue="note">{Object.entries(KINDS).filter(([k]) => k !== 'status').map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          <input name="body" className="grow" required maxLength={2000} aria-label="What happened, in a line" placeholder="Called, will decide Friday…" />
          <button className="btn">Add</button>
        </div>
      </form>
      {!rows.length ? <p className="muted small">Nothing yet. Notes, calls and status changes appear here.</p> : (
        <ol className="timeline">{rows.map((r) => (
          <li key={r.id}><span className={`tl-kind k-${r.kind}`}>{KINDS[r.kind] ?? r.kind}</span><p>{r.body}</p><time dateTime={r.created_at}>{new Date(r.created_at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</time></li>))}</ol>)}
    </section>
  );
}
