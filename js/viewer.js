// Visualizador 3D (Three.js): bonecos articulados que giram com o dedo/mouse.
// Um único renderer é reaproveitado; a cada sorteio só a cena é reconstruída.
// createViewer() devolve null se o aparelho não suportar WebGL (o app usa o SVG).

import {
  BoxGeometry, CircleGeometry, CylinderGeometry, DirectionalLight, Group, HemisphereLight,
  Mesh, MeshStandardMaterial, PCFSoftShadowMap, PerspectiveCamera, PlaneGeometry, Scene,
  ShadowMaterial, SphereGeometry, Vector3, WebGLRenderer,
} from './vendor/three.bundle.min.js';
import { FLOOR_Y, buildPose } from './pose3d.js';

const COLORS = { a: 0xff7eb6, b: 0x5b92ff }; // rosa e azul
// Raios (início, fim) de cada trecho do membro: coxa → canela, braço → antebraço.
const TAPER = {
  leg: [[0.36, 0.26], [0.26, 0.17], [0.17, 0.14]],
  arm: [[0.23, 0.17], [0.17, 0.13], [0.13, 0.11]],
};
const START_YAW = -0.55;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function createViewer(host) {
  let renderer;
  try {
    renderer = new WebGLRenderer({ antialias: true, alpha: true });
  } catch {
    return null;
  }
  if (!renderer.getContext()) return null;

  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  const canvas = renderer.domElement;
  canvas.tabIndex = 0;
  canvas.setAttribute('role', 'img');
  host.append(canvas);

  const scene = new Scene();
  const camera = new PerspectiveCamera(34, 5 / 3, 0.1, 100);
  camera.position.set(0, 2.6, 12);
  camera.lookAt(0, -0.7, 0);

  scene.add(new HemisphereLight(0xffffff, 0x3a2f28, 1.25));
  const sun = new DirectionalLight(0xffffff, 2.4);
  sun.position.set(4, 9, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 30 });
  scene.add(sun);

  // Material e geometrias compartilhadas nunca são descartadas entre sorteios.
  const mats = {
    a: new MeshStandardMaterial({ color: COLORS.a, roughness: 0.5, metalness: 0.05 }),
    b: new MeshStandardMaterial({ color: COLORS.b, roughness: 0.5, metalness: 0.05 }),
    prop: new MeshStandardMaterial({ color: 0x6b5e54, roughness: 0.8 }),
    floor: new MeshStandardMaterial({ color: 0x1d1814, roughness: 1 }),
  };
  const sphereGeo = new SphereGeometry(1, 28, 20);

  const floor = new Mesh(new CircleGeometry(9, 48), mats.floor);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = FLOOR_Y - 0.02;
  floor.receiveShadow = true;
  const shadowCatcher = new Mesh(new PlaneGeometry(30, 30), new ShadowMaterial({ opacity: 0.5 }));
  shadowCatcher.rotation.x = -Math.PI / 2;
  shadowCatcher.position.y = FLOOR_Y - 0.01;
  shadowCatcher.receiveShadow = true;

  const world = new Group();
  world.rotation.y = START_YAW;
  scene.add(world);
  const stage = new Group(); // conteúdo da pose atual; reconstruído a cada sorteio
  world.add(floor, shadowCatcher, stage);

  const disposables = [];
  const up = new Vector3(0, 1, 0);

  function ball(pos, r, mat) {
    const m = new Mesh(sphereGeo, mat);
    m.scale.setScalar(r);
    m.position.set(...pos);
    m.castShadow = true;
    return m;
  }

  function tube(a, b, r0, r1, mat) {
    const va = new Vector3(...a);
    const dir = new Vector3(...b).sub(va);
    const len = dir.length();
    const geo = new CylinderGeometry(r1, r0, len, 22, 1);
    disposables.push(geo);
    const m = new Mesh(geo, mat);
    m.position.copy(va).addScaledVector(dir, 0.5);
    m.quaternion.setFromUnitVectors(up, dir.normalize());
    m.castShadow = true;
    return m;
  }

  function slab(a, b) {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const geo = new BoxGeometry(Math.hypot(dx, dy), 0.3, 5);
    disposables.push(geo);
    const m = new Mesh(geo, mats.prop);
    m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0);
    m.rotation.z = Math.atan2(dy, dx);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }

  // Elipsoide com o eixo maior ao longo de dir; (espessura, comprimento, largura).
  function ellipsoid(c, dir, [rt, rl, rw], mat) {
    const m = new Mesh(sphereGeo, mat);
    m.scale.set(rt, rl, rw);
    m.position.set(...c);
    m.quaternion.setFromUnitVectors(up, new Vector3(...dir).normalize());
    m.castShadow = true;
    return m;
  }

  // Ponto e direção do tronco a uma fração s (0 = pescoço, 1 = quadril).
  function spineAt(spine, s) {
    const lens = spine.slice(1).map((b, i) => Math.hypot(b[0] - spine[i][0], b[1] - spine[i][1]));
    let want = s * lens.reduce((x, y) => x + y, 0);
    let k = 0;
    while (k < lens.length - 1 && want > lens[k]) want -= lens[k++];
    const a = spine[k];
    const b = spine[k + 1];
    const u = lens[k] ? want / lens[k] : 0;
    return { p: a.map((v, i) => v + (b[i] - v) * u), dir: b.map((v, i) => v - a[i]) };
  }

  function addPerson(p, face) {
    const mat = mats[p.c];
    const len = p.limbs.filter((l) => l.torso).reduce((n, l) => n + Math.hypot(l.b[0] - l.a[0], l.b[1] - l.a[1]), 0);
    const top = p.spine[0];
    // tronco: cintura, peito (ombros largos) e quadril
    for (let i = 1; i < p.spine.length; i++) stage.add(tube(p.spine[i - 1], p.spine[i], 0.3, 0.3, mat));
    const chest = spineAt(p.spine, 0.3);
    stage.add(ellipsoid(chest.p, chest.dir, [0.38, Math.max(0.55, 0.34 * len), 0.54], mat));
    const hip = spineAt(p.spine, 0.86);
    stage.add(ellipsoid(hip.p, hip.dir, [0.34, Math.max(0.42, 0.2 * len), 0.5], mat));
    // pescoço e cabeça
    const neck = new Vector3(...p.head).sub(new Vector3(...top));
    stage.add(tube(top, p.head, 0.16, 0.16, mat));
    stage.add(ellipsoid(p.head, neck.lengthSq() > 0.01 ? neck.toArray() : [0, 1, 0], [0.4, 0.5, 0.4], mat));
    // braços e pernas afinando, com articulações, mãos e pés
    for (const l of p.limbs) {
      if (l.torso) continue;
      const [r0, r1] = TAPER[l.kind][Math.min(l.depth, 2)];
      const rEnd = l.leaf ? (l.kind === 'leg' ? 0.17 : 0.12) : r1;
      stage.add(tube(l.a, l.b, r0, rEnd, mat));
      if (l.depth === 0) stage.add(ball(l.a, r0, mat)); // ombro / quadril
      if (!l.leaf) stage.add(ball(l.b, rEnd, mat)); // cotovelo / joelho
      else if (l.kind === 'leg') stage.add(ellipsoid([l.b[0] + face * 0.1, l.b[1] - 0.03, l.b[2]], [1, 0, 0], [0.15, 0.3, 0.17], mat)); // pé
      else stage.add(ball(l.b, 0.17, mat)); // mão
    }
  }

  function setPose(pos) {
    stage.clear();
    for (const g of disposables.splice(0)) g.dispose();
    const { people, props } = buildPose(pos);
    for (const s of props) stage.add(slab(s.a, s.b));
    people.forEach((p, i) => {
      const other = people[1 - i];
      addPerson(p, other && other.head[0] < p.head[0] ? -1 : 1);
    });
    canvas.setAttribute('aria-label', `Modelo 3D esquemático: ${pos.nome}. Arraste para girar, ou use as setas do teclado.`);
    world.rotation.y = START_YAW;
    autoRotate = !reducedMotion;
    dirty = true;
  }

  /* ---------- interação ---------- */
  let dirty = true;
  let autoRotate = !reducedMotion;
  let dragX = null;
  const stopAuto = () => { autoRotate = false; };
  const rotate = (dy) => { world.rotation.y += dy; dirty = true; };

  canvas.style.touchAction = 'pan-y'; // rolagem vertical continua; arrasto horizontal gira
  canvas.addEventListener('pointerdown', (e) => { dragX = e.clientX; canvas.setPointerCapture(e.pointerId); stopAuto(); });
  canvas.addEventListener('pointermove', (e) => {
    if (dragX === null) return;
    rotate((e.clientX - dragX) * 0.011);
    dragX = e.clientX;
  });
  const endDrag = () => { dragX = null; };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    stopAuto();
    rotate(e.key === 'ArrowLeft' ? -0.25 : 0.25);
  });

  /* ---------- tamanho e laço de desenho ---------- */
  function resize() {
    const w = host.clientWidth;
    if (!w) return;
    const h = Math.round((w * 3) / 5);
    renderer.setSize(w, h, false);
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    dirty = true;
  }
  new ResizeObserver(resize).observe(host);
  resize();

  function frame() {
    if (!document.hidden) {
      if (autoRotate) rotate(0.0045);
      if (dirty) {
        renderer.render(scene, camera);
        dirty = false;
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  return { setPose, canvas };
}
