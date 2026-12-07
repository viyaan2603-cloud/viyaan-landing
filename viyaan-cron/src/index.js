// Runs every 5 minutes. It holds no customer data, only the addresses and secrets below.
//  1. Calls the Viyaan admin reminder route (enquiry, deadline, renewal and follow-up reminders).
//  2. Checks that the website and the admin answer, and tells the owner on Telegram when one stays down for
//     two checks in a row, every hour while it stays down, and once when it comes back.
// Secrets: CRON_SECRET (same as the admin app), TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID. Variables: ADMIN_URL, SITE_URL.
// Storage: STATE (a small key-value store that only counts failed checks).

const tell = async (env, text) => {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return;
  await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text, disable_web_page_preview: true }),
    signal: AbortSignal.timeout(5000),
  }).catch(() => null);
};

async function up(url) {
  for (let i = 0; i < 2; i++) { // one quick retry, so a single dropped connection does not count as down
    try {
      const r = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(15000), headers: { 'User-Agent': 'viyaan-health-check' } });
      if (r.status < 500) return true;
    } catch { /* try again */ }
  }
  return false;
}

async function check(env, name, url) {
  const key = 'fail:' + name;
  const ok = await up(url);
  const before = Number((await env.STATE.get(key)) || 0);
  if (ok) {
    if (before >= 2) await tell(env, `${name} is back up.\n${url}`);
    if (before) await env.STATE.delete(key);
    return;
  }
  const n = before + 1;
  await env.STATE.put(key, String(n), { expirationTtl: 86400 });
  if (n === 2) await tell(env, `${name} is DOWN.\nIt did not answer two checks in a row (about 10 minutes).\n${url}`);
  else if (n > 2 && n % 12 === 0) await tell(env, `${name} is still down (${Math.round((n * 5) / 60)} hour${n >= 24 ? 's' : ''}).\n${url}`);
}

export default {
  async scheduled(_event, env, ctx) {
    ctx.waitUntil(fetch(`${env.ADMIN_URL}/api/cron/reminders`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.CRON_SECRET}` },
      signal: AbortSignal.timeout(20000),
    }).then((r) => { if (!r.ok) console.log('reminders failed', r.status); }).catch((e) => console.log('reminders error', String(e))));
    ctx.waitUntil(check(env, 'Website', env.SITE_URL + '/'));
    ctx.waitUntil(check(env, 'Admin', env.ADMIN_URL + '/login'));
  },
  fetch() { return new Response('Viyaan reminder and health scheduler', { status: 200 }); },
};
