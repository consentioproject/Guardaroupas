// Converte os dados 2D de cada posição em geometria 3D (sem depender do Three.js,
// para poder ser testada em Node). Mundo: 20 unidades 2D = 1 unidade 3D, centro do
// quadro 200 x 120 na origem, y para cima, chão em FLOOR_Y.

const SCALE = 20;
export const FLOOR_Y = -(109 - 60) / SCALE;

// Cada pessoa fica num plano de profundidade próprio; braços e pernas alternam
// um pouco para frente/atrás do tronco, para a figura não ficar achatada.
const PERSON_Z = { a: -0.5, b: 0.5 };
const LIMB_Z = 0.4;

const world = ([x, y], z) => [(x - 100) / SCALE, -(y - 60) / SCALE, z];
const points = (s) => s.split(' ').map((p) => p.split(',').map(Number));

function segments(polyline, z) {
  const v = points(polyline);
  return v.slice(1).map((b, i) => ({ a: world(v[i], z), b: world(b, z) }));
}

export function buildPose(pos) {
  const people = pos.figuras.map((fig) => {
    const base = PERSON_Z[fig.c];
    const limbs = [];
    fig.p.forEach((pl, i) => {
      // a 1ª polilinha de cada pessoa é o tronco; as demais alternam de lado
      const z = i === 0 ? base : base + (i % 2 ? LIMB_Z : -LIMB_Z);
      for (const s of segments(pl, z)) limbs.push({ ...s, torso: i === 0 });
    });
    return { c: fig.c, head: world(fig.h, base), limbs };
  });
  const props = (pos.cenario ?? []).flatMap((pl) => segments(pl, 0));
  return { people, props };
}
