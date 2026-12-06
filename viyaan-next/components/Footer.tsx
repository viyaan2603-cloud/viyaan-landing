import Logo from './Logo';
import Wordmark from './Wordmark';

export default function Footer() {
  return (
    <>
<footer className="foot">
  <div className="foot__grid">
    <div>
      <a href="/" className="foot__brand" aria-label="Viyaan Software & AI Studio, home"><Logo className="foot__mark" /><span><b className="vn">Viyaan</b><small>Software &amp; AI Studio</small></span></a>
      <p>Websites, booking systems, business software, AI automation and retention systems for growing businesses.</p>
      <p className="foot__contact"><a href="https://wa.me/917339129828" rel="noopener" target="_blank">WhatsApp +91 73391 29828</a><a href="tel:+917339129828">Call +91 73391 29828</a><a href="mailto:viyaan2603@gmail.com">viyaan2603@gmail.com</a></p>
    </div>
    <div><h3>What we build</h3><a href="/services/websites">Websites</a><a href="/services/booking-systems">Booking systems</a><a href="/services/business-software">Business software</a><a href="/services/ai-automation">AI &amp; automation</a><a href="/services/customer-retention">Retention systems</a></div>
    <div><h3>Studio</h3><a href="/how-we-work">How we work</a><a href="/reviews">Client reviews</a><a href="/faq">FAQ</a><a href="/blog">Blog</a><a href="/contact">Contact &amp; free preview</a></div>
    <div><h3>Legal</h3><a href="/privacy">Privacy policy</a><a href="/terms">Terms of service</a><a href="/cookies">Cookie policy</a><button type="button" className="linkbtn" data-cookie-settings="">Cookie settings</button></div>
  </div>
  <Wordmark className="wm--foot" />
  <div className="foot__base"><span>© <span data-year="">2026</span> <span className="vn">Viyaan</span> Software &amp; AI Studio</span><span>Chidambaram, Tamil Nadu, India. Your message goes by WhatsApp or email, and we keep a copy to reply to you.</span></div>
</footer>

<div className="consent" id="consent" role="dialog" aria-modal="false" aria-labelledby="consent-title" hidden>
  <p className="consent__title" id="consent-title">Cookies on this website</p>
  <p className="consent__text" data-consent-text="">We would like to use optional cookies to understand visits and measure our ads. Nothing optional runs unless you allow it. <a href="/cookies">Cookie policy</a></p>
  <div className="consent__opts" data-consent-opts="">
    <label className="check"><input type="checkbox" checked disabled /> Necessary (always on): remembers your choice here</label>
    <label className="check" data-kind="analytics"><input type="checkbox" name="analytics" /> Analytics: which pages are visited, counted without your name</label>
    <label className="check" data-kind="marketing"><input type="checkbox" name="marketing" /> Marketing: measures our ads on Google or Meta</label>
  </div>
  <div className="consent__btns">
    <button type="button" className="btn btn--sm btn--plain" data-consent="reject">Reject optional</button>
    <button type="button" className="btn btn--sm btn--plain" data-consent="save">Save choices</button>
    <button type="button" className="btn btn--sm btn--plain btn--gold" data-consent="accept">Accept all</button>
  </div>
</div>

    </>
  );
}
