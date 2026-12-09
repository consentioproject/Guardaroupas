// Converte o esqueleto 2D de cada posição (rig.js) em articulações 3D, sem depender do
// Three.js (para poder ser testado em Node). Mundo: 20 px = 1 unidade, centro do quadro
// 200 x 120 na origem, y para cima, chão em FLOOR_Y.

import { bodyFrame, faces, skeleton } from './rig.js';

const SCALE = 20;
export const FLOOR_Y = -(109 - 60) / SCALE;

// Abertura lateral (z) padrão das pernas e dos braços; cada pessoa pode ter a sua (ls, as).
export const HIP_HALF = 0.21;
export const SHOULDER_HALF = 0.39;

const world = ([x, y], z) => [(x - 100) / SCALE, -(y - 60) / SCALE, z];
const points = (s) => s.split(' ').map((p) => p.split(',').map(Number));

export function buildPose(pos) {
  const face = faces(pos.figuras);
  const people = pos.figuras.map((fig, i) => {
    const sk = skeleton(fig, face[i]);
    const z = (pos.z ?? [0, 0])[i];
    const side = (k, half) => z + (k ? half : -half);
    return {
      c: fig.c,
      frame: bodyFrame(fig, face[i]),
      tilt: fig.k ?? 0,
      pelvis: world(sk.pelvis, z),
      neck: world(sk.neck, z),
      head: world(sk.head, z),
      legs: sk.legs.map((l, k) => {
        const zz = side(k, fig.ls ?? HIP_HALF);
        return { hip: world(l.hip, zz), knee: world(l.knee, zz), ankle: world(l.ankle, zz), toe: world(l.toe, zz) };
      }),
      arms: sk.arms.map((a, k) => {
        const zz = side(k, fig.as ?? SHOULDER_HALF);
        return { shoulder: world(a.shoulder, zz), elbow: world(a.elbow, zz), wrist: world(a.wrist, zz), hand: world(a.hand, zz) };
      }),
    };
  });
  const props = (pos.cenario ?? []).flatMap((pl) => {
    const v = points(pl);
    return v.slice(1).map((b, i) => ({ a: world(v[i], 0), b: world(b, 0) }));
  });
  return { people, props };
}
