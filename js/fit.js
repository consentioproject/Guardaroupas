// Ajuste de encaixe: dá volume ao corpo de cada pessoa (cápsulas) e empurra para fora o que
// se atravessa (entre as duas pessoas, no chão e nos apoios), mantendo o tamanho dos ossos.
// É um relaxamento simples de posições ("position based dynamics"): sem Three.js, roda em Node.
//
// Cada pessoa tem 19 pontos, nesta ordem:
//   0 quadril, 1 pescoço, 2 cabeça, 3-4 quadris (ossos das coxas), 5-6 ombros,
//   7-9 perna 0 (joelho, tornozelo, ponta do pé), 10-12 perna 1,
//   13-15 braço 0 (cotovelo, pulso, ponta da mão), 16-18 braço 1.

export const N_PTS = 19;
export const IDX = {
  pelvis: 0, neck: 1, head: 2, hip: [3, 4], shoulder: [5, 6],
  knee: [7, 10], ankle: [8, 11], toe: [9, 12],
  elbow: [13, 16], wrist: [14, 17], hand: [15, 18],
};

// Corpo rígido (tronco + cabeça + quadris + ombros) e ossos dos membros.
const RIGID = [0, 1, 2, 3, 4, 5, 6];
const BONES = [];
for (let k = 0; k < 2; k++) {
  BONES.push([IDX.hip[k], IDX.knee[k]], [IDX.knee[k], IDX.ankle[k]], [IDX.ankle[k], IDX.toe[k]]);
  BONES.push([IDX.shoulder[k], IDX.elbow[k]], [IDX.elbow[k], IDX.wrist[k]], [IDX.wrist[k], IDX.hand[k]]);
}

// Cápsulas [ponto a, ponto b, raio] (unidades do mundo; ~38 cm por unidade).
export const CAPSULES = [[0, 1, 0.35], [3, 4, 0.3], [5, 6, 0.22], [2, 2, 0.32]];
for (let k = 0; k < 2; k++) {
  CAPSULES.push(
    [IDX.hip[k], IDX.knee[k], 0.25], [IDX.knee[k], IDX.ankle[k], 0.17], [IDX.ankle[k], IDX.toe[k], 0.12],
    [IDX.shoulder[k], IDX.elbow[k], 0.14], [IDX.elbow[k], IDX.wrist[k], 0.12], [IDX.wrist[k], IDX.hand[k], 0.09],
  );
}

// Distância mínima de cada ponto ao chão (meia espessura do corpo ali).
const FLOOR_R = new Array(N_PTS).fill(0.1);
Object.assign(FLOOR_R, { 0: 0.35, 1: 0.3, 2: 0.32, 3: 0.25, 4: 0.25, 5: 0.2, 6: 0.2 });
for (let k = 0; k < 2; k++) {
  FLOOR_R[IDX.knee[k]] = 0.2; FLOOR_R[IDX.ankle[k]] = 0.2; FLOOR_R[IDX.toe[k]] = 0.1;
  FLOOR_R[IDX.elbow[k]] = 0.14; FLOOR_R[IDX.wrist[k]] = 0.11; FLOOR_R[IDX.hand[k]] = 0.08;
}

// Limites das articulações: joelho e cotovelo são dobradiças que só dobram para um lado
// (joelho para trás, cotovelo para a frente do corpo). Tolerância pequena de hiperextensão.
const HINGES = [];
for (let k = 0; k < 2; k++) {
  HINGES.push({ a: IDX.hip[k], b: IDX.knee[k], c: IDX.ankle[k], sign: 1 }); // joelho
  HINGES.push({ a: IDX.shoulder[k], b: IDX.elbow[k], c: IDX.wrist[k], sign: -1 }); // cotovelo
}
const HYPER = 0.04;

const MARGIN = 0.02;
const PULL = 0.025; // quanto cada ponto volta para a pose desenhada a cada passo
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const clamp01 = (x) => Math.min(1, Math.max(0, x));

// Pontos mais próximos entre os segmentos p1-q1 e p2-q2.
function closest(p1, q1, p2, q2) {
  const d1 = sub(q1, p1);
  const d2 = sub(q2, p2);
  const r = sub(p1, p2);
  const a = dot(d1, d1);
  const e = dot(d2, d2);
  const f = dot(d2, r);
  let s;
  let t;
  if (a < 1e-9 && e < 1e-9) { s = 0; t = 0; }
  else if (a < 1e-9) { s = 0; t = clamp01(f / e); }
  else {
    const c = dot(d1, r);
    if (e < 1e-9) { t = 0; s = clamp01(-c / a); }
    else {
      const b = dot(d1, d2);
      const den = a * e - b * b;
      s = den > 1e-9 ? clamp01((b * f - c * e) / den) : 0;
      t = (b * s + f) / e;
      if (t < 0) { t = 0; s = clamp01(-c / a); }
      else if (t > 1) { t = 1; s = clamp01((b - c) / a); }
    }
  }
  const c1 = [p1[0] + d1[0] * s, p1[1] + d1[1] * s, p1[2] + d1[2] * s];
  const c2 = [p2[0] + d2[0] * t, p2[1] + d2[1] * t, p2[2] + d2[2] * t];
  return { s, t, c1, c2 };
}

function push(p, n, amount) {
  p[0] += n[0] * amount; p[1] += n[1] * amount; p[2] += n[2] * amount;
}

function collide(A, [ia, ib, ra], B, [ja, jb, rb]) {
  const { s, t, c1, c2 } = closest(A[ia], A[ib], B[ja], B[jb]);
  const diff = sub(c1, c2);
  const d = len(diff);
  const min = ra + rb + MARGIN;
  if (d >= min) return;
  const n = d > 1e-6 ? diff.map((v) => v / d) : [0, 1, 0];
  const w = [1 - s, s, 1 - t, t];
  const lam = (min - d) / (w[0] ** 2 + w[1] ** 2 + w[2] ** 2 + w[3] ** 2);
  push(A[ia], n, lam * w[0]);
  if (ib !== ia) push(A[ib], n, lam * w[1]);
  push(B[ja], n, -lam * w[2]);
  if (jb !== ja) push(B[jb], n, -lam * w[3]);
}

// Ponto contra um apoio (placa fina no plano x-y, larga em z): empurra para fora.
function pushOutOfSlab(p, r, slab, half) {
  const [ax, ay] = slab.a;
  const [bx, by] = slab.b;
  const dx = bx - ax;
  const dy = by - ay;
  const u = clamp01(((p[0] - ax) * dx + (p[1] - ay) * dy) / (dx * dx + dy * dy || 1));
  const cx = ax + dx * u;
  const cy = ay + dy * u;
  const vx = p[0] - cx;
  const vy = p[1] - cy;
  const d = Math.hypot(vx, vy);
  const min = half + r;
  if (d >= min) return;
  const nx = d > 1e-6 ? vx / d : 0;
  const ny = d > 1e-6 ? vy / d : 1;
  p[0] += nx * (min - d);
  p[1] += ny * (min - d);
}

const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => { const l = len(v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };

// Frente do corpo a partir do tronco já ajustado.
function frontOf(pts) {
  const up = unit(sub(pts[IDX.neck], pts[IDX.pelvis]));
  const left = unit(sub(pts[IDX.shoulder[1]], pts[IDX.shoulder[0]]));
  return unit(cross3(left, up));
}

// Impede que joelho e cotovelo dobrem ao contrário (hiperextensão).
function limitHinges(pts) {
  const front = frontOf(pts);
  for (const { a, b, c, sign } of HINGES) {
    const t = unit(sub(pts[b], pts[a]));
    const L2 = len(sub(pts[c], pts[b]));
    const straight = [pts[b][0] + t[0] * L2, pts[b][1] + t[1] * L2, pts[b][2] + t[2] * L2];
    const d = sub(pts[c], straight);
    const over = sign * dot(d, front) - 0; // >0: dobrando no sentido proibido
    if (over > HYPER) {
      const amt = over - HYPER;
      push(pts[c], front, -sign * amt * 0.6);
      push(pts[b], front, sign * amt * 0.4);
    }
  }
}

// people: [{ pts: [[x,y,z] x 19] }]; props: [{a:[x,y,z], b:[x,y,z]}]; floorY: altura do chão.
// Devolve os mesmos objetos com pts ajustados (modifica no lugar).
export function fit(people, props, floorY, iterations = 70) {
  const target = people.map((p) => p.pts.map((q) => q.slice()));
  const rest = people.map((p) => {
    const pairs = [];
    for (let i = 0; i < RIGID.length; i++) for (let j = i + 1; j < RIGID.length; j++) pairs.push([RIGID[i], RIGID[j]]);
    return [...pairs, ...BONES].map(([a, b]) => [a, b, len(sub(p.pts[a], p.pts[b]))]);
  });
  const SLAB_HALF = 0.15;

  const relaxLengths = (rounds) => {
    for (let r = 0; r < rounds; r++) {
      people.forEach((p, i) => {
        for (const [a, b, L] of rest[i]) {
          const d = sub(p.pts[b], p.pts[a]);
          const l = len(d) || 1e-9;
          const k = (l - L) / l / 2;
          push(p.pts[a], d, k);
          push(p.pts[b], d, -k);
        }
      });
    }
  };

  for (let it = 0; it < iterations; it++) {
    for (let i = 0; i < people.length; i++) {
      for (let j = i + 1; j < people.length; j++) {
        for (const ca of CAPSULES) for (const cb of CAPSULES) collide(people[i].pts, ca, people[j].pts, cb);
      }
    }
    for (const p of people) {
      p.pts.forEach((q, k) => {
        if (q[1] < floorY + FLOOR_R[k]) q[1] = floorY + FLOOR_R[k];
        for (const s of props) pushOutOfSlab(q, FLOOR_R[k] * 0.7, s, SLAB_HALF);
      });
    }
    people.forEach((p, i) => p.pts.forEach((q, k) => {
      q[0] += (target[i][k][0] - q[0]) * PULL;
      q[1] += (target[i][k][1] - q[1]) * PULL;
      q[2] += (target[i][k][2] - q[2]) * PULL;
    }));
    people.forEach((p) => limitHinges(p.pts));
    relaxLengths(3);
  }
  relaxLengths(20);
  return people;
}
