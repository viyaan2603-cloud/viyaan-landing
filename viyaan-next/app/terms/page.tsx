import Logo from '@/components/Logo';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: { absolute: "Terms of service — Viyaan" },
  description: "The terms for using the Viyaan website, sending enquiries and posting reviews.",
  alternates: { canonical: "/terms" },
};

export default function Page() {
  return (
<main id="main" className="page">
  <header className="page__head">
    <p className="eyebrow"><i></i>Legal</p>
    <h1 className="disp">Terms of service</h1>
    <p className="page__meta">Last updated: 6 December 2026</p>
  </header>
  <article className="prose">
    <p>These terms apply when you use this website, send us an enquiry or post a review. By using the site you agree to them. Our <a href="/privacy">privacy policy</a> and <a href="/cookies">cookie policy</a> also apply.</p>

    <h2>1. Who we are</h2>
    <p><span className="vn">Viyaan</span> Software &amp; AI Studio is an independent freelance business run by Navin in Chidambaram, Tamil Nadu, India. Contact us on <a href="https://wa.me/917339129828" target="_blank" rel="noopener">+91 73391 29828</a> or at <a href="mailto:viyaan2603@gmail.com">viyaan2603@gmail.com</a>.</p>

    <h2>2. Information on this site</h2>
    <p>The information here is general and may change. The screens shown are sample projects with sample names and figures. They aren’t real client work or results unless clearly labelled as such.</p>

    <h2>3. Enquiries, quotes and projects</h2>
    <ul>
      <li>Sending an enquiry doesn’t create a contract, and neither side has to go ahead.</li>
      <li><b>Free preview.</b> After you tell us your idea, we aim to send you a prototype to preview and a written quote within 7 days. The 7 days start once we have the details we need from you. The preview is free and you don’t have to go ahead. The rules for using it are in section 4.</li>
      <li>Every project is set out in a written proposal or agreement covering the features, price, dates, payments and support. Once you accept it, it’s our contract with you, and it overrides these terms wherever they differ.</li>
      <li>Prices shown on this website are starting points to help you plan. They are not offers or final quotes, and your price differs based on your requirements. Only the written quote or agreement sets the price.</li>
      <li>Work outside the agreed plan is quoted separately and done only if you approve it.</li>
    </ul>

    <h2>3A. Pricing, maintenance and what you pay directly</h2>
    <ul>
      <li><b>No commission.</b> We never take a share of your bookings, sales or payments. You pay us for the build and for maintenance, and nothing else.</li>
      <li><b>Build price.</b> Set in your written quote or agreement, and paid as agreed there (up front or in stages).</li>
      <li><b>Maintenance.</b> The first year after launch is free. After that, maintenance is 25% of the project price for each year, unless your agreement says otherwise. For example, on a ₹40,000 project it is ₹10,000 a year. Maintenance covers fixing faults, keeping the system running and the changes listed in your agreement.</li>
      <li><b>Everything you use is in your name and paid by you.</b> The domain, hosting, database, WhatsApp Business account, messaging, payment gateway and any AI services are opened in your name. We set them up and operate them for you while you are under contract, and you pay each provider directly at the provider’s own rates. Providers’ prices and taxes can change, and we don’t control them. Messaging and AI usage are billed monthly, so please keep the budget for them funded.</li>
      <li>We never hold your money for these services, and they are not part of our fee.</li>
    </ul>

    <h2>4. Ownership, and the free preview</h2>
    <p><b>Your idea is yours.</b> We keep what you tell us private (see the <a href="/privacy">privacy policy</a>).</p>
    <p><b>The preview is ours until you pay.</b> The prototype, designs, text, code and quote we prepare for your free preview belong to <span className="vn">Viyaan</span> until a written project agreement is signed and the agreed first payment is made. Until then you may look at it, and share it with your own team and partners only to decide whether to hire us. You must not:</p>
    <ul>
      <li>use it, or any part of it, in a live website, app, product or business;</li>
      <li>copy it, publish it, or build on it;</li>
      <li>show it, send it or describe it to another agency, freelancer or developer, or ask anyone else to build something the same as or very close to it;</li>
      <li>use our quote or plan to get a competing quote.</li>
    </ul>
    <p>The preview is free because we expect to be hired to build it. If these rules are broken, we may take legal action, including under the Copyright Act, 1957, and ask for damages and for the copying to stop. If you hire us, ownership of the finished work passes to you as set out in the project agreement.</p>

    <h2>4A. Finished projects</h2>
    <p>The text, design and logo of this website belong to <span className="vn">Viyaan</span>, and you may not copy them for commercial use. For client projects, ownership of the code, design and data passes to you as set out in your project agreement, once the agreed payments are made and the project agreement is signed. Before that, the work remains ours. Your accounts (domain, hosting, database, WhatsApp and the rest) are in your name from the start. Open-source and third-party parts stay under their own licences.</p>

    <h2>4B. Contract, ending it, and refunds</h2>
    <ul>
      <li>While you are under contract and your maintenance is in place, we look after your system and support you.</li>
      <li>You may end the contract by giving us 30 days’ notice in writing (WhatsApp or email is fine). Support and maintenance stop when the notice period ends.</li>
      <li>If you have paid for a maintenance year and end the contract part-way through, we refund the full months left after the notice period ends. For example, if your paid year runs August to August and you leave at the end of May, we refund June, July and August. The first free year has nothing to refund. The build price is not refunded once the work has been delivered.</li>
      <li>After the contract ends, everything that is in your name stays yours: your accounts, domain and data. We then stop operating them and no longer support the system.</li>
      <li>We aim to give you tools to make simple changes yourself. Until they are available, changes are made by us under your maintenance. If you or anyone else changes the system without us, we aren’t responsible for what that change breaks, and fixing it is quoted separately.</li>
    </ul>

    <h2>5. Reviews</h2>
    <p>If you send us a review:</p>
    <ul>
      <li>it must be your own honest experience of working with us;</li>
      <li>it must not be abusive or contain anyone else’s personal details;</li>
      <li>you allow us to publish it with your name, business and rating, and you can ask us to remove it at any time.</li>
    </ul>
    <p>We publish genuine reviews, both positive and negative, as written. We remove only content that breaks these rules. We never write reviews ourselves or pay for them.</p>

    <h2>6. Other services</h2>
    <p>The forms open WhatsApp or your email app, and some links lead to other websites. Those services have their own terms, and we aren’t responsible for them.</p>

    <h2>7. Our responsibility</h2>
    <p>We work to keep this site accurate and available, but it is provided as it is. As far as the law allows, we aren’t liable for indirect losses that come from using it. Nothing here limits any responsibility we can’t limit by law. Liability for client projects is covered by the project agreement.</p>

    <h2>8. Law and disputes</h2>
    <p>These terms are governed by the laws of India. Please contact us first so we can try to resolve any problem together. If we can’t, the courts at Chidambaram, Tamil Nadu will decide.</p>

    <h2>9. Changes</h2>
    <p>We may update these terms. The date at the top shows when they last changed.</p>
  </article>
</main>
  );
}
