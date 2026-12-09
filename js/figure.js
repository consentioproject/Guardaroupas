// Desenha a ilustração esquemática (SVG) de uma posição, via DOM (sem innerHTML).
// Visual "3D neutro": bonecos de manequim feitos de tubos com sombreamento, cabeças
// esféricas e sombra no chão. Pessoa "a" = rosa, pessoa "b" = azul.

import { faces, skeleton } from './rig.js';

const NS = 'http://www.w3.org/2000/svg';

const TONES = {
  a: { dark: '#b8447a', base: '#ff7eb6', light: '#ffd0e4' },
  b: { dark: '#2a58c0', base: '#5b92ff', light: '#b4d0ff' },
};

function el(name, attrs = {}, ...kids) {
  const node = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  node.append(...kids);
  return node;
}

function defs() {
  const grads = Object.entries(TONES).map(([id, t]) =>
    el('radialGradient', { id: `head-${id}`, cx: '35%', cy: '30%', r: '75%' },
      el('stop', { offset: '0%', 'stop-color': t.light }),
      el('stop', { offset: '45%', 'stop-color': t.base }),
      el('stop', { offset: '100%', 'stop-color': t.dark })));
  const stage = el('linearGradient', { id: 'stage', x1: '0', y1: '0', x2: '0', y2: '1' },
    el('stop', { offset: '0%', 'stop-color': '#241d19' }),
    el('stop', { offset: '100%', 'stop-color': '#15110f' }));
  const blur = el('filter', { id: 'soft', x: '-30%', y: '-300%', width: '160%', height: '700%' },
    el('feGaussianBlur', { stdDeviation: '2.2' }));
  return el('defs', {}, ...grads, stage, blur);
}

const pts = (s) => s.split(' ').map((p) => p.split(',').map(Number));
const str = (v) => v.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ');

// Esqueleto 2D -> polilinhas (tronco primeiro) e centro da cabeça, para o desenho em traços.
function strokes(fig, face) {
  const sk = skeleton(fig, face);
  return {
    c: fig.c,
    h: sk.head,
    p: [
      str([sk.pelvis, sk.neck]),
      ...sk.legs.map((l) => str([l.hip, l.knee, l.ankle, l.toe])),
      ...sk.arms.map((a) => str([a.shoulder, a.elbow, a.wrist, a.hand])),
    ],
  };
}

function person(fig) {
  const tone = TONES[fig.c];
  const segments = fig.p.flatMap((pl) => {
    const v = pts(pl);
    return v.slice(1).map((b, i) => [v[i], b]);
  });
  const xs = fig.p.flatMap((pl) => pts(pl).map((q) => q[0]));
  const left = Math.min(...xs);
  const right = Math.max(...xs);

  const line = (a, b, attrs) =>
    el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], 'stroke-linecap': 'round', fill: 'none', ...attrs });
  const layer = (attrs, shift = [0, 0]) =>
    el('g', {}, ...segments.map(([a, b]) =>
      line([a[0] + shift[0], a[1] + shift[1]], [b[0] + shift[0], b[1] + shift[1]], attrs)));

  const [hx, hy] = fig.h;
  return el('g', { class: `person person-${fig.c}` },
    el('ellipse', { cx: (left + right) / 2, cy: 109, rx: Math.max((right - left) / 2, 8), ry: 3.5, fill: '#000', opacity: '.45', filter: 'url(#soft)' }),
    layer({ stroke: tone.dark, 'stroke-width': 13 }),
    layer({ stroke: tone.base, 'stroke-width': 10.5 }),
    layer({ stroke: tone.light, 'stroke-width': 3.2, opacity: '.6' }, [-1.2, -1.8]),
    el('circle', { cx: hx, cy: hy, r: 10.8, fill: tone.dark }),
    el('circle', { cx: hx, cy: hy, r: 10, fill: `url(#head-${fig.c})` }),
  );
}

export function drawFigure(pos) {
  const svg = el('svg', { viewBox: '0 0 200 120', role: 'img', class: 'figure' });
  svg.setAttribute('aria-label', `Ilustração esquemática: ${pos.nome}`);

  svg.append(
    defs(),
    el('rect', { width: 200, height: 120, fill: 'url(#stage)' }),
    el('polyline', { points: '4,109 196,109', class: 'floor' }),
  );
  for (const p of pos.cenario ?? []) svg.append(el('polyline', { points: p, class: 'prop' }));
  const face = faces(pos.figuras);
  pos.figuras.forEach((fig, i) => svg.append(person(strokes(fig, face[i]))));
  return svg;
}
