import { sendTestAlert } from '@/app/actions';
import { requireAdmin } from '@/lib/auth';

export const metadata = { title: 'Alerts' };

export default async function Alerts({ searchParams }: { searchParams: Promise<{ sent?: string }> }) {
  await requireAdmin();
  const { sent } = await searchParams;
  const ready = !!process.env.TELEGRAM_BOT_TOKEN && !!process.env.TELEGRAM_CHAT_ID;
  return (
    <main>
      <header className="pagehead"><span className="eyebrow">Automation</span><h1>Alerts</h1><p className="muted">When someone sends an enquiry on your website, your phone buzzes within seconds, even in class.</p></header>
      <section className="panel">
        <h2>Phone alerts <span className={'pill ' + (ready ? 'p-running' : 's-lost')}>{ready ? 'Connected' : 'Not set up'}</span></h2>
        {sent === '1' && <p role="status" className="muted"><b>Sent.</b> Check your phone. If nothing arrived, the chat id is probably wrong.</p>}
        {sent === '0' && <p role="alert" className="err">Could not send. Check the bot token and chat id.</p>}
        {ready ? <form action={sendTestAlert}><button className="btn dark">Send a test alert</button></form> : (
          <ol className="stack">
            <li>On Telegram, open <b>@BotFather</b>, send <code>/newbot</code>, choose a name, and copy the token it gives you.</li>
            <li>Open your new bot and send it any message (for example “hi”).</li>
            <li>Open <code>https://api.telegram.org/bot&lt;your token&gt;/getUpdates</code> in a browser and copy the number after <code>"chat":{'{'}"id":</code>.</li>
            <li>Put them in the <code>.env.local</code> file of both apps as <code>TELEGRAM_BOT_TOKEN</code> and <code>TELEGRAM_CHAT_ID</code>, then restart. At hosting time, set them as secrets there too.</li>
          </ol>)}
        <p className="muted small spaced">The token stays on the server only. Alerts are plain text, so nothing a visitor types can change them.</p>
      </section>
      <section className="panel spaced">
        <h2>What is automatic</h2>
        <ul className="feed">
          <li><i className="dot" /><span className="grow">New enquiry from the website<small>Alert with name, need, budget, phone, a WhatsApp link and a link to the enquiry. Needs the website to be live.</small></span></li>
          <li><i className="dot" /><span className="grow">Away reply on WhatsApp<small>Set in WhatsApp Business, Business tools, Away message and Greeting message. It works right now, for clients who message you directly.</small></span></li>
        </ul>
      </section>
      <section className="panel spaced">
        <h2>Back up your data</h2>
        <p className="muted">Download a copy to your own computer. Do it once a week, and before any big change. Keep the files somewhere safe: they hold your clients&apos; names, phone numbers and emails.</p>
        <p><a className="btn gold" href="/api/export/everything">Download everything (one file)</a></p>
        <p className="muted small">Or one list at a time, to open in Excel or Google Sheets:</p>
        <p className="row">{[['enquiries', 'Enquiries'], ['clients', 'Clients'], ['projects', 'Projects'], ['payments', 'Payments'], ['documents', 'Quotes and invoices'], ['expenses', 'Expenses'], ['renewals', 'Renewals']].map(([k, l]) => <a key={k} className="chip" href={`/api/export/${k}`}>{l}</a>)}</p>
        <p className="muted small">This is a copy for you to keep. It does not replace Supabase&apos;s own backups, which you should also check in your Supabase project settings.</p>
      </section>
    </main>
  );
}
