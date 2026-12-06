import { deleteTemplate, saveTemplate } from '@/app/actions';
import { requireAdmin } from '@/lib/auth';

export const metadata = { title: 'Reply templates' };

export default async function Templates() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from('message_templates').select('*').order('kind').order('position').order('created_at');
  const form = (t?: { id: string; kind: string; title: string; body: string; position: number }) => (
    <form action={saveTemplate} className="stack tpl-edit" key={t?.id ?? 'new'}>
      {t && <input type="hidden" name="id" value={t.id} />}
      <div className="fields">
        <label>Name<input name="title" required maxLength={80} defaultValue={t?.title} placeholder="e.g. Quote sent" /></label>
        <label>Used on<select name="kind" defaultValue={t?.kind ?? 'enquiry'}><option value="enquiry">Enquiries</option><option value="project">Projects</option></select></label>
        <label>Order<input name="position" inputMode="numeric" defaultValue={t?.position ?? 0} /></label>
      </div>
      <label>Message<textarea name="body" required rows={4} maxLength={1000} defaultValue={t?.body} placeholder="Hi {name}, …" /></label>
      <div className="row"><button className="btn dark">{t ? 'Save' : 'Add template'}</button></div>
    </form>
  );
  return (
    <main>
      <p><a href="/enquiries">← Enquiries</a></p>
      <header className="pagehead"><span className="eyebrow">Replies</span><h1>Reply templates</h1><p className="muted">Ready-made WhatsApp messages. They open in WhatsApp with the client&apos;s name filled in; you read and press send.</p></header>
      <p className="muted small">Words you can use: <code>{'{name}'}</code> first name · <code>{'{need}'}</code> what they asked for (enquiries) · <code>{'{project}'}</code> <code>{'{amount_due}'}</code> <code>{'{due_date}'}</code> (projects).</p>
      {(data ?? []).map((t) => (
        <section key={t.id} className="panel">
          {form(t)}
          <form action={deleteTemplate}><input type="hidden" name="id" value={t.id} /><button className="link danger">Delete this template</button></form>
        </section>))}
      <h2>Add a template</h2>
      <section className="panel">{form()}</section>
    </main>
  );
}
