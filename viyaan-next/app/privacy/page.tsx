import Logo from '@/components/Logo';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: { absolute: "Privacy policy — Viyaan" },
  description: "How Viyaan collects, uses, keeps and protects your personal data, and how to use your rights.",
  alternates: { canonical: "/privacy" },
};

export default function Page() {
  return (
<main id="main" className="page">
  <header className="page__head">
    <p className="eyebrow"><i></i>Legal</p>
    <h1 className="disp">Privacy policy</h1>
    <p className="page__meta">Last updated: 7 December 2026</p>
  </header>
  <article className="prose">
    <p>This policy explains what personal data <span className="vn">Viyaan</span> (“we”, “us”) collects, why, how long we keep it, and what you can ask us to do with it. It covers this website, our enquiry and review forms, and the messages you send us.</p>
    <p>We follow India’s Information Technology Act, 2000 and its rules on reasonable security practices, and the Digital Personal Data Protection Act, 2023 and the DPDP Rules, 2025, as their parts come into force.</p>

    <h2>1. Who we are</h2>
    <p><span className="vn">Viyaan</span> Software &amp; AI Studio, an independent freelance business run by Navin in Chidambaram, Tamil Nadu, India.<br />
    WhatsApp or phone: <a href="https://wa.me/917339129828" target="_blank" rel="noopener">+91 73391 29828</a> · Email: <a href="mailto:viyaan2603@gmail.com">viyaan2603@gmail.com</a></p>

    <h2>2. What we collect</h2>
    <ul>
      <li><b>Enquiry form:</b> your name, your phone number and/or email, the service you’re interested in, your message, and whether you want tips and offers from us.</li>
      <li><b>Review form:</b> your name, your business and city (optional), the kind of project, your star rating and your review.</li>
      <li><b>Messages, calls and projects:</b> what you choose to tell us when you contact us or work with us, and the billing details needed to invoice you.</li>
    </ul>
    <p>We don’t ask for more than we need. Please don’t send us passwords, bank or card details, or health information through the forms.</p>
    <p><b>What the website itself collects:</b> no cookies and no advertising tools. When we switch it on, we use Cloudflare Web Analytics to count visits and page views, and how fast pages load. It sets no cookies, doesn’t follow you across other websites, and doesn’t build a profile of you. We also keep simple counts of actions on the site (a page viewed, “Get your free demo”, “Call now” or WhatsApp tapped). A page view also notes the website that sent you here (its name only, such as google.com, never the full address), any campaign tag in the link you followed, and whether your screen is a phone, tablet or computer. We also count how many chats were started and finished, never what was typed in them. These counts hold no name, no IP address and no cookie. See the <a href="/cookies">cookie policy</a>. The website is hosted on Cloudflare, which may keep short technical logs (such as IP addresses) to keep the site secure and working.</p>

    <h2>2A. The chat assistant and the Telegram bot</h2>
    <p>The contact page has a chat that asks a few fixed questions about your business. We can also take the same enquiry through our Telegram bot. These are scripted assistants, not artificial intelligence, and a person reads what you send. In the chat we ask what kind of business you run, what you need, your answers to a few questions about it, your name, and a phone number or an email. We save your answers only after you tap “I agree”. If you leave before that, nothing is saved. In Telegram, the bot keeps your unfinished chat for up to 24 hours so it can carry on where you stopped, then deletes it. Telegram (the messaging service) carries those messages under its own privacy policy, and your Telegram username is saved with your enquiry if you have one. To stop, just stop replying. To have your enquiry deleted, see section 8. Please do not send health details, bank or card details or ID numbers in the chat.</p>

    <h2>3. How the forms work</h2>
    <p>When you press send on the enquiry form, two things happen. Your own WhatsApp or email app opens with your message written out, and you send it from there. And, once you have ticked the privacy box, we save a copy of your enquiry (name, phone or email, what you need, budget range, message, and whether you want tips and offers) in our private database, so we can reply and keep a record. Your WhatsApp or email message is handled by WhatsApp (Meta Platforms) or by your email provider and ours (Google Gmail), under their own privacy policies. The review form saves nothing on this website.</p>

    <p>When you press send on the review form, your review (name, business and city if you add them, project type, rating and your words) is saved in our private database. Nothing appears on this website until we have read it and approved it, and only if you ticked the box allowing us to publish it.</p>

    <h2>4. Why we use your data</h2>
    <ul>
      <li>To reply to your enquiry, prepare a quote and plan your project.</li>
      <li>To deliver, support and bill the work you hire us for.</li>
      <li>To publish your review, only if you ticked the box allowing it.</li>
      <li>To send you tips and offers, only if you asked for them.</li>
      <li>To meet legal duties, such as keeping tax and accounting records.</li>
    </ul>
    <p>We rely on the consent you give when you tick the boxes on our forms. You can withdraw it at any time (see section 8). Withdrawing it doesn’t affect anything we did before.</p>

    <h2>5. Who we share it with</h2>
    <p>We never sell your data or share it for other companies’ marketing. We share it only with:</p>
    <ul>
      <li>the services that carry or store our messages and records: WhatsApp (Meta), Gmail (Google), Supabase, which hosts our private database, Cloudflare, which hosts this website, and Telegram, if you use our Telegram bot;</li>
      <li>authorities, when the law requires us to.</li>
    </ul>
    <p>Some of these providers may store data outside India, as Indian law allows.</p>

    <h2>6. Your customers’ data in systems we build</h2>
    <p>When we build or run a system for your business (for example a booking system), we handle your customers’ data only on your instructions and only for that work. You decide what is collected and why. The details are set out in your project agreement.</p>

    <h2>7. How long we keep it</h2>
    <ul>
      <li><b>Enquiries that don’t become a project:</b> deleted within 3 months of our last contact.</li>
      <li><b>Project and billing records:</b> for as long as tax and accounting laws require.</li>
      <li><b>Published reviews:</b> until you ask us to remove them.</li>
      <li><b>Tips and offers:</b> until you tell us to stop.</li>
    </ul>

    <h2>8. Your rights</h2>
    <p>You can ask us to:</p>
    <ul>
      <li>tell you what personal data we hold about you and how we use it;</li>
      <li>correct, complete or update it;</li>
      <li>delete it, unless the law makes us keep it;</li>
      <li>withdraw your consent, for example to remove your review or stop our messages;</li>
      <li>let someone you nominate use these rights for you if you die or become unable to.</li>
    </ul>
    <p>Message us on WhatsApp or email us at the details in section 1. We may need to confirm it’s you. We’ll reply within 30 days.</p>

    <h2>9. Tips, offers and advertising</h2>
    <p>We send tips and offers only if you ticked the box asking for them. Reply “STOP” on WhatsApp or by email at any time and we’ll stop. We don’t use advertising cookies on this website at present. If we start, they will stay off unless you agree to them, and the cookie policy will name them.</p>

    <h2>10. How we protect it</h2>
    <p>We keep your data in accounts protected by strong passwords and two-step sign-in, limit who can see it, and delete what we no longer need. No method of sending or storing data is completely secure. If a breach affects you, we will tell you and the authorities as the law requires.</p>

    <h2>11. Your ideas and our previews</h2>
    <p>The ideas and business details you share with us are kept private. We use them only to prepare your preview and quote, and we don’t share them with anyone else, except the services in section 5 that carry our messages.</p>
    <p>The free preview and quote we prepare for you are our work and are covered by section 4 of our <a href="/terms">terms of service</a>. Until you sign a project agreement and pay, you must not use them in production, copy them, or show them to another agency or developer to have the same thing built.</p>

    <h2>12. Children</h2>
    <p>Our services are for businesses and adults. We don’t knowingly collect data from anyone under 18. If you think a child has sent us their details, tell us and we’ll delete them.</p>

    <h2>13. Complaints and grievance officer</h2>
    <p>For any question or complaint about your data, contact our grievance officer, Navin, at <a href="mailto:viyaan2603@gmail.com">viyaan2603@gmail.com</a> or <a href="https://wa.me/917339129828" target="_blank" rel="noopener">+91 73391 29828</a>. We’ll reply within 30 days. If you aren’t satisfied, you can complain to the Data Protection Board of India.</p>

    <h2>14. Changes to this policy</h2>
    <p>If we change this policy, we’ll update the date at the top. If a change affects how we use data you’ve already given us, we’ll tell you first.</p>
  </article>
</main>
  );
}
