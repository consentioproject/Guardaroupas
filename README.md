# Sorteio a dois

App pessoal, estático e offline (PWA): um botão sorteia uma ideia por vez, com um modelo 3D esquemático (bonecos rosa e azul) que gira com o dedo. Conteúdo para maiores de 18 anos, sem fins comerciais.

- Sem backend, sem login, sem cookies, sem analytics. Nada é guardado nem enviado: o app não faz nenhuma requisição externa.
- `noindex` + `robots.txt`: buscadores não listam. Isso **não** torna o endereço privado: quem tiver o link abre.

## Rodar e testar

```bash
python3 -m http.server 8000   # abra http://localhost:8000
npm test                      # testes unitários (Node, sem dependências)
```

## Como funciona

- `js/positions.js`: os dados (nome, descrição, dica e os desenhos 2D de cada posição).
- `js/bag.js`: sorteio sem repetição até esgotar a rodada, e sem repetir na virada.
- `js/pose3d.js`: converte o desenho 2D em geometria 3D (testável em Node).
- `js/viewer.js`: cena Three.js (tubos sombreados, esferas, sombra, giro por arrasto ou setas).
- `js/figure.js`: desenho SVG, usado de reserva em aparelhos sem WebGL.
- `js/vendor/three.bundle.min.js`: Three.js r187 (MIT), **só as classes usadas**, para funcionar offline. Para regerar, veja `js/vendor/README.txt`.

## Limites

- Os bonecos são as silhuetas 2D de cada pose "extrudadas" em profundidade (cada pessoa num plano, membros alternando para frente/atrás). Giram bem, mas não são modelos anatômicos.
- Para adicionar uma posição, inclua um item em `positions.js` (o teste valida os campos e os limites da cena).
