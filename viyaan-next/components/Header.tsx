import Logo from './Logo';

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
    <a href="/services">Services</a>
    <a href="/#process">How we work</a>
    <a href="/reviews">Reviews</a>
    <a href="/faq">FAQ</a>
  </nav>
  <div className="top__end">
    <a className="btn btn--sm" href="/contact"><span>Free preview</span><i aria-hidden="true">→</i></a>
    <details className="mnav">
      <summary aria-label="Open menu"><span></span><span></span></summary>
      <nav aria-label="Main (phone)">
        <a href="/">Home</a>
        <a href="/services">Services</a>
            <a href="/#process">How we work</a>
        <a href="/reviews">Reviews</a>
        <a href="/faq">FAQ</a>
        <a href="/contact">Contact</a>
      </nav>
    </details>
  </div>
</header>

    </>
  );
}
