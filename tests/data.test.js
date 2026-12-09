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

test('cada posição desenha exatamente duas pessoas (a e b), dentro do quadro', () => {
  for (const p of POSITIONS) {
    assert.deepEqual(p.figuras.map((f) => f.c).sort(), ['a', 'b'], p.id);
    const polylines = [...(p.cenario ?? []), ...p.figuras.flatMap((f) => f.p)];
    for (const f of p.figuras) assert.ok(inFrame(f.h), `${p.id}: cabeça fora do quadro`);
    for (const pl of polylines) {
      assert.match(pl, POINTS, `${p.id}: polilinha inválida "${pl}"`);
      for (const pt of pl.split(' ')) assert.ok(inFrame(pt.split(',').map(Number)), `${p.id}: ponto fora "${pt}"`);
    }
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

test('pose 3D: toda posição vira geometria finita, dentro da cena, sem segmentos vazios', async () => {
  const { buildPose, FLOOR_Y } = await import('../js/pose3d.js');
  for (const p of POSITIONS) {
    const { people, props } = buildPose(p);
    assert.equal(people.length, 2, p.id);
    const all = [...people.flatMap((x) => [...x.limbs, ...x.limbs.map((l) => ({ a: l.b, b: l.a }))]), ...props];
    for (const { a, b } of all) {
      for (const v of [...a, ...b]) assert.ok(Number.isFinite(v), `${p.id}: coordenada inválida`);
      assert.ok(Math.hypot(...a.map((c, i) => c - b[i])) > 0.01, `${p.id}: segmento de comprimento zero`);
      for (const [x, y, z] of [a, b]) {
        assert.ok(Math.abs(x) <= 5.1 && y >= FLOOR_Y - 0.6 && y <= 3.1 && Math.abs(z) <= 1.2, `${p.id}: ponto fora da cena (${x},${y},${z})`);
      }
    }
    for (const x of people) assert.ok(x.limbs.some((l) => l.torso), `${p.id}: pessoa ${x.c} sem tronco`);
  }
});
