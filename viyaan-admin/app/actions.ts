'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { audit, requireAdmin } from '@/lib/auth';
import { addDays } from '@/lib/format';
import { INVOICE_STATUS, QUOTE_STATUS } from '@/lib/money';
import { db } from '@/lib/supabase';

const s = (f: FormData, k: string, max = 500) => String(f.get(k) ?? '').trim().slice(0, max);
const n = (f: FormData, k: string) => { const v = Number(String(f.get(k) ?? '').replace(/,/g, '')); return Number.isFinite(v) ? v : 0; };
const ENQ = ['new', 'contacted', 'preview_sent', 'quoted', 'won', 'lost'];
const PRJ = ['pending', 'running', 'paused', 'done'];
const TSK = ['todo', 'doing', 'review', 'done'];
const PRI = ['low', 'normal', 'high'];
// Only plain web addresses are stored, so a link can never be a script.
const link = (f: FormData, k: string) => { const v = s(f, k, 300); if (!v) return null; try { const u = new URL(v); return u.protocol === 'http:' || u.protocol === 'https:' ? u.href : null; } catch { return null; } };
const date = (f: FormData, k: string) => { const v = s(f, k, 12); return /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null; };

// ---------- sign in / out ----------
export async function login(_: unknown, f: FormData) {
  const supabase = await db();
  if (!supabase) redirect('/setup');
  const { error } = await supabase.auth.signInWithPassword({ email: s(f, 'email', 200), password: String(f.get('password') ?? '') });
  if (error) return { error: 'That email or password is not right.' };
  redirect('/');
}
export async function logout() {
  const supabase = await db();
  await supabase?.auth.signOut();
  redirect('/login');
}

// ---------- enquiries and clients ----------
export async function setEnquiryStatus(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const id = s(f, 'id', 60), status = s(f, 'status', 20);
  if (!ENQ.includes(status)) return;
  const patch: Record<string, unknown> = { status, last_contact_at: status === 'new' ? null : new Date().toISOString() };
  if (status === 'won' || status === 'lost') patch.follow_up_on = null;
  else if (status === 'contacted' || status === 'preview_sent' || status === 'quoted') {
    // Suggest a follow-up so a quiet lead is not forgotten. Keeps a date you already set.
    const { data: cur } = await supabase.from('enquiries').select('follow_up_on').eq('id', id).maybeSingle();
    if (cur && !cur.follow_up_on) patch.follow_up_on = addDays(status === 'quoted' ? 3 : 2);
  }
  await supabase.from('enquiries').update(patch).eq('id', id);
  await supabase.from('activities').insert({ entity: 'enquiry', entity_id: id, kind: 'status', body: 'Status changed to ' + status.replace('_', ' ') });
  await audit(supabase, user.id, 'status:' + status, 'enquiry', id);
  revalidatePath('/enquiries'); revalidatePath('/enquiries/' + id); revalidatePath('/');
}
export async function saveEnquiryNotes(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const id = s(f, 'id', 60);
  await supabase.from('enquiries').update({ notes: s(f, 'notes', 8000) }).eq('id', id);
  await audit(supabase, user.id, 'notes', 'enquiry', id);
  revalidatePath('/enquiries/' + id);
}
export async function deleteEnquiry(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const id = s(f, 'id', 60);
  await supabase.from('enquiries').delete().eq('id', id);
  await audit(supabase, user.id, 'delete', 'enquiry', id);
  redirect('/enquiries');
}
export async function convertToClient(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const id = s(f, 'id', 60);
  const { data: e } = await supabase.from('enquiries').select('name,phone,email,id').eq('id', id).maybeSingle();
  if (!e) return;
  const { data: c } = await supabase.from('clients').insert({ name: e.name, phone: e.phone, email: e.email, enquiry_id: e.id }).select('id').single();
  await supabase.from('enquiries').update({ status: 'won' }).eq('id', id);
  await audit(supabase, user.id, 'convert', 'enquiry', id);
  revalidatePath('/clients'); revalidatePath('/enquiries');
  redirect('/clients' + (c ? '#c' + c.id : ''));
}
export async function addClient(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const name = s(f, 'name', 120); if (!name) return;
  const { data } = await supabase.from('clients').insert({ name, business: s(f, 'business', 160) || null, phone: s(f, 'phone', 30) || null, email: s(f, 'email', 200) || null }).select('id').single();
  await audit(supabase, user.id, 'create', 'client', data?.id);
  revalidatePath('/clients');
}
export async function deleteClient(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const id = s(f, 'id', 60);
  await supabase.from('clients').delete().eq('id', id);
  await audit(supabase, user.id, 'delete', 'client', id);
  revalidatePath('/clients');
}

// ---------- projects, tasks, payments ----------
export async function addProject(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const name = s(f, 'name', 160); if (!name) return;
  const { data } = await supabase.from('projects').insert({ name, client_id: s(f, 'client_id', 60) || null, quote_amount: n(f, 'quote_amount'), due_date: s(f, 'due_date', 12) || null }).select('id').single();
  await audit(supabase, user.id, 'create', 'project', data?.id);
  revalidatePath('/projects');
  if (data) redirect('/projects/' + data.id);
}
export async function setProjectStatus(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const id = s(f, 'id', 60), status = s(f, 'status', 20);
  if (!PRJ.includes(status)) return;
  await supabase.from('projects').update({ status }).eq('id', id);
  await audit(supabase, user.id, 'status:' + status, 'project', id);
  // Finished project: the first year of care is free, so a yearly maintenance renewal is set for one year from today at 25%
  // of the build price. It shows in Renewals with reminders. An existing one for this project is never duplicated.
  if (status === 'done') {
    const { data: p } = await supabase.from('projects').select('name,client_id,quote_amount').eq('id', id).maybeSingle();
    if (p?.client_id && Number(p.quote_amount) > 0) {
      const title = (p.name + ' — yearly maintenance').slice(0, 160);
      const { data: have } = await supabase.from('renewals').select('id').eq('client_id', p.client_id).eq('title', title).limit(1);
      if (!have?.length) {
        const on = addDays(365);
        const { data: r } = await supabase.from('renewals').insert({ title, kind: 'maintenance', client_id: p.client_id, renews_on: on, amount: Math.round(Number(p.quote_amount) * 0.25), notes: 'First year free. Then 25% of the build price a year, as in the agreement.' }).select('id').single();
        await audit(supabase, user.id, 'auto maintenance renewal', 'renewal', r?.id);
      }
    }
  }
  revalidatePath('/projects'); revalidatePath('/projects/' + id); revalidatePath('/'); revalidatePath('/clients/renewals');
}
export async function saveProjectDetails(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const id = s(f, 'id', 60), priority = s(f, 'priority', 10);
  if (!PRI.includes(priority)) return;
  await supabase.from('projects').update({
    description: s(f, 'description', 4000), start_date: date(f, 'start_date'), due_date: date(f, 'due_date'),
    live_url: link(f, 'live_url'), repo_url: link(f, 'repo_url'), priority, notes: s(f, 'notes', 8000),
  }).eq('id', id);
  await audit(supabase, user.id, 'details', 'project', id);
  revalidatePath('/projects/' + id); revalidatePath('/projects'); revalidatePath('/');
}
export async function addMilestone(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const pid = s(f, 'project_id', 60), title = s(f, 'title', 200); if (!title) return;
  const { data } = await supabase.from('milestones').insert({ project_id: pid, title, due_date: date(f, 'due_date') }).select('id').single();
  await audit(supabase, user.id, 'create', 'milestone', data?.id);
  revalidatePath('/projects/' + pid);
}
export async function toggleMilestone(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const id = s(f, 'id', 60), pid = s(f, 'project_id', 60);
  await supabase.from('milestones').update({ done: f.get('done') === '1' }).eq('id', id);
  await audit(supabase, user.id, 'toggle', 'milestone', id);
  revalidatePath('/projects/' + pid);
}
export async function deleteMilestone(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const id = s(f, 'id', 60), pid = s(f, 'project_id', 60);
  await supabase.from('milestones').delete().eq('id', id);
  await audit(supabase, user.id, 'delete', 'milestone', id);
  revalidatePath('/projects/' + pid);
}
export async function deleteProject(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const id = s(f, 'id', 60);
  await supabase.from('projects').delete().eq('id', id);
  await audit(supabase, user.id, 'delete', 'project', id);
  redirect('/projects');
}
export async function addTask(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const pid = s(f, 'project_id', 60), title = s(f, 'title', 200); if (!title) return;
  const { data } = await supabase.from('tasks').insert({ project_id: pid, title, due_date: date(f, 'due_date'), priority: PRI.includes(s(f, 'priority', 8)) ? s(f, 'priority', 8) : 'normal' }).select('id').single();
  await audit(supabase, user.id, 'create', 'task', data?.id);
  revalidatePath('/projects/' + pid); revalidatePath('/projects/tasks'); revalidatePath('/projects/upcoming');
}
export async function moveTask(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const id = s(f, 'id', 60), status = s(f, 'status', 20), pid = s(f, 'project_id', 60);
  if (!TSK.includes(status)) return;
  await supabase.from('tasks').update({ status }).eq('id', id);
  await audit(supabase, user.id, 'status:' + status, 'task', id);
  revalidatePath('/projects/' + pid); revalidatePath('/projects'); revalidatePath('/projects/tasks'); revalidatePath('/projects/upcoming');
}
export async function deleteTask(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const id = s(f, 'id', 60), pid = s(f, 'project_id', 60);
  await supabase.from('tasks').delete().eq('id', id);
  await audit(supabase, user.id, 'delete', 'task', id);
  revalidatePath('/projects/' + pid); revalidatePath('/projects/tasks'); revalidatePath('/projects/upcoming');
}
export async function addPayment(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const pid = s(f, 'project_id', 60), amount = n(f, 'amount'); if (amount <= 0) return;
  const { data } = await supabase.from('payments').insert({ project_id: pid, amount, paid_on: s(f, 'paid_on', 12) || new Date().toISOString().slice(0, 10), note: s(f, 'note', 300) }).select('id').single();
  await audit(supabase, user.id, 'create', 'payment', data?.id);
  revalidatePath('/projects/' + pid); revalidatePath('/');
}
export async function deletePayment(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const id = s(f, 'id', 60), pid = s(f, 'project_id', 60);
  await supabase.from('payments').delete().eq('id', id);
  await audit(supabase, user.id, 'delete', 'payment', id);
  revalidatePath('/projects/' + pid); revalidatePath('/');
}

// ---------- follow-ups and templates ----------
export async function setFollowUp(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const table = s(f, 'table', 20), id = s(f, 'id', 60);
  if (table !== 'enquiries' && table !== 'clients') return;
  const days = Number(s(f, 'days', 4));
  let when: string | null;
  if (f.get('clear')) when = null;
  else if (Number.isInteger(days) && days > 0 && days <= 365) when = addDays(days);
  else when = date(f, 'date');
  await supabase.from(table).update({ follow_up_on: when }).eq('id', id);
  await audit(supabase, user.id, when ? 'follow-up ' + when : 'follow-up cleared', table === 'clients' ? 'client' : 'enquiry', id);
  revalidatePath('/'); revalidatePath('/clients'); revalidatePath('/enquiries/' + id);
}
export async function saveTemplate(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const id = s(f, 'id', 60), kind = s(f, 'kind', 10), title = s(f, 'title', 80), body = s(f, 'body', 1000);
  if (!title || !body || (kind !== 'enquiry' && kind !== 'project')) return;
  const row = { kind, title, body, position: n(f, 'position') };
  if (id) await supabase.from('message_templates').update(row).eq('id', id); else await supabase.from('message_templates').insert(row);
  await audit(supabase, user.id, id ? 'update' : 'create', 'template', id || undefined);
  revalidatePath('/templates');
}
export async function deleteTemplate(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const id = s(f, 'id', 60);
  await supabase.from('message_templates').delete().eq('id', id);
  await audit(supabase, user.id, 'delete', 'template', id);
  revalidatePath('/templates');
}

// ---------- money: business details, quotes, invoices, expenses ----------
export async function saveBusiness(f: FormData) {
  const { supabase, user } = await requireAdmin();
  await supabase.from('business_settings').upsert({
    id: 1, name: s(f, 'name', 160), address: s(f, 'address', 500), phone: s(f, 'phone', 30), email: s(f, 'email', 200),
    tax_id: s(f, 'tax_id', 40), pay_details: s(f, 'pay_details', 600), terms: s(f, 'terms', 1000), updated_at: new Date().toISOString(),
  });
  await audit(supabase, user.id, 'save', 'business details');
  revalidatePath('/billing/settings');
  redirect('/billing/settings?saved=1');
}
// Next number for the year, like INV-2026-003. The unique column stops a clash; we try again if one happens.
async function nextNumber(supabase: NonNullable<Awaited<ReturnType<typeof db>>>, kind: string) {
  const prefix = (kind === 'quote' ? 'QUO-' : 'INV-') + new Date().getFullYear() + '-';
  const { data } = await supabase.from('documents').select('number').like('number', prefix + '%').order('number', { ascending: false }).limit(1);
  const last = Number(data?.[0]?.number?.slice(prefix.length)) || 0;
  return prefix + String(last + 1).padStart(3, '0');
}
async function insertDocument(supabase: NonNullable<Awaited<ReturnType<typeof db>>>, row: Record<string, unknown>) {
  for (let i = 0; i < 3; i++) {
    const number = await nextNumber(supabase, String(row.kind));
    const { data, error } = await supabase.from('documents').insert({ ...row, number }).select('id').single();
    if (data) return data.id as string;
    if (!error || !/duplicate|unique/i.test(error.message)) break;
  }
  return null;
}
export async function createDocument(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const kind = s(f, 'kind', 10), pid = s(f, 'project_id', 60) || null;
  if (kind !== 'quote' && kind !== 'invoice') return;
  let bill = '', desc = 'Services', amount = 0;
  if (pid) {
    const { data: p } = await supabase.from('projects').select('name,quote_amount,client_id').eq('id', pid).maybeSingle();
    if (p) {
      desc = p.name; amount = Number(p.quote_amount) || 0;
      if (p.client_id) { const { data: c } = await supabase.from('clients').select('name,business,phone,email').eq('id', p.client_id).maybeSingle(); if (c) bill = [c.name, c.business, c.phone, c.email].filter(Boolean).join('\n'); }
    }
  }
  const id = await insertDocument(supabase, { kind, project_id: pid, bill_to: bill, due_on: kind === 'invoice' ? addDays(7) : addDays(15) });
  if (!id) redirect('/billing?e=1');
  await supabase.from('doc_items').insert({ document_id: id, position: 0, description: desc.slice(0, 300), qty: 1, rate: amount });
  await audit(supabase, user.id, 'create ' + kind, 'document', id);
  redirect('/billing/' + id);
}
export async function quoteToInvoice(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const qid = s(f, 'id', 60);
  const { data: q } = await supabase.from('documents').select('*').eq('id', qid).eq('kind', 'quote').maybeSingle();
  if (!q) return;
  const id = await insertDocument(supabase, { kind: 'invoice', project_id: q.project_id, bill_to: q.bill_to, tax_percent: q.tax_percent, notes: q.notes, due_on: addDays(7) });
  if (!id) redirect('/billing?e=1');
  const { data: items } = await supabase.from('doc_items').select('position,description,qty,rate').eq('document_id', qid);
  if (items?.length) await supabase.from('doc_items').insert(items.map((i) => ({ ...i, document_id: id })));
  await audit(supabase, user.id, 'quote to invoice', 'document', id);
  redirect('/billing/' + id);
}
export async function saveDocument(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const id = s(f, 'id', 60), tax = Math.min(100, Math.max(0, n(f, 'tax_percent')));
  await supabase.from('documents').update({ bill_to: s(f, 'bill_to', 500), issued_on: date(f, 'issued_on') ?? undefined, due_on: date(f, 'due_on'), tax_percent: tax, notes: s(f, 'notes', 1000) }).eq('id', id);
  await audit(supabase, user.id, 'edit', 'document', id);
  revalidatePath('/billing/' + id);
}
export async function addItem(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const did = s(f, 'document_id', 60), description = s(f, 'description', 300), qty = n(f, 'qty') || 1, rate = n(f, 'rate');
  if (!description || qty <= 0 || rate < 0) return;
  const { count } = await supabase.from('doc_items').select('id', { count: 'exact', head: true }).eq('document_id', did);
  if ((count ?? 0) >= 40) return;
  await supabase.from('doc_items').insert({ document_id: did, position: count ?? 0, description, qty, rate });
  await audit(supabase, user.id, 'add line', 'document', did);
  revalidatePath('/billing/' + did);
}
export async function deleteItem(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const id = s(f, 'id', 60), did = s(f, 'document_id', 60);
  await supabase.from('doc_items').delete().eq('id', id);
  await audit(supabase, user.id, 'remove line', 'document', did);
  revalidatePath('/billing/' + did);
}
export async function setDocStatus(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const id = s(f, 'id', 60), status = s(f, 'status', 12);
  const { data: d } = await supabase.from('documents').select('kind,status,number,project_id').eq('id', id).maybeSingle();
  if (!d || d.status === status) return;
  if (!(d.kind === 'quote' ? QUOTE_STATUS : INVOICE_STATUS).includes(status)) return;
  // Marking an invoice paid also records the money against the project, once.
  if (status === 'paid' && d.status !== 'paid' && d.project_id && f.get('record') === '1') {
    const { data: items } = await supabase.from('doc_items').select('qty,rate').eq('document_id', id);
    const { data: doc } = await supabase.from('documents').select('tax_percent').eq('id', id).maybeSingle();
    const { total } = (await import('@/lib/money')).totals(items ?? [], doc?.tax_percent ?? 0);
    if (total > 0) await supabase.from('payments').insert({ project_id: d.project_id, amount: total, paid_on: new Date().toISOString().slice(0, 10), note: ('Invoice ' + d.number).slice(0, 300) });
  }
  await supabase.from('documents').update({ status }).eq('id', id);
  await audit(supabase, user.id, 'status:' + status, 'document', id);
  revalidatePath('/billing/' + id); revalidatePath('/billing'); revalidatePath('/');
  if (d.project_id) revalidatePath('/projects/' + d.project_id);
}
export async function deleteDocument(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const id = s(f, 'id', 60);
  await supabase.from('documents').delete().eq('id', id);
  await audit(supabase, user.id, 'delete', 'document', id);
  redirect('/billing');
}
const CATS = ['domain', 'hosting', 'tools', 'software', 'other'];
export async function addExpense(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const title = s(f, 'title', 160), amount = n(f, 'amount'), category = s(f, 'category', 12), pid = s(f, 'project_id', 60) || null;
  if (!title || amount <= 0 || !CATS.includes(category)) return;
  const { data } = await supabase.from('expenses').insert({ title, amount, category, project_id: pid, spent_on: date(f, 'spent_on') ?? new Date().toISOString().slice(0, 10) }).select('id').single();
  await audit(supabase, user.id, 'create', 'expense', data?.id);
  revalidatePath('/billing/expenses'); revalidatePath('/insights'); if (pid) revalidatePath('/projects/' + pid);
  if (f.get('back')) redirect(String(f.get('back')).startsWith('/projects/') ? String(f.get('back')) : '/billing/expenses');
}
export async function deleteExpense(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const id = s(f, 'id', 60), pid = s(f, 'project_id', 60);
  await supabase.from('expenses').delete().eq('id', id);
  await audit(supabase, user.id, 'delete', 'expense', id);
  revalidatePath('/billing/expenses'); revalidatePath('/insights'); if (pid) revalidatePath('/projects/' + pid);
}

// ---------- renewals ----------
const RKIND = ['domain', 'hosting', 'maintenance', 'other'];
export async function addRenewal(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const title = s(f, 'title', 160), kind = s(f, 'kind', 12), on = date(f, 'renews_on'), amount = n(f, 'amount');
  if (!title || !on || !RKIND.includes(kind)) return;
  const { data } = await supabase.from('renewals').insert({ title, kind, renews_on: on, client_id: s(f, 'client_id', 60) || null, amount: amount > 0 ? amount : null, notes: s(f, 'notes', 1000) }).select('id').single();
  await audit(supabase, user.id, 'create', 'renewal', data?.id);
  revalidatePath('/clients/renewals'); revalidatePath('/');
}
// Moves the date forward a year at a time until it is in the future.
export async function renewRenewal(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const id = s(f, 'id', 60);
  const { data: r } = await supabase.from('renewals').select('renews_on').eq('id', id).maybeSingle();
  if (!r) return;
  const today = new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10);
  const d = new Date(r.renews_on + 'T00:00:00Z');
  for (let i = 0; i < 10; i++) { d.setUTCFullYear(d.getUTCFullYear() + 1); if (d.toISOString().slice(0, 10) > today) break; }
  await supabase.from('renewals').update({ renews_on: d.toISOString().slice(0, 10) }).eq('id', id);
  await audit(supabase, user.id, 'renewed', 'renewal', id);
  revalidatePath('/clients/renewals'); revalidatePath('/');
}
export async function deleteRenewal(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const id = s(f, 'id', 60);
  await supabase.from('renewals').delete().eq('id', id);
  await audit(supabase, user.id, 'delete', 'renewal', id);
  revalidatePath('/clients/renewals'); revalidatePath('/');
}

// ---------- content ----------
export async function savePrice(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const key = s(f, 'service_key', 10), raw = s(f, 'from_amount', 12);
  await supabase.from('site_prices').upsert({ service_key: key, from_amount: raw ? n(f, 'from_amount') : null, line: s(f, 'line', 300), updated_at: new Date().toISOString() });
  await audit(supabase, user.id, 'save', 'price', key);
  revalidatePath('/content');
}
export async function saveFaq(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const id = s(f, 'id', 60), question = s(f, 'question', 200), answer = s(f, 'answer', 3000); if (!question || !answer) return;
  const row = { question, answer, published: f.get('published') === 'on', position: n(f, 'position') };
  if (id) await supabase.from('faqs').update(row).eq('id', id); else await supabase.from('faqs').insert(row);
  await audit(supabase, user.id, id ? 'update' : 'create', 'faq', id || undefined);
  revalidatePath('/content');
}
export async function deleteFaq(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const id = s(f, 'id', 60);
  await supabase.from('faqs').delete().eq('id', id);
  await audit(supabase, user.id, 'delete', 'faq', id);
  revalidatePath('/content');
}
export async function saveReview(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const name = s(f, 'name', 120), body = s(f, 'body', 2000), rating = Math.min(5, Math.max(1, Math.round(n(f, 'rating')))); if (!name || !body) return;
  const { data } = await supabase.from('reviews').insert({ name, business: s(f, 'business', 160) || null, rating, body, published: f.get('published') === 'on' }).select('id').single();
  await audit(supabase, user.id, 'create', 'review', data?.id);
  revalidatePath('/content');
}
export async function setReviewPublished(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const id = s(f, 'id', 60);
  await supabase.from('reviews').update({ published: f.get('published') === '1' }).eq('id', id);
  await audit(supabase, user.id, 'publish', 'review', id);
  revalidatePath('/content');
}
export async function deleteReview(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const id = s(f, 'id', 60);
  await supabase.from('reviews').delete().eq('id', id);
  await audit(supabase, user.id, 'delete', 'review', id);
  revalidatePath('/content');
}

// ---------- alerts ----------
export async function sendTestAlert() {
  const { supabase, user } = await requireAdmin();
  const { notifyOwner } = await import('@/lib/notify');
  const ok = await notifyOwner('Test alert from Viyaan admin. If you can read this on your phone, enquiry alerts will reach you.');
  await audit(supabase, user.id, ok ? 'test alert sent' : 'test alert failed', 'alerts');
  redirect('/alerts?sent=' + (ok ? '1' : '0'));
}

// ---------- timeline and client details ----------
const KIND = ['note', 'call', 'whatsapp', 'email', 'meeting'];
export async function addActivity(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const entity = s(f, 'entity', 10), id = s(f, 'entity_id', 60), kind = s(f, 'kind', 12), body = s(f, 'body', 2000);
  if ((entity !== 'enquiry' && entity !== 'client') || !KIND.includes(kind) || !body) return;
  await supabase.from('activities').insert({ entity, entity_id: id, kind, body });
  if (entity === 'enquiry') await supabase.from('enquiries').update({ last_contact_at: new Date().toISOString() }).eq('id', id);
  await audit(supabase, user.id, 'activity:' + kind, entity, id);
  revalidatePath(entity === 'client' ? '/clients/' + id : '/enquiries/' + id);
}
export async function updateClient(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const id = s(f, 'id', 60), name = s(f, 'name', 120); if (!name) return;
  await supabase.from('clients').update({ name, business: s(f, 'business', 160) || null, phone: s(f, 'phone', 30) || null, email: s(f, 'email', 200) || null, notes: s(f, 'notes', 8000) }).eq('id', id);
  await audit(supabase, user.id, 'update', 'client', id);
  revalidatePath('/clients/' + id); revalidatePath('/clients');
}
export async function setTaskPriority(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const id = s(f, 'id', 60), pri = s(f, 'priority', 8), pid = s(f, 'project_id', 60);
  if (!PRI.includes(pri)) return;
  await supabase.from('tasks').update({ priority: pri }).eq('id', id);
  await audit(supabase, user.id, 'priority:' + pri, 'task', id);
  revalidatePath('/projects/' + pid); revalidatePath('/projects/tasks');
}
// Turns a maintenance renewal into an invoice for the client. Domain and hosting renewals are paid by the client to the provider
// directly, so only our own maintenance plans are invoiced.
export async function invoiceRenewal(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const rid = s(f, 'id', 60);
  const { data: r } = await supabase.from('renewals').select('title,kind,client_id,amount,renews_on').eq('id', rid).maybeSingle();
  if (!r || r.kind !== 'maintenance' || !Number(r.amount)) return;
  let bill = '';
  if (r.client_id) { const { data: c } = await supabase.from('clients').select('name,business,phone,email').eq('id', r.client_id).maybeSingle(); if (c) bill = [c.name, c.business, c.phone, c.email].filter(Boolean).join('\n'); }
  const id = await insertDocument(supabase, { kind: 'invoice', project_id: null, bill_to: bill, due_on: addDays(7), notes: 'Maintenance year starting ' + r.renews_on + '.' });
  if (!id) redirect('/billing?e=1');
  await supabase.from('doc_items').insert({ document_id: id, position: 0, description: ('Maintenance: ' + r.title).slice(0, 300), qty: 1, rate: Number(r.amount) });
  await audit(supabase, user.id, 'invoice renewal', 'document', id);
  redirect('/billing/' + id);
}

// ---------- two-step sign-in ----------
// Step two after the password: the 6-digit code from the authenticator app.
export async function verifyLoginCode(_: unknown, f: FormData) {
  const supabase = await db();
  if (!supabase) redirect('/setup');
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) redirect('/login');
  const code = s(f, 'code', 12).replace(/\s/g, '');
  if (!/^\d{6}$/.test(code)) return { error: 'Enter the 6 digits from your authenticator app.' };
  const { data: fl } = await supabase.auth.mfa.listFactors();
  const factor = fl?.totp?.[0];
  if (!factor) redirect('/');
  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: factor.id, code });
  if (error) return { error: 'That code is not right, or it has expired. Wait for the next one and try again.' };
  redirect('/');
}
// Confirms the first code after scanning the QR code. Only then is two-step sign-in switched on.
export async function confirmMfa(_: unknown, f: FormData) {
  const { supabase, user } = await requireAdmin();
  const factorId = s(f, 'factor_id', 60), code = s(f, 'code', 12).replace(/\s/g, '');
  if (!/^\d{6}$/.test(code)) return { error: 'Enter the 6 digits from your authenticator app.' };
  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code });
  if (error) return { error: 'That code is not right. Check the time on your phone and try the next code.' };
  await audit(supabase, user.id, 'two-step on', 'account');
  redirect('/security?on=1');
}
export async function removeMfa(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const factorId = s(f, 'factor_id', 60);
  await supabase.auth.mfa.unenroll({ factorId });
  await audit(supabase, user.id, 'two-step off', 'account');
  redirect('/security?off=1');
}
