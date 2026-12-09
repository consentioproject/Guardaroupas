import assert from 'node:assert/strict';
import { test } from 'node:test';
import { makeBag } from '../js/bag.js';
import { POSITIONS } from '../js/positions.js';

const POINTS = /^-?\d+(\.\d+)?,-?\d+(\.\d+)?( -?\d+(\.\d+)?,-?\d+(\.\d+)?)+$/;
const inFrame = ([x, y]) => x >= 0 && x <= 200 && y >= 0 && y <= 120;

test('cada posição tem todos os campos e ids únicos', () => {
  assert.ok(POSITIONS.length >= 2);
  assert.equal(new Set(POSITIONS.map((p) => p.id)).size, POSITIONS.length);
  for (const p of POSITIONS) {
    for (const k of ['id', 'nome', 'descricao', 'dica']) {
      assert.equal(typeof p[k], 'string', `${p.id}.${k}`);
      assert.ok(p[k].trim().length > 0, `${p.id}.${k} vazio`);
    }
  }
});

test('cada posição desenha exatamente duas pessoas (a e b), com o corpo dentro do quadro', async () => {
  const { skeleton, faces, joints2d } = await import('../js/rig.js');
  for (const p of POSITIONS) {
    assert.deepEqual(p.figuras.map((f) => f.c).sort(), ['a', 'b'], p.id);
    for (const pl of p.cenario ?? []) {
      assert.match(pl, POINTS, `${p.id}: polilinha inválida "${pl}"`);
      for (const pt of pl.split(' ')) assert.ok(inFrame(pt.split(',').map(Number)), `${p.id}: ponto fora "${pt}"`);
    }
    const face = faces(p.figuras);
    p.figuras.forEach((f, i) => {
      assert.equal(f.l.length, 2, `${p.id}: ${f.c} precisa de 2 pernas`);
      assert.equal(f.a.length, 2, `${p.id}: ${f.c} precisa de 2 braços`);
      for (const v of [...f.p, f.t, f.k ?? 0, ...f.l.flat(), ...f.a.flat()]) assert.ok(Number.isFinite(v), `${p.id}: número inválido`);
      for (const q of joints2d(skeleton(f, face[i]))) assert.ok(inFrame(q), `${p.id}: ${f.c} tem articulação fora do quadro (${q})`);
    });
  }
});

test('sorteio: nenhuma repetição até acabar a rodada', () => {
  const bag = makeBag(POSITIONS);
  const round = POSITIONS.map(() => bag.next().id);
  assert.equal(new Set(round).size, POSITIONS.length);
  assert.equal(bag.remaining, 0);
});

test('sorteio: nunca repete a mesma seguida, nem na virada de rodada', () => {
  for (let seed = 1; seed <= 200; seed++) {
    let s = seed;
    const rng = () => ((s = (s * 16807) % 2147483647) / 2147483647); // gerador determinístico
    const bag = makeBag(['x', 'y', 'z'], rng);
    let prev;
    for (let i = 0; i < 30; i++) {
      const cur = bag.next();
      assert.notEqual(cur, prev, `seed ${seed}, sorteio ${i}`);
      prev = cur;
    }
  }
});

test('sorteio: com um único item, devolve sempre ele', () => {
  const bag = makeBag(['só']);
  assert.equal(bag.next(), 'só');
  assert.equal(bag.next(), 'só');
});

test('pose 3D: toda posição vira articulações finitas, dentro da cena, com ossos do tamanho certo', async () => {
  const { buildPose, FLOOR_Y } = await import('../js/pose3d.js');
  const { LEN } = await import('../js/rig.js');
  const bone = (a, b) => Math.hypot(...a.map((c, i) => c - b[i])) * 20; // em px
  for (const p of POSITIONS) {
    const { people, props } = buildPose(p);
    assert.equal(people.length, 2, p.id);
    for (const x of people) {
      assert.ok(Math.abs(bone(x.pelvis, x.neck) - LEN.torso) < 0.4, `${p.id}: tronco com tamanho errado`);
      for (const l of x.legs) {
        assert.ok(Math.abs(bone(l.hip, l.knee) - LEN.thigh) < 0.4 && Math.abs(bone(l.knee, l.ankle) - LEN.shin) < 0.4, `${p.id}: perna deformada`);
      }
      for (const a of x.arms) {
        assert.ok(Math.abs(bone(a.shoulder, a.elbow) - LEN.upper) < 0.4 && Math.abs(bone(a.elbow, a.wrist) - LEN.fore) < 0.4, `${p.id}: braço deformado`);
      }
      const pts = [x.pelvis, x.neck, x.head, ...x.legs.flatMap((l) => [l.knee, l.ankle, l.toe]), ...x.arms.flatMap((a) => [a.elbow, a.wrist, a.hand])];
      for (const [px, py, pz] of pts) {
        assert.ok([px, py, pz].every(Number.isFinite), `${p.id}: coordenada inválida`);
        assert.ok(Math.abs(px) <= 5.1 && py >= FLOOR_Y - 0.5 && py <= 3.1 && Math.abs(pz) <= 2.5, `${p.id}: ponto fora da cena (${px},${py},${pz})`);
      }
    }
    for (const { a, b } of props) assert.ok(Math.hypot(...a.map((c, i) => c - b[i])) > 0.01, `${p.id}: apoio de comprimento zero`);
  }
});

test('encaixe: os corpos das duas pessoas não se atravessam', async () => {
  const { buildPose } = await import('../js/pose3d.js');
  const { CAPSULES } = await import('../js/fit.js');
  const dist = (p1, q1, p2, q2) => {
    // distância mínima entre dois segmentos, por amostragem fina
    let best = Infinity;
    for (let i = 0; i <= 12; i++) for (let j = 0; j <= 12; j++) {
      const a = p1.map((v, k) => v + (q1[k] - v) * (i / 12));
      const b = p2.map((v, k) => v + (q2[k] - v) * (j / 12));
      best = Math.min(best, Math.hypot(...a.map((v, k) => v - b[k])));
    }
    return best;
  };
  for (const p of POSITIONS) {
    const { people } = buildPose(p);
    let worst = 0;
    for (const [ia, ib, ra] of CAPSULES) for (const [ja, jb, rb] of CAPSULES) {
      const d = dist(people[0].pts[ia], people[0].pts[ib], people[1].pts[ja], people[1].pts[jb]);
      worst = Math.max(worst, ra + rb - d);
    }
    assert.ok(worst < 0.12, `${p.id}: corpos se atravessam em ${worst.toFixed(2)} unidades`);
  }
});
