// Esqueleto humano em 2D (vista lateral) usado por todas as posições.
// Cada pessoa é descrita por poucos números; os comprimentos dos ossos são sempre os
// mesmos (proporções humanas), então nenhuma pose "deforma" o corpo.
//
// Quadro 200 x 120 px (y para baixo, chão em y = 109). Ângulos em graus, no sentido
// anti-horário a partir de +x: 0 = direita, 90 = para cima, -90 = para baixo, 180 = esquerda.
//
//   { c: 'a' | 'b',      cor da pessoa
//     p: [x, y],         articulação do quadril (centro da pelve)
//     t: ângulo,         direção do quadril até o pescoço
//     k: ângulo,         inclinação da cabeça em relação ao tronco (opcional, 0)
//     l: [[coxa, canela], [coxa, canela]],   as duas pernas
//     a: [[braço, antebraço], [braço, antebraço]],   os dois braços
//     f: 1 | -1,        para que lado a pessoa olha (opcional: padrão = para o parceiro)
//     fl: true,          de bruços (a frente do corpo para baixo)  (opcional)
//     fz: 1 | -1,        deitado de lado, com a frente voltada para +z / -z (opcional)
//     ls, as }           abertura lateral das pernas / dos braços no desenho de reserva
//
// Cada posição ainda pode ter "z: [za, zb]" (profundidade das duas pessoas; padrão 0 e 0).

export const PX_PER_UNIT = 20;

// Comprimentos em px (1 unidade 3D = 20 px). Uma pessoa em pé tem ~92 px (4,6 unidades).
export const LEN = {
  torso: 27, // quadril → base do pescoço
  shoulder: 3.1, // base do pescoço → articulação do ombro (para baixo, ao longo do tronco)
  head: 9.2, // base do pescoço → centro da cabeça
  thigh: 22.6,
  shin: 22.7,
  foot: 11.7,
  upper: 14.2,
  fore: 14.4,
  hand: 9.7,
};

const rad = (d) => (d * Math.PI) / 180;
export const dir = (deg) => [Math.cos(rad(deg)), -Math.sin(rad(deg))];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const add = (p, d, n) => [p[0] + d[0] * n, p[1] + d[1] * n];

// Vira o pé para o lado em que a pessoa olha.
function toe(ankle, shinDeg, face) {
  const d = dir(shinDeg);
  const perp = [-d[1], d[0]];
  const s = perp[0] * face >= 0 ? 1 : -1;
  return add(ankle, [perp[0] * s, perp[1] * s], LEN.foot);
}

export function skeleton(f, face) {
  const up = dir(f.t);
  const neck = add(f.p, up, LEN.torso);
  const shoulder = add(neck, up, -LEN.shoulder);
  const head = add(neck, dir(f.t + (f.k ?? 0)), LEN.head);
  const legs = f.l.map(([th, sh]) => {
    const knee = add(f.p, dir(th), LEN.thigh);
    const ankle = add(knee, dir(sh), LEN.shin);
    return { hip: f.p, knee, ankle, toe: toe(ankle, sh, face) };
  });
  const arms = f.a.map(([u, fo]) => {
    const elbow = add(shoulder, dir(u), LEN.upper);
    const wrist = add(elbow, dir(fo), LEN.fore);
    return { shoulder, elbow, wrist, hand: add(wrist, dir(fo), LEN.hand) };
  });
  return { pelvis: f.p, neck, shoulder, head, legs, arms };
}

// Para que lado cada pessoa olha: o escolhido na pose ou, se não houver, para a outra pessoa.
export function faces(figuras) {
  return figuras.map((f, i) => {
    if (f.f) return f.f;
    const o = figuras[1 - i];
    return o && o.p[0] < f.p[0] ? -1 : 1;
  });
}

// Pontos de todas as articulações (2D), para testes e para o desenho de reserva.
export function joints2d(sk) {
  return [
    sk.pelvis, sk.neck, sk.head,
    ...sk.legs.flatMap((l) => [l.knee, l.ankle, l.toe]),
    ...sk.arms.flatMap((a) => [a.elbow, a.wrist, a.hand]),
  ];
}

// Orientação do corpo no espaço 3D (x direita, y cima, z para o observador):
// up = do quadril ao pescoço, front = para onde o peito aponta, left = o lado esquerdo da pessoa.
export function bodyFrame(f, face) {
  const th = rad(f.t);
  const up = [Math.cos(th), Math.sin(th), 0];
  let front;
  if (f.fz) {
    front = [0, 0, f.fz];
  } else {
    const a = [-Math.sin(th), Math.cos(th), 0];
    let sign = Math.abs(a[0]) > 0.25 ? Math.sign(a[0]) * face : Math.sign(a[1]) || 1; // de pé: para onde olha; deitado: barriga para cima
    if (f.fl) sign = -sign;
    front = a.map((v) => v * sign);
  }
  return { up, front, left: cross(up, front) };
}
