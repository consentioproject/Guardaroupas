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
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);

// Tronco ordenado do pescoço (perto da cabeça) até o quadril.
function spineOf(fig) {
  const t = points(fig.p[0]);
  return dist(t[0], fig.h) <= dist(t[t.length - 1], fig.h) ? t : t.slice().reverse();
}

// Posição (0 = pescoço, 1 = quadril) do ponto do tronco mais próximo de q.
function spineT(spine, q) {
  const lens = spine.slice(1).map((b, i) => dist(spine[i], b));
  const total = lens.reduce((s, x) => s + x, 0) || 1;
  let best = Infinity;
  let bt = 0;
  let acc = 0;
  spine.slice(1).forEach((b, i) => {
    const a = spine[i];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const u = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)));
    const d = Math.hypot(q[0] - (a[0] + u * dx), q[1] - (a[1] + u * dy));
    if (d < best) { best = d; bt = (acc + u * lens[i]) / total; }
    acc += lens[i];
  });
  return bt;
}

export function buildPose(pos) {
  const people = pos.figuras.map((fig) => {
    const base = PERSON_Z[fig.c];
    const spine = spineOf(fig);

    // segmentos 2D de braços e pernas (polilinhas 1..n)
    const segs = [];
    fig.p.forEach((pl, i) => {
      if (i === 0) return;
      const v = points(pl);
      v.slice(1).forEach((b, k) => segs.push({ a: v[k], b, i }));
    });
    // liga cada segmento ao anterior (o que termina onde ele começa) e herda tipo/lado
    segs.forEach((s) => { s.parent = segs.find((o) => o !== s && dist(o.b, s.a) < 2 && o.b !== s.b) ?? null; });
    const resolve = (s, guard = 0) => {
      if (s.kind) return s;
      if (s.parent && guard < 6) {
        const p = resolve(s.parent, guard + 1);
        Object.assign(s, { kind: p.kind, depth: p.depth + 1, z: p.z });
      } else {
        Object.assign(s, { kind: spineT(spine, s.a) < 0.5 ? 'arm' : 'leg', depth: 0, z: base + (s.i % 2 ? LIMB_Z : -LIMB_Z) });
      }
      return s;
    };

    const limbs = spine.slice(1).map((b, k) => ({
      a: world(spine[k], base), b: world(b, base), torso: true, kind: 'torso', depth: 0, leaf: false,
    }));
    for (const s of segs) {
      resolve(s);
      limbs.push({
        a: world(s.a, s.z), b: world(s.b, s.z), torso: false, kind: s.kind, depth: s.depth,
        leaf: !segs.some((o) => o.parent === s),
      });
    }
    return { c: fig.c, head: world(fig.h, base), spine: spine.map((q) => world(q, base)), limbs };
  });
  const props = (pos.cenario ?? []).flatMap((pl) => {
    const v = points(pl);
    return v.slice(1).map((b, i) => ({ a: world(v[i], 0), b: world(b, 0) }));
  });
  return { people, props };
}
