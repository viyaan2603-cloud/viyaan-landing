import { notFound } from 'next/navigation';
import { convertToClient, deleteEnquiry, saveEnquiryNotes, setEnquiryStatus, setFollowUp } from '@/app/actions';
import { requireAdmin } from '@/lib/auth';
import Timeline from '@/components/Timeline';
import { day, daysLeft, ENQUIRY_STATUS, fill, sourceOf, waLink } from '@/lib/format';

export const metadata = { title: 'Enquiry' };

export default async function Enquiry({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const { data: e } = await supabase.from('enquiries').select('*').eq('id', id).maybeSingle();
  if (!e) notFound();
  const { data: tpls } = await supabase.from('message_templates').select('id,title,body').eq('kind', 'enquiry').order('position').order('created_at');
  const { data: acts } = await supabase.from('activities').select('id,created_at,kind,body').eq('entity', 'enquiry').eq('entity_id', id).order('created_at', { ascending: false }).limit(100);
  const wa = waLink(e.phone);
  const fl = daysLeft(e.follow_up_on);
  const vars = { name: e.name.split(/\s+/)[0], need: e.need ?? 'your project' };
  const flow = ['new', 'contacted', 'preview_sent', 'quoted', 'won'];
  const at = flow.indexOf(e.status);
  return (
    <main>
      <p><a href="/enquiries">← All enquiries</a></p>
      <header className="pagehead"><span className="eyebrow">Viyaan</span><h1>{e.name}</h1><p className="muted">Received {day(e.created_at)} · <span className={`pill s-${e.status}`}>{ENQUIRY_STATUS[e.status]}</span></p></header>
      <ol className="steps" aria-label="Where this enquiry is">{flow.map((k, i) => <li key={k} className={i === at ? 'on' : i < at ? 'past' : ''} aria-current={i === at ? 'step' : undefined}>{ENQUIRY_STATUS[k]}</li>)}{e.status === 'lost' && <li className="on">Lost</li>}</ol>
      <div className="row" style={{ marginBottom: 20 }}>
        {wa && <a className="btn gold" href={wa} target="_blank" rel="noopener noreferrer">Reply on WhatsApp</a>}
        {e.email && <a className="btn" href={'mailto:' + e.email}>Reply by email</a>}
      </div>
      <section className="two">
        <div>
          <h2>What they wrote</h2>
          <p className="quote">{e.message}</p>
          <dl className="facts">
            <dt>Came from</dt><dd>{sourceOf(e.message)}</dd>
            <dt>Needs</dt><dd>{e.need ?? '—'}</dd>
            <dt>Budget</dt><dd>{e.budget ?? '—'}</dd>
            <dt>Phone</dt><dd>{e.phone ? <>{e.phone} {wa && <a href={wa} target="_blank" rel="noopener noreferrer">WhatsApp</a>}</> : '—'}</dd>
            <dt>Email</dt><dd>{e.email ? <a href={'mailto:' + e.email}>{e.email}</a> : '—'}</dd>
            <dt>Consent given</dt><dd>{day(e.consent_at)}{e.marketing_ok ? ' · agreed to tips and offers' : ' · no marketing'}</dd>
          </dl>
        </div>
        <div>
          <h2>Where it stands</h2>
          <form action={setEnquiryStatus} className="row">
            <input type="hidden" name="id" value={e.id} />
            <select name="status" aria-label="Status" defaultValue={e.status}>{Object.entries(ENQUIRY_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
            <button className="btn">Save status</button>
          </form>
          <h2>Follow up</h2>
          <form action={setFollowUp} className="row">
            <input type="hidden" name="table" value="enquiries" /><input type="hidden" name="id" value={e.id} />
            <input name="date" type="date" aria-label="Contact again on" defaultValue={e.follow_up_on ?? ''} />
            <button className="btn">Save date</button>
            <button className="chip" name="days" value="1">Tomorrow</button>
            <button className="chip" name="days" value="3">In 3 days</button>
            <button className="chip" name="days" value="7">In a week</button>
            {e.follow_up_on && <button className="chip del" name="clear" value="1">Clear</button>}
          </form>
          <p className="muted small">{e.follow_up_on ? (fl !== null && fl < 0 ? <span className="late">Follow-up was due {day(e.follow_up_on)}</span> : 'Contact again ' + (fl === 0 ? 'today' : 'on ' + day(e.follow_up_on))) : 'No date set. One is added for you when you mark it contacted or quoted.'}</p>
          <h2>Your notes</h2>
          <form action={saveEnquiryNotes} className="stack">
            <input type="hidden" name="id" value={e.id} />
            <textarea name="notes" aria-label="Notes" rows={7} maxLength={8000} defaultValue={e.notes} placeholder="Calls, what you promised, what they decided…" />
            <button className="btn">Save notes</button>
          </form>
          <div className="row spaced">
            <form action={convertToClient}><input type="hidden" name="id" value={e.id} /><button className="btn dark">They hired us: make a client</button></form>
            <form action={deleteEnquiry}><input type="hidden" name="id" value={e.id} /><button className="link danger">Delete this enquiry</button></form>
          </div>
          <p className="muted small">Deleting removes it for good. The privacy policy promises deletion within 3 months of last contact for enquiries that do not become a project.</p>
        </div>
      </section>
      <Timeline entity="enquiry" id={e.id} rows={acts ?? []} />
      <section aria-label="Reply templates">
        <h2>Reply with a template <a className="small" href="/templates">Edit wording</a></h2>
        {!wa ? <p className="muted">Add a phone number to send on WhatsApp. {e.email ? 'You can still reply by email above.' : ''}</p> : !tpls?.length ? <p className="muted">No templates yet.</p> : (
          <ul className="tpls">{tpls.map((x) => { const text = fill(x.body, vars); return (
            <li key={x.id}><div><b>{x.title}</b><p className="muted small">{text}</p></div><a className="btn gold" href={waLink(e.phone, text)!} target="_blank" rel="noopener noreferrer">Send on WhatsApp</a></li>); })}</ul>)}
      </section>
    </main>
  );
}
