// Calls the Viyaan admin reminder route every 5 minutes. It holds no data: just the secret and the address.
// Secrets: CRON_SECRET (same value as in the admin app). Variable: ADMIN_URL.
export default {
  async scheduled(_event, env, ctx) {
    ctx.waitUntil(fetch(`${env.ADMIN_URL}/api/cron/reminders`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.CRON_SECRET}` },
      signal: AbortSignal.timeout(20000),
    }).then((r) => { if (!r.ok) console.log('reminders failed', r.status); }).catch((e) => console.log('reminders error', String(e))));
  },
  fetch() { return new Response('Viyaan reminder scheduler', { status: 200 }); },
};
