import Logo from './Logo';

const PHONE = '+917339129828';

export default function Header() {
  return (
    <>
<a className="skip" href="#main">Skip to the content</a>
<header className="top">
  <a className="brand" href="/" aria-label="Viyaan Software & AI Studio, home">
    <Logo />
    <span><b className="vn">Viyaan</b><small>Software &amp; AI Studio</small></span>
  </a>
  <nav className="menu" aria-label="Main">
    <a href="/">Home</a>
    <a href="/services">Services</a>
    <a href="/how-we-work">How we work</a>
    <a href="/reviews">Reviews</a>
    <a href="/faq">FAQ</a>
  </nav>
  <div className="top__end">
    <a className="btn btn--call btn--sm" href={`tel:${PHONE}`} aria-label="Call Viyaan on +91 73391 29828">
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" /></svg>
      <span className="btn__num">+91 73391 29828</span>
    </a>
    <a className="btn btn--sm btn--demo" href="/contact"><span><span className="long">Get your free demo</span><span className="short">Free demo</span></span><i aria-hidden="true">→</i></a>
    <details className="mnav">
      <summary aria-label="Open menu"><span></span><span></span></summary>
      <nav aria-label="Main (phone)">
        <a href="/">Home</a>
        <a href="/services">Services</a>
        <a href="/how-we-work">How we work</a>
        <a href="/reviews">Reviews</a>
        <a href="/faq">FAQ</a>
        <a href="/blog">Blog</a>
        <a href="/contact">Contact</a>
      </nav>
    </details>
  </div>
</header>

    </>
  );
}
