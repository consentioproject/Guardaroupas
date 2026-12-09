// Visualizador 3D (Three.js): bonecos articulados que giram com o dedo/mouse.
// Um único renderer é reaproveitado; a cada sorteio só a cena é reconstruída.
// createViewer() devolve null se o aparelho não suportar WebGL (o app usa o SVG).

import {
  BoxGeometry, BufferGeometry, CircleGeometry, DirectionalLight, Float32BufferAttribute, GLTFLoader,
  Group, HemisphereLight, Matrix4, Mesh, MeshStandardMaterial, PCFSoftShadowMap, PerspectiveCamera,
  PlaneGeometry, Quaternion, Scene, ShadowMaterial, SphereGeometry, Vector3, WebGLRenderer, cloneSkinned,
} from './vendor/three.bundle.min.js';
import { FLOOR_Y, buildPose } from './pose3d.js';

const COLORS = { a: 0xff7eb6, b: 0x5b92ff }; // rosa e azul
// Perfis do corpo humano (fração do comprimento -> raio em unidades; 1 unidade ~ 38 cm).
// Torso: [fração, espessura, largura]; membros: [fração, raio].
const TORSO = [[0, 0.05, 0.05], [0.05, 0.24, 0.34], [0.17, 0.3, 0.46], [0.3, 0.27, 0.41], [0.43, 0.25, 0.35],
  [0.57, 0.28, 0.38], [0.7, 0.32, 0.44], [0.82, 0.29, 0.5], [0.92, 0.2, 0.33], [0.98, 0.13, 0.14], [1, 0.1, 0.1]];
const LEG = [[0, 0.27], [0.1, 0.27], [0.3, 0.2], [0.5, 0.15], [0.6, 0.17], [0.72, 0.16], [0.9, 0.1], [1, 0.09]];
const ARM = [[0, 0.16], [0.12, 0.15], [0.3, 0.13], [0.43, 0.105], [0.55, 0.115], [0.7, 0.09], [0.79, 0.07], [0.87, 0.095], [0.96, 0.08], [1, 0.03]];
const NECK = [[0, 0.14], [1, 0.12]];
const MODEL_URL = new URL('./vendor/body.glb', import.meta.url).href;
const M_TO_UNITS = 2.55; // o manequim tem 1,8 m; 20 px = 1 unidade e 1 m = 51 px
const key = (n) => n.replace('mixamorig:', '').replace('mixamorig', '');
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
  camera.position.set(0, 2.3, 10.6);
  camera.lookAt(0, -0.35, 0);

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

  // Corpo contínuo: percorre uma curva suave pelos pontos, com seção elíptica de raios
  // [espessura (no plano do desenho), largura (profundidade z)] dados pelo perfil.
  const RING = 20;
  const smoothstep = (x) => x * x * (3 - 2 * x);
  function profileAt(keys, t) {
    let i = 0;
    while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
    const [t0, ...r0] = keys[i];
    const [t1, ...r1] = keys[i + 1];
    const u = smoothstep(Math.min(1, Math.max(0, (t - t0) / (t1 - t0))));
    return r0.map((v, k) => v + (r1[k] - v) * u);
  }
  function curve(pts, per = 8) {
    const p = [pts[0], ...pts, pts[pts.length - 1]];
    const out = [];
    for (let i = 1; i < p.length - 2; i++) {
      for (let j = 0; j < per; j++) {
        const t = j / per;
        out.push(p[i].map((_, c) => 0.5 * (2 * p[i][c] + (-p[i - 1][c] + p[i + 1][c]) * t
          + (2 * p[i - 1][c] - 5 * p[i][c] + 4 * p[i + 1][c] - p[i + 2][c]) * t * t
          + (-p[i - 1][c] + 3 * p[i][c] - 3 * p[i + 1][c] + p[i + 2][c]) * t * t * t)));
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }
  function sweep(pts, keys, mat, rings = 26) {
    const dense = curve(pts);
    const cum = [0];
    for (let i = 1; i < dense.length; i++) cum.push(cum[i - 1] + Math.hypot(...dense[i].map((v, c) => v - dense[i - 1][c])));
    const total = cum[cum.length - 1];
    const pos = [];
    const idx = [];
    for (let r = 0; r <= rings; r++) {
      const t = (1 - Math.cos((Math.PI * r) / rings)) / 2; // mais anéis nas pontas
      const d = t * total;
      let k = 1;
      while (k < cum.length - 1 && cum[k] < d) k++;
      const u = (d - cum[k - 1]) / (cum[k] - cum[k - 1] || 1);
      const c = dense[k - 1].map((v, i) => v + (dense[k][i] - v) * u);
      const tan = new Vector3(...dense[Math.min(k + 1, dense.length - 1)]).sub(new Vector3(...dense[Math.max(k - 2, 0)])).normalize();
      const nx = -tan.y;
      const ny = tan.x; // perpendicular no plano do desenho; a outra direção é o eixo z
      const [ru, rv = ru] = profileAt(keys, t);
      const cap = Math.min(1, Math.sqrt(Math.max(0, 1 - (1 - Math.min(t, 1 - t) / 0.04) ** 2)) + (Math.min(t, 1 - t) > 0.04 ? 1 : 0));
      for (let j = 0; j <= RING; j++) {
        const a = (j / RING) * Math.PI * 2;
        const e = Math.cos(a) * ru * cap;
        const w = Math.sin(a) * rv * cap;
        pos.push(c[0] + nx * e, c[1] + ny * e, c[2] + w);
      }
    }
    for (let r = 0; r < rings; r++) {
      for (let j = 0; j < RING; j++) {
        const a = r * (RING + 1) + j;
        const b = a + 1;
        const c = a + RING + 1;
        idx.push(a, b, c, b, c + 1, c);
      }
    }
    const geo = new BufferGeometry();
    geo.setAttribute('position', new Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    disposables.push(geo);
    const m = new Mesh(geo, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }

  // Elipsoide com o eixo maior ao longo de dir; raios (espessura, comprimento, largura).
  function ellipsoid(c, dir, [rt, rl, rw], mat) {
    const m = new Mesh(sphereGeo, mat);
    m.scale.set(rt, rl, rw);
    m.position.set(...c);
    m.quaternion.setFromUnitVectors(up, new Vector3(...dir).normalize());
    m.castShadow = true;
    return m;
  }

  const lerp3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const sub3 = (a, b) => a.map((v, i) => v - b[i]);

  function addPerson(p, mat) {
    // tronco: do alto da pelve até o pescoço (a pelve começa um pouco abaixo do quadril)
    const axis = new Vector3(...sub3(p.neck, p.pelvis)).normalize().toArray();
    const low = p.pelvis.map((v, i) => v - axis[i] * 0.2);
    const topEnd = p.neck.map((v, i) => v + axis[i] * 0.12);
    stage.add(sweep([low, topEnd], TORSO.map(([t, a, w]) => [t, a, w]), mat));
    // pescoço e cabeça
    const dir = sub3(p.head, p.neck);
    stage.add(sweep([lerp3(p.neck, p.head, -0.1), lerp3(p.neck, p.head, 0.5)], NECK, mat, 8));
    stage.add(ellipsoid(lerp3(p.neck, p.head, 1.02), dir, [0.28, 0.31, 0.21], mat));
    // pernas: coxa → joelho → tornozelo, mais o pé
    for (const l of p.legs) {
      stage.add(sweep([l.hip, l.knee, l.ankle], LEG, mat));
      const toeDir = sub3(l.toe, l.ankle);
      stage.add(ellipsoid(lerp3(l.ankle, l.toe, 0.42).map((v, i) => (i === 1 ? v - 0.04 : v)), toeDir, [0.085, 0.34, 0.125], mat));
    }
    // braços: ombro → cotovelo → pulso → ponta da mão
    for (const a of p.arms) stage.add(sweep([a.shoulder, a.elbow, a.wrist, a.hand], ARM, mat));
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

  /* ---------- manequim com esqueleto (X Bot): posto por ossos, a partir do esqueleto 2D ---------- */
  let model = null; // { scene, bindW: Map(nome -> Quaternion), bindP: Map(nome -> Vector3) }
  let current = null;
  let modelDone;
  const ready = new Promise((resolve) => { modelDone = resolve; });
  new GLTFLoader().load(MODEL_URL, (gltf) => {
    const scene = gltf.scene;
    scene.updateMatrixWorld(true);
    const bindW = new Map();
    const bindP = new Map();
    scene.traverse((o) => {
      if (o.isBone) {
        bindW.set(key(o.name), o.getWorldQuaternion(new Quaternion()));
        bindP.set(key(o.name), o.getWorldPosition(new Vector3()));
      }
    });
    model = { scene, bindW, bindP };
    modelDone();
    if (current) setPose(current);
  }, undefined, () => modelDone()); // sem o modelo, continua com os corpos de curvas

  const joint = { a: 0x8a2f5c, b: 0x2a4a9a };
  const skinMats = {};
  for (const c of ['a', 'b']) {
    skinMats[c] = {
      body: new MeshStandardMaterial({ color: COLORS[c], roughness: 0.42, metalness: 0.08 }),
      joints: new MeshStandardMaterial({ color: joint[c], roughness: 0.6, metalness: 0.1 }),
    };
  }
  const tv = (a, b) => new Vector3(...b).sub(new Vector3(...a)).normalize();

  function skinnedPerson(p) {
    const { bindW, bindP } = model;
    const root = cloneSkinned(model.scene);
    const bones = {};
    root.traverse((o) => {
      if (o.isBone) bones[key(o.name)] = o;
      if (o.isSkinnedMesh) {
        o.material = key(o.name).includes('Joints') ? skinMats[p.c].joints : skinMats[p.c].body;
        o.castShadow = true;
        o.receiveShadow = true;
        o.frustumCulled = false;
        disposables.push({ dispose: () => o.skeleton.dispose() });
      }
    });

    // orientação do corpo: o manequim olha para +z, tem a esquerda em +x e a cabeça em +y
    const { left, up, front } = p.frame;
    const body = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(new Vector3(...left), new Vector3(...up), new Vector3(...front)));
    // qual das duas pernas/braços do desenho é a esquerda
    const leftLane = Math.abs(left[2]) > 0.3 ? (left[2] > 0 ? 1 : 0) : (left[1] > 0 ? 1 : 0);
    const lane = (list, side) => list[side === 'Left' ? leftLane : 1 - leftLane];
    const aims = {};
    for (const side of ['Left', 'Right']) {
      const l = lane(p.legs, side);
      const a = lane(p.arms, side);
      aims[`${side}UpLeg`] = [`${side}Leg`, tv(l.hip, l.knee)];
      aims[`${side}Leg`] = [`${side}Foot`, tv(l.knee, l.ankle)];
      aims[`${side}Arm`] = [`${side}ForeArm`, tv(a.shoulder, a.elbow)];
      aims[`${side}ForeArm`] = [`${side}Hand`, tv(a.elbow, a.wrist)];
    }
    const tilt = new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), (p.tilt * Math.PI) / 180);

    const place = (bone, parentW) => {
      const name = key(bone.name);
      let world = parentW.clone().multiply(bone.quaternion); // propaga o pai como está
      if (name === 'Hips') {
        world = body.clone().multiply(bindW.get(name));
      } else if (aims[name]) {
        const [child, target] = aims[name];
        const delta = world.clone().multiply(bindW.get(name).clone().invert()); // quanto o osso já girou
        const carried = bindP.get(child).clone().sub(bindP.get(name)).normalize().applyQuaternion(delta);
        world = new Quaternion().setFromUnitVectors(carried, target).multiply(world);
      } else if (name === 'Neck') {
        world = tilt.clone().multiply(world);
      }
      bone.quaternion.copy(parentW.clone().invert().multiply(world));
      for (const c of bone.children) if (c.isBone) place(c, world);
    };
    const hips = bones.Hips;
    place(hips, hips.parent.getWorldQuaternion(new Quaternion()));

    root.updateMatrixWorld(true);
    const mid = bones.LeftUpLeg.getWorldPosition(new Vector3()).add(bones.RightUpLeg.getWorldPosition(new Vector3())).multiplyScalar(0.5);
    const holder = new Group();
    holder.add(root);
    holder.scale.setScalar(M_TO_UNITS);
    holder.position.set(...p.pelvis).sub(mid.multiplyScalar(M_TO_UNITS));
    return holder;
  }

  function setPose(pos) {
    stage.clear();
    for (const g of disposables.splice(0)) g.dispose();
    const { people, props } = buildPose(pos);
    for (const s of props) stage.add(slab(s.a, s.b));
    current = pos;
    if (model) for (const p of people) stage.add(skinnedPerson(p));
    else for (const p of people) addPerson(p, mats[p.c]);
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

  return { setPose, canvas, ready };
}
