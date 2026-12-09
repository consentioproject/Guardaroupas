// Desenha a ilustração esquemática (SVG) de uma posição, via DOM (sem innerHTML).

const NS = 'http://www.w3.org/2000/svg';

function el(name, attrs) {
  const node = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}

export function drawFigure(pos) {
  const svg = el('svg', { viewBox: '0 0 200 120', role: 'img', class: 'figure' });
  svg.setAttribute('aria-label', `Ilustração esquemática: ${pos.nome}`);

  svg.append(el('polyline', { points: '4,109 196,109', class: 'floor' }));
  for (const pts of pos.cenario ?? []) svg.append(el('polyline', { points: pts, class: 'prop' }));

  for (const fig of pos.figuras) {
    const g = el('g', { class: `person person-${fig.c}` });
    for (const pts of fig.p) g.append(el('polyline', { points: pts }));
    g.append(el('circle', { cx: fig.h[0], cy: fig.h[1], r: 9 }));
    svg.append(g);
  }
  return svg;
}
