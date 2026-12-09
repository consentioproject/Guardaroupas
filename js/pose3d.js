// Converte o esqueleto 2D de cada posição (rig.js) em articulações 3D e ajusta o encaixe
// entre as duas pessoas (fit.js). Sem Three.js, para poder ser testado em Node.
// Mundo: 20 px = 1 unidade, centro do quadro 200 x 120 na origem, y para cima, chão em FLOOR_Y.

import { fit, IDX, N_PTS } from './fit.js';
import { bodyFrame, faces, skeleton } from './rig.js';

const SCALE = 20;
export const FLOOR_Y = -(109 - 60) / SCALE;

// Abertura lateral dos quadris e dos ombros (medida do manequim: 0,082 m e 0,152 m).
export const HIP_HALF = 0.21;
export const SHOULDER_HALF = 0.39;

const points = (s) => s.split(' ').map((p) => p.split(',').map(Number));
const norm = (v) => {
  const l = Math.hypot(...v) || 1;
  return v.map((c) => c / l);
};
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// Pontos da pessoa, no desenho (plano x-y) e deslocados para os lados (eixo "esquerda" do corpo).
function personPoints(fig, face, z) {
  const sk = skeleton(fig, face);
  const fr = bodyFrame(fig, face);
  const world = ([x, y], side = 0, half = 0) => [
    (x - 100) / SCALE + fr.left[0] * side * half,
    -(y - 60) / SCALE + fr.left[1] * side * half,
    z + fr.left[2] * side * half,
  ];
  const pts = new Array(N_PTS);
  pts[IDX.pelvis] = world(sk.pelvis);
  pts[IDX.neck] = world(sk.neck);
  pts[IDX.head] = world(sk.head);
  for (let k = 0; k < 2; k++) {
    const sd = k ? 1 : -1; // índice 1 = lado esquerdo da pessoa
    const l = sk.legs[k];
    const a = sk.arms[k];
    pts[IDX.hip[k]] = world(l.hip, sd, HIP_HALF);
    pts[IDX.knee[k]] = world(l.knee, sd, HIP_HALF);
    pts[IDX.ankle[k]] = world(l.ankle, sd, HIP_HALF);
    pts[IDX.toe[k]] = world(l.toe, sd, HIP_HALF);
    pts[IDX.shoulder[k]] = world(a.shoulder, sd, SHOULDER_HALF);
    pts[IDX.elbow[k]] = world(a.elbow, sd, SHOULDER_HALF);
    pts[IDX.wrist[k]] = world(a.wrist, sd, SHOULDER_HALF);
    pts[IDX.hand[k]] = world(a.hand, sd, SHOULDER_HALF);
  }
  return pts;
}

// Orientação do corpo depois do ajuste: cima = quadril → pescoço, esquerda = ombro 0 → ombro 1.
function frameOf(pts) {
  const up = norm(pts[IDX.neck].map((v, i) => v - pts[IDX.pelvis][i]));
  const raw = pts[IDX.shoulder[1]].map((v, i) => v - pts[IDX.shoulder[0]][i]);
  const d = raw[0] * up[0] + raw[1] * up[1] + raw[2] * up[2];
  const left = norm(raw.map((v, i) => v - d * up[i]));
  return { up, left, front: cross(left, up) };
}

export function buildPose(pos) {
  const face = faces(pos.figuras);
  const raw = pos.figuras.map((fig, i) => ({ c: fig.c, pts: personPoints(fig, face[i], (pos.z ?? [0, 0])[i]) }));
  const props = (pos.cenario ?? []).flatMap((pl) => {
    const v = points(pl);
    return v.slice(1).map((b, i) => ({
      a: [(v[i][0] - 100) / SCALE, -(v[i][1] - 60) / SCALE, 0],
      b: [(b[0] - 100) / SCALE, -(b[1] - 60) / SCALE, 0],
    }));
  });
  fit(raw, props, FLOOR_Y);
  const people = raw.map(({ c, pts }) => ({
    c,
    frame: frameOf(pts),
    pelvis: pts[IDX.pelvis],
    neck: pts[IDX.neck],
    head: pts[IDX.head],
    legs: [0, 1].map((k) => ({ hip: pts[IDX.hip[k]], knee: pts[IDX.knee[k]], ankle: pts[IDX.ankle[k]], toe: pts[IDX.toe[k]] })),
    arms: [0, 1].map((k) => ({ shoulder: pts[IDX.shoulder[k]], elbow: pts[IDX.elbow[k]], wrist: pts[IDX.wrist[k]], hand: pts[IDX.hand[k]] })),
    pts,
  }));
  return { people, props };
}
