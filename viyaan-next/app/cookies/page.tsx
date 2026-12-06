import Logo from '@/components/Logo';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: { absolute: "Cookie policy — Viyaan" },
  description: "Which cookies and browser storage the Viyaan website uses, and how to control them.",
  alternates: { canonical: "/cookies" },
};

export default function Page() {
  return (
<main id="main" className="page">
  <header className="page__head">
    <p className="eyebrow"><i></i>Legal</p>
    <h1 className="disp">Cookie policy</h1>
    <p className="page__meta">Last updated: 6 December 2026</p>
  </header>
  <article className="prose">
    <p>Cookies are small files a website saves in your browser. This page lists everything this website saves in your browser, and why.</p>

    <h2>What we use today</h2>
    <p><b>No cookies and no advertising trackers.</b> Our fonts and images come from our own website, so visiting it doesn’t contact Google, Meta or any other company. The only things saved in your browser are these:</p>
    <div className="table-wrap">
      <table>
        <thead><tr><th scope="col">Name</th><th scope="col">Type</th><th scope="col">Why</th><th scope="col">How long</th></tr></thead>
        <tbody>
          <tr><td><code>viyaan-enquiry</code>, <code>viyaan-review</code></td><td>Session storage (necessary)</td><td>Keeps what you typed in a form if you leave the page and come back.</td><td>Until you send the form or close the tab</td></tr>
          <tr><td><code>viyaan-consent</code></td><td>Local storage (necessary)</td><td>Remembers your cookie choice, if you make one.</td><td>Until you clear your browser data</td></tr>
        </tbody>
      </table>
    </div>
    <p>None of these leave your device, and we can’t read them.</p>

    <h2>Visit counts</h2>
    <p>When we switch it on, we use Cloudflare Web Analytics to count visits and page views and to measure how fast pages load. It sets no cookies and stores nothing in your browser. We use only the totals.</p>

    <h2>Optional cookies</h2>
    <p>We may later use advertising measurement, to see whether our Google or Meta ads work. If we do:</p>
    <ul>
      <li>they will stay off until you say yes in the cookie banner;</li>
      <li>saying no will be as easy as saying yes, and the site will work exactly the same;</li>
      <li>this page will name each tool, its cookies and how long they last.</li>
    </ul>

    <h2>Changing your choice</h2>
    <p>You can change your choice at any time with the cookie settings button below, which is also at the bottom of every page. You can also clear or block cookies and site data in your browser’s settings.</p>
    <p><button type="button" className="btn btn--sm btn--plain" data-cookie-settings="">Cookie settings</button></p>

    <h2>Questions</h2>
    <p>Message us on <a href="https://wa.me/917339129828" target="_blank" rel="noopener">+91 73391 29828</a> or email <a href="mailto:viyaan2603@gmail.com">viyaan2603@gmail.com</a>. Our <a href="/privacy">privacy policy</a> has more on how we handle personal data.</p>
  </article>
</main>
  );
}
