export const inr = (n: number | string | null | undefined) =>
  '₹' + Number(n ?? 0).toLocaleString('en-IN', { maximumFractionDigits: 0 });

export const day = (d: string | null | undefined) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

export const ENQUIRY_STATUS: Record<string, string> = {
  new: 'New', contacted: 'Contacted', preview_sent: 'Preview sent', quoted: 'Quoted', won: 'Won', lost: 'Lost',
};
export const PROJECT_STATUS: Record<string, string> = { pending: 'Pending', running: 'Running', paused: 'Paused', done: 'Done' };
export const TASK_STATUS: Record<string, string> = { todo: 'To do', doing: 'Doing', review: 'Review', done: 'Done' };
export const SERVICES: Record<string, string> = {
  web: 'Websites & growth', book: 'Booking systems', soft: 'Business software', ai: 'AI & automation', ret: 'Retention systems', new: 'New products',
};
export const monthStart = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1).toISOString(); };
export const todayIST = () => new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10);
// Days until a date-only value, in India time. Negative means overdue.
export const daysLeft = (d: string | null | undefined) => d ? Math.round((Date.parse(d + 'T00:00:00Z') - Date.parse(todayIST() + 'T00:00:00Z')) / 86400_000) : null;
export const PRIORITY: Record<string, string> = { low: 'Low', normal: 'Normal', high: 'High' };
// WhatsApp link. A 10-digit Indian number gets 91 in front, because wa.me needs the country code.
export const waLink = (phone: string | null | undefined, text?: string) => {
  let d = (phone ?? '').replace(/\D/g, '');
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  if (d.length === 10) d = '91' + d;
  if (d.length < 11) return null;
  return 'https://wa.me/' + d + (text ? '?text=' + encodeURIComponent(text) : '');
};
// Fills {name}, {need} and similar into a template. Unknown words are left as they are.
export const fill = (body: string, vars: Record<string, string>) => body.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m);
export const addDays = (n: number) => new Date(Date.now() + 5.5 * 3600_000 + n * 86400_000).toISOString().slice(0, 10);
// Where an enquiry came from, read from the "(Sent through …)" line the chat and the Telegram bot add to the brief.
export const sourceOf = (message: string | null | undefined) => {
  const m = /\(Sent through ([^)]{1,80})\)/i.exec(message ?? '');
  if (!m) return 'Contact form';
  const t = m[1].toLowerCase();
  return t.includes('telegram') ? 'Telegram bot' : t.includes('chat') ? 'Website chat' : m[1];
};
