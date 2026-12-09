// "Saco" de sorteio: embaralha tudo e entrega uma por vez; só reembaralha quando
// acabar, e nunca começa a nova rodada repetindo a última carta da anterior.

export function makeBag(items, rng = Math.random) {
  let bag = [];
  let last;

  function refill() {
    bag = [...items];
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    // next() tira do fim; se o fim for a última sorteada, troca com o começo
    if (bag.length > 1 && bag.at(-1) === last) [bag[0], bag[bag.length - 1]] = [bag.at(-1), bag[0]];
  }

  return {
    next() {
      if (!bag.length) refill();
      last = bag.pop();
      return last;
    },
    get remaining() {
      return bag.length;
    },
  };
}
