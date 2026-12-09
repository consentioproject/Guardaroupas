import { makeBag } from './bag.js';
import { drawFigure } from './figure.js';
import { POSITIONS } from './positions.js';

const bag = makeBag(POSITIONS);
const card = document.getElementById('card');
const button = document.getElementById('draw');
const left = document.getElementById('left');

function text(tag, cls, content) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  node.textContent = content;
  return node;
}

function show(pos) {
  const tip = document.createElement('p');
  tip.className = 'tip';
  tip.append(text('strong', '', 'Dica: '), pos.dica);

  card.replaceChildren(drawFigure(pos), text('h2', '', pos.nome), text('p', 'desc', pos.descricao), tip);
  button.textContent = 'Sortear outra';
  left.textContent =
    bag.remaining > 0
      ? `Faltam ${bag.remaining} antes de repetir alguma.`
      : 'Todas já saíram; a próxima começa uma nova rodada.';
}

button.addEventListener('click', () => show(bag.next()));

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
