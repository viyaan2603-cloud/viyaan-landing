'use client';
import { useEffect, useRef, useState } from 'react';

// Lets visitors explore the sample screens: tap or press Enter on any screen marked data-zoom to open it large
// (scroll inside it to read the small text), step through all of them with the arrows, and slide the "Our work" row
// with its own arrow buttons. Esc or the close button closes it.
type Item = { src: string; alt: string; title: string; wide: boolean };

export default function ZoomLayer() {
  const [items, setItems] = useState<Item[]>([]);
  const [i, setI] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const collect = () => [...document.querySelectorAll<HTMLImageElement>('img[data-zoom]')];
    const open = (img: HTMLImageElement) => {
      const all = collect();
      setItems(all.map((el) => ({ src: el.currentSrc || el.src, alt: el.alt, title: el.dataset.title || el.alt.replace(/^Sample:?\s*/i, ''), wide: el.naturalWidth > el.naturalHeight })));
      opener.current = img;
      setI(all.indexOf(img));
    };
    const onClick = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      const img = t.closest<HTMLImageElement>('img[data-zoom]');
      if (img) { open(img); return; }
      const btn = t.closest<HTMLElement>('[data-work-step]');
      if (btn) {
        const track = document.querySelector<HTMLElement>('.work__track');
        track?.scrollBy({ left: Number(btn.dataset.workStep) * track.clientWidth * 0.8, behavior: 'smooth' });
      }
    };
    const onKey = (e: KeyboardEvent) => {
      const img = (e.target as HTMLElement).closest?.('img[data-zoom]') as HTMLImageElement | null;
      if (img && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(img); }
    };
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); };
  }, []);

  const close = () => { setI(null); opener.current?.focus(); };
  useEffect(() => {
    if (i === null) return;
    document.documentElement.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') setI((v) => (v === null ? v : (v + 1) % items.length));
      if (e.key === 'ArrowLeft') setI((v) => (v === null ? v : (v - 1 + items.length) % items.length));
    };
    document.addEventListener('keydown', onKey);
    return () => { document.documentElement.style.overflow = ''; document.removeEventListener('keydown', onKey); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i === null, items.length]);

  if (i === null || !items[i]) return null;
  const it = items[i];
  const step = (d: number) => setI((v) => (v === null ? v : (v + d + items.length) % items.length));
  return (
    <div className="zoom" role="dialog" aria-modal="true" aria-label={it.title} onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className="zoom__top">
        <p><b>{it.title}</b><span>{i + 1} / {items.length}</span></p>
        <button ref={closeRef} type="button" className="zoom__x" onClick={close} aria-label="Close">✕</button>
      </div>
      <div className="zoom__stage" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
        <img className={it.wide ? 'zoom__img zoom__img--wide' : 'zoom__img'} src={it.src} alt={it.alt} />
      </div>
      <button type="button" className="zoom__nav zoom__nav--prev" onClick={() => step(-1)} aria-label="Previous screen">←</button>
      <button type="button" className="zoom__nav zoom__nav--next" onClick={() => step(1)} aria-label="Next screen">→</button>
      <p className="zoom__hint">{it.wide ? 'Scroll or drag to look around. ' : ''}Use the arrows to see the next screen.</p>
    </div>
  );
}
