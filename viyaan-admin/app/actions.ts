'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { audit, requireAdmin } from '@/lib/auth';
import { addDays } from '@/lib/format';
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
  await audit(supabase, user.id, 'status:' + status, 'enquiry', id);
  revalidatePath('/enquiries'); revalidatePath('/');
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
  revalidatePath('/projects'); revalidatePath('/projects/' + id); revalidatePath('/');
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
  const { data } = await supabase.from('tasks').insert({ project_id: pid, title, due_date: s(f, 'due_date', 12) || null }).select('id').single();
  await audit(supabase, user.id, 'create', 'task', data?.id);
  revalidatePath('/projects/' + pid);
}
export async function moveTask(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const id = s(f, 'id', 60), status = s(f, 'status', 20), pid = s(f, 'project_id', 60);
  if (!TSK.includes(status)) return;
  await supabase.from('tasks').update({ status }).eq('id', id);
  await audit(supabase, user.id, 'status:' + status, 'task', id);
  revalidatePath('/projects/' + pid); revalidatePath('/projects');
}
export async function deleteTask(f: FormData) {
  const { supabase, user } = await requireAdmin();
  const id = s(f, 'id', 60), pid = s(f, 'project_id', 60);
  await supabase.from('tasks').delete().eq('id', id);
  await audit(supabase, user.id, 'delete', 'task', id);
  revalidatePath('/projects/' + pid);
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
