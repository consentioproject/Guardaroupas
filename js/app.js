import { makeBag } from './bag.js';
import { drawFigure } from './figure.js';
import { POSITIONS } from './positions.js';

const bag = makeBag(POSITIONS);
const card = document.getElementById('card');
const button = document.getElementById('draw');
const left = document.getElementById('left');

// O 3D é carregado só no primeiro sorteio. viewer: undefined = ainda não tentou,
// null = indisponível (sem WebGL ou falha ao carregar), objeto = funcionando.
const stage = Object.assign(document.createElement('div'), { className: 'stage' });
let viewer;

async function ensureViewer() {
  if (viewer !== undefined) return viewer;
  try {
    const { createViewer } = await import('./viewer.js');
    viewer = createViewer(stage);
    // espera o modelo humano carregar (no máximo 4 s) para o primeiro desenho já sair completo
    if (viewer) await Promise.race([viewer.ready, new Promise((r) => setTimeout(r, 4000))]);
  } catch {
    viewer = null;
  }
  return viewer;
}

function text(tag, cls, content) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  node.textContent = content;
  return node;
}

async function show(pos) {
  const tip = document.createElement('p');
  tip.className = 'tip';
  tip.append(text('strong', '', 'Dica: '), pos.dica);

  const hint = text('p', 'hint', 'Arraste a figura para girar.');
  card.replaceChildren(stage, hint, text('h2', '', pos.nome), text('p', 'desc', pos.descricao), tip);
  button.textContent = 'Sortear outra';
  left.textContent =
    bag.remaining > 0
      ? `Faltam ${bag.remaining} antes de repetir alguma.`
      : 'Todas já saíram; a próxima começa uma nova rodada.';

  if (await ensureViewer()) {
    viewer.setPose(pos);
  } else {
    stage.replaceChildren(drawFigure(pos));
    hint.remove();
  }
}

button.addEventListener('click', () => show(bag.next()));

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
