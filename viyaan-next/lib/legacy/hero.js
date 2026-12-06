// The gold V in the hero: the approved mark, extruded into solid metal, turning slowly and leaning toward the pointer.
// It only renders while the hero is on screen, so the rest of the page scrolls without any 3D cost.
import {
  WebGLRenderer, Scene, PMREMGenerator, ExtrudeGeometry, Shape, Vector2, MeshStandardMaterial, Mesh, Group,
  DirectionalLight, PerspectiveCamera, ACESFilmicToneMapping, SRGBColorSpace,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { LOGO_MAIN, LOGO_TIP } from './logo.js';

const shapeOf = (pts) => new Shape(pts.map(([x, y]) => new Vector2(x, -y)));

export async function startMark(host, { calm, lite }) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, lite ? 1.5 : 2));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const geo = new ExtrudeGeometry([shapeOf(LOGO_MAIN), shapeOf(LOGO_TIP)], {
    depth: 70, bevelEnabled: true, bevelThickness: 10, bevelSize: 7, bevelSegments: 4, curveSegments: 4,
  });
  geo.center();
  const s = 1 / 640; geo.scale(s, s, s);
  const gold = new MeshStandardMaterial({ color: 0xd6b06b, metalness: 1, roughness: 0.24 });
  const v = new Mesh(geo, gold);
  const pivot = new Group(); pivot.add(v); scene.add(pivot);

  const key = new DirectionalLight(0xfff1d6, 2.2); key.position.set(2, 3, 4); scene.add(key);
  const rim = new DirectionalLight(0xffc77a, 1.6); rim.position.set(-3, -1, -2); scene.add(rim);

  const camera = new PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 0, 4.6);

  // The V always fits inside its own box (never bigger than it), so it shrinks with the window and never sits behind the text.
  geo.computeBoundingBox();
  const bw = geo.boundingBox.max.x - geo.boundingBox.min.x, bh = geo.boundingBox.max.y - geo.boundingBox.min.y;
  const half = Math.tan((camera.fov * Math.PI) / 360);
  function size() {
    const w = Math.max(1, host.clientWidth), h = Math.max(1, host.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const margin = host.clientWidth < 700 ? 1.28 : 1.2; // room for the turn and the pointer tilt
    camera.position.z = Math.max((bh * margin) / (2 * half), (bw * margin) / (2 * half * camera.aspect));
    camera.updateProjectionMatrix();
  }
  host.appendChild(renderer.domElement);
  size();
  addEventListener('resize', size);

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const onMove = (e) => { pointer.tx = e.clientX / innerWidth - 0.5; pointer.ty = e.clientY / innerHeight - 0.5; };
  addEventListener('pointermove', onMove, { passive: true });

  await renderer.compileAsync?.(scene, camera);
  const t0 = performance.now();
  let visible = true, running = false, alive = true, raf = 0;
  function frame(now) {
    if (!alive) return;
    running = visible && !calm && !document.hidden;
    const t = (now - t0) / 1000;
    const intro = Math.min(1, t / 1.6), e = 1 - Math.pow(1 - intro, 3);
    pointer.x += (pointer.tx - pointer.x) * 0.05; pointer.y += (pointer.ty - pointer.y) * 0.05;
    pivot.rotation.y = calm ? -0.35 : (1 - e) * -1.4 + Math.sin(t * 0.35) * 0.32 + pointer.x * 0.5;
    pivot.rotation.x = calm ? 0.05 : Math.sin(t * 0.27) * 0.06 + pointer.y * 0.25;
    pivot.position.y = calm ? 0 : Math.sin(t * 0.6) * 0.03;
    v.scale.setScalar(calm ? 1 : 0.92 + 0.08 * e);
    renderer.render(scene, camera);
    if (running) raf = requestAnimationFrame(frame);
  }
  const wake = () => { if (alive && !running && visible && !document.hidden && !calm) { running = true; raf = requestAnimationFrame(frame); } };
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; wake(); }); io.observe(host);
  document.addEventListener('visibilitychange', wake);
  raf = requestAnimationFrame(frame);
  // Call this to stop everything and free the GPU (used when the page component unmounts).
  return () => {
    alive = false; cancelAnimationFrame(raf); io.disconnect();
    removeEventListener('resize', size); removeEventListener('pointermove', onMove); document.removeEventListener('visibilitychange', wake);
    geo.dispose(); gold.dispose(); renderer.dispose(); renderer.domElement.remove();
  };
}
