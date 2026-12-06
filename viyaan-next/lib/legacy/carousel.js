// The services carousel (services page): the screens sit on a curved, cylinder-shaped wall that turns with a tap, a swipe or the arrows.
// Built with three.js. It only draws while it is moving, so it costs nothing when idle. If anything fails, the plain list of services stays.
import {
  WebGLRenderer, Scene, PerspectiveCamera, CylinderGeometry, Mesh, MeshBasicMaterial, TextureLoader, SRGBColorSpace, Group, DoubleSide,
} from 'three';

const R = 18;          // radius of the curved wall (large = gentle bend, so the screens stay readable)
const GAP = 0.04;      // space between cards, in radians
const IMAGES = {
  's-web': ['cafe-desktop', 'cafe-phone'], 's-book': ['booking-desktop', 'booking-phone'], 's-soft': ['crm-desktop', 'crm-phone'],
  's-ai': ['flow-board', 'chat-phone'], 's-ret': ['retention-desktop', 'retention-phone'], 's-new': ['app-phone', 'app-phone'],
};
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const pad = (n) => String(n).padStart(2, '0');

export function startCarousel(section, { calm }) {
  const cardsBox = section.querySelector('.cards');
  const slides = [...section.querySelectorAll('.card')].map((c) => ({
    id: c.id,
    num: c.querySelector('.num').firstChild.textContent.trim(),
    isNew: !!c.querySelector('.new'),
    title: c.querySelector('h3').textContent,
    text: c.querySelector('.card__body > p:not(.num):not(.from)').textContent,
    from: c.querySelector('.from')?.textContent || '',
    points: [...c.querySelectorAll('li')].map((li) => li.textContent),
    href: c.querySelector('.more').getAttribute('href'),
    ask: c.querySelector('.more').textContent.replace('→', '').trim(),
  }));
  const n = slides.length;
  if (!n || !cardsBox) throw new Error('no services');

  // ---- page furniture
  const root = el('div', 'carousel');
  const stage = el('div', 'carousel__stage');
  stage.tabIndex = 0; stage.setAttribute('role', 'group'); stage.setAttribute('aria-roledescription', 'carousel'); stage.setAttribute('aria-label', 'Our services. Use the arrow keys, swipe, or tap to move on.');
  const info = el('div', 'carousel__info'); info.setAttribute('aria-live', 'polite');
  const ctrl = el('div', 'carousel__ctrl');
  const names = el('span', 'carousel__names'); names.setAttribute('role', 'group'); names.setAttribute('aria-label', 'Choose a service');
  slides.forEach((s, i) => { const b = el('button', 'carousel__name', s.title.replace(' & ', ' & ')); b.type = 'button'; b.addEventListener('click', () => go(i + Math.round((idx - i) / n) * n)); names.append(b); });
  const arrows = el('span', 'carousel__arrows');
  const mk = (label, d) => { const b = el('button', 'carousel__btn'); b.type = 'button'; b.setAttribute('aria-label', label); b.textContent = d; return b; };
  const prev = mk('Previous service', '←'), next = mk('Next service', '→');
  arrows.append(prev, next); ctrl.append(names, arrows);
  root.append(stage, ctrl, info);
  cardsBox.before(root);

  // ---- three.js
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = SRGBColorSpace;
  stage.appendChild(renderer.domElement);
  const scene = new Scene(), wall = new Group(); scene.add(wall);
  const camera = new PerspectiveCamera(22, 1, 0.1, 120);
  const loader = new TextureLoader();
  const meshes = []; let mode = '', H = 2.6, maxW = 3.6;

  function cardWidth(aspect) { return Math.min(H * aspect, 3.4); }
  function build() {
    mode = innerWidth < 700 ? 1 : 0;
    meshes.splice(0).forEach((m) => { wall.remove(m); m.geometry.dispose(); m.material.map?.dispose(); m.material.dispose(); });
    H = mode ? 3.4 : 2.6; maxW = mode ? 1.7 : 3.4;
    slides.forEach((s, i) => {
      const placeholder = new MeshBasicMaterial({ color: 0x1a1a1a, side: DoubleSide });
      const mesh = new Mesh(new CylinderGeometry(R, R, H, 1, 1, true, -0.2, 0.4), placeholder);
      meshes[i] = mesh; wall.add(mesh); mesh.visible = false;
      loader.load('/screens/' + IMAGES[s.id][mode] + '.webp', (tex) => {
        if (meshes[i] !== mesh) { tex.dispose(); return; }
        tex.colorSpace = SRGBColorSpace; tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        const aspect = tex.image.width / tex.image.height, w = cardWidth(aspect), cardAspect = w / H;
        if (aspect > cardAspect) { tex.repeat.x = cardAspect / aspect; tex.offset.x = (1 - tex.repeat.x) / 2; }
        mesh.geometry.dispose(); mesh.geometry = new CylinderGeometry(R, R, H, 48, 1, true, -w / R / 2, w / R);
        mesh.material.dispose(); mesh.material = new MeshBasicMaterial({ map: tex, side: DoubleSide, toneMapped: false });
        maxW = Math.max(maxW, w); fit(); paint(); draw();
      });
    });
  }
  const STEP = () => maxW / R + 0.02;

  function fit() {
    const w = Math.max(1, stage.clientWidth), h = Math.max(1, stage.clientHeight);
    renderer.setSize(w, h, false); camera.aspect = w / h;
    const t = Math.tan((camera.fov * Math.PI) / 360);
    const dv = (H * 1.06) / (2 * t), dh = (maxW * 1.12) / (2 * t * camera.aspect);
    camera.position.set(0, 0, R + Math.max(dv, dh)); camera.lookAt(0, 0, 0); camera.updateProjectionMatrix();
  }

  // ---- movement
  let idx = 0, pos = 0, active = -1, drag = null, raf = 0, last = 0;
  const wrap = (d) => { d = ((d % n) + n) % n; return d > n / 2 ? d - n : d; };
  function paint() {
    const step = STEP();
    meshes.forEach((m, i) => {
      const d = wrap(i - pos);
      m.rotation.y = d * step; m.visible = Math.abs(d) < 2.6;
      if (m.material.color) m.material.color.setScalar(1 - Math.min(1, Math.abs(d)) * 0.72);
    });
  }
  function draw() { paint(); renderer.render(scene, camera); }
  function show() {
    const a = ((idx % n) + n) % n; if (a === active) return; active = a;
    const s = slides[a];
    [...names.children].forEach((b, i) => { b.classList.toggle('on', i === a); if (i === a) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    const head = el('h3', null, s.title); if (s.isNew) head.append(' ', el('span', 'new', 'New'));
    const ul = el('ul'); s.points.forEach((p) => ul.append(el('li', null, p)));
    const price = s.from ? el('p', 'from', s.from) : null;
    const link = el('a', 'more', s.ask + ' '); link.href = s.href; link.append(Object.assign(el('i', null, '→'), { ariaHidden: 'true' }));
    const left = el('div', 'carousel__lead'); left.append(el('p', 'num', s.num), head, el('p', null, s.text));
    const right = el('div', 'carousel__more'); right.append(ul); if (price) right.append(price); right.append(link);
    info.replaceChildren(left, right);
  }
  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    pos += (idx - pos) * (1 - Math.exp(-dt * 8));
    if (Math.abs(idx - pos) < 0.002) pos = idx;
    draw();
    raf = (pos !== idx || drag) ? requestAnimationFrame(tick) : 0;
  }
  function go(i) { idx = i; show(); if (calm) { pos = idx; draw(); } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  prev.addEventListener('click', () => go(idx - 1));
  next.addEventListener('click', () => go(idx + 1));
  stage.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(idx + 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx - 1); }
  });

  // drag or swipe to turn; a quick tap goes to the next one (the left edge goes back)
  stage.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, t: performance.now(), p: pos, vx: 0, lx: e.clientX, lt: performance.now(), moved: false };
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x; if (Math.abs(dx) > 6) drag.moved = true;
    if (!drag.moved) return;
    const now = performance.now(); drag.vx = (e.clientX - drag.lx) / Math.max(1, now - drag.lt); drag.lx = e.clientX; drag.lt = now;
    pos = drag.p - dx / (stage.clientWidth * 0.3); draw();
    if (!raf && !calm) { last = now; raf = requestAnimationFrame(tick); }
  });
  const end = (e) => {
    if (!drag) return; const d = drag; drag = null;
    if (!d.moved) {
      const r = stage.getBoundingClientRect();
      go(e.clientX - r.left < r.width * 0.22 ? idx - 1 : idx + 1);
    } else go(Math.round(pos - d.vx * 0.9));
  };
  stage.addEventListener('pointerup', end);
  stage.addEventListener('pointercancel', () => { if (drag) { drag = null; go(idx); } });

  // ---- sizes, visibility, links from other pages
  let lastMode = innerWidth < 700 ? 1 : 0;
  const onResize = () => { const m = innerWidth < 700 ? 1 : 0; if (m !== lastMode) { lastMode = m; build(); } fit(); draw(); };
  addEventListener('resize', onResize);
  const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { fit(); draw(); } }); io.observe(stage);
  function fromHash() {
    const i = slides.findIndex((s) => '#' + s.id === location.hash);
    if (i >= 0) { go(i); stage.scrollIntoView({ block: 'center' }); }
  }
  addEventListener('hashchange', fromHash);

  build(); fit(); show(); draw();
  section.classList.add('svcx');
  fromHash();
  return () => {
    cancelAnimationFrame(raf); io.disconnect(); removeEventListener('resize', onResize); removeEventListener('hashchange', fromHash);
    meshes.splice(0).forEach((m) => { m.geometry.dispose(); m.material.map?.dispose(); m.material.dispose(); });
    renderer.dispose(); root.remove(); section.classList.remove('svcx');
  };
}
