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
    <p>The text, design and logo of this website belong to <span className="vn">Viyaan</span>, and you may not copy them for commercial use. For client projects, ownership of the code, design and data passes to you as set out in your project agreement, once the agreed payments are made. Open-source and third-party parts stay under their own licences.</p>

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
