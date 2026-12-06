import EnquiryForm from '@/components/EnquiryForm';
import EnquiryChat from '@/components/EnquiryChat';
import Logo from '@/components/Logo';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: { absolute: "Contact Viyaan — free preview and quote in 7 days" },
  description: "Tell Viyaan your idea on WhatsApp, by phone, email or the form, and get a prototype to preview and a written quote within 7 days. Based in Chidambaram, Tamil Nadu.",
  alternates: { canonical: "/contact" },
};

export default function Page() {
  return (
<main id="main" className="page page--wide">
  <header className="page__head">
    <p className="eyebrow"><i></i>Contact</p>
    <h1 className="disp">Tell us your idea. <em>See it in 7 days.</em></h1>
    <p className="page__lead">Tell us your problem, and we’ll plan a solution that fits your business. You get a prototype to preview and a written quote within 7 days. It’s free, and you decide afterwards.</p>
  </header>

  <div className="contact-layout">
    <div className="contact-side reveal">
      <h2 className="h-small">Reach us directly</h2>
      <ul className="direct direct--big">
        <li><span>WhatsApp</span><a href="https://wa.me/917339129828?text=Hello%20Viyaan%2C%20I%27d%20like%20a%20free%20preview%20for%20my%20idea." target="_blank" rel="noopener">+91 73391 29828</a></li>
        <li><span>Call</span><a href="tel:+917339129828">+91 73391 29828</a></li>
        <li><span>Email</span><a href="mailto:viyaan2603@gmail.com">viyaan2603@gmail.com</a></li>
        <li><span>Based in</span><b>Chidambaram, Tamil Nadu, India</b></li>
      </ul>

      <h2 className="h-small">What happens next</h2>
      <ol className="next">
        <li><b>You tell us your idea.</b> A few lines about your business is enough.</li>
        <li><b>We prepare your preview.</b> Within 7 days: a prototype to look through and a written quote with the price and dates.</li>
        <li><b>You decide.</b> Happy? We start. Not for you? You owe nothing.</li>
      </ol>
      <p className="muted">The free preview stays ours until you sign and pay, and can’t be used or shown to another agency. See the <a href="/terms">terms</a>.</p>
      <p className="muted">Questions first? Read the <a href="/faq">FAQ</a> or our <a href="/privacy">privacy policy</a>.</p>
    </div>

    <section className="contact-form reveal" aria-labelledby="h-form">
      <h2 id="h-form" className="h-small">Get your free demo</h2>
      <details className="chatpick">
        <summary>Prefer to chat? Answer a few quick questions instead</summary>
        <EnquiryChat />
      </details>
      <EnquiryForm />
    </section>
  </div>
</main>
  );
}
