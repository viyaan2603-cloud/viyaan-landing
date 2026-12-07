import type { Instrumentation } from 'next';
import { notifyOwner } from '@/lib/notify';

// When the website breaks on the server, the owner gets a Telegram message with the page and a short reason.
// Same error at most once a minute, and at most 12 messages an hour, so one outage can never flood the phone.
// Only the page, the kind of error and a short message are sent: no headers, cookies or what visitors typed.
const seen = new Map<string, number>();
let hourStart = 0, sentThisHour = 0;

export const onRequestError: Instrumentation.onRequestError = async (err, request, context) => {
  try {
    const message = err instanceof Error ? err.message : String(err);
    const key = context.routePath + '|' + message.slice(0, 80);
    const now = Date.now();
    if (now - (seen.get(key) ?? 0) < 60_000) return;
    if (now - hourStart > 3_600_000) { hourStart = now; sentThisHour = 0; }
    if (sentThisHour >= 12) return;
    seen.set(key, now); sentThisHour++;
    if (seen.size > 200) seen.clear();
    const path = request.path.split('?')[0].slice(0, 120);
    await notifyOwner(`Website error\n${request.method} ${path}\n${context.routeType} · ${context.routePath}\n${message.replace(/\s+/g, ' ').slice(0, 300)}`);
  } catch { /* an alert failing must never make things worse */ }
};
