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
