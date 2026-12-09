// Dados do sorteio. Cada pessoa é um esqueleto humano em 2D (veja rig.js): posição do
// quadril "p", ângulos do tronco "t", pernas "l" e braços "a" (graus, 0 = direita, 90 = cima).
// Cor "a" = rosa, "b" = azul. "cenario" são polilinhas de apoio (cama, cadeira, parede).
// Os modelos são esquemáticos de propósito: manequins sem detalhes anatômicos.

export const POSITIONS = [
  {
    id: 'papai-e-mamae',
    nome: 'Papai e mamãe',
    descricao: 'A clássica: uma pessoa deitada de costas, a outra por cima, de frente.',
    dica: 'Joelhos dobrados e um travesseiro sob o quadril mudam bastante o ângulo e o conforto.',
    figuras: [
      { c: 'a', p: [100, 103], t: 180, k: 0, l: [[55, -60], [62, -70]], a: [[180, 180], [170, 175]], ls: 0.7 },
      { c: 'b', p: [106, 89], t: 170, k: -10, l: [[-20, -8], [-25, -10]], a: [[-75, 175], [-70, 170]], fl: true, as: 0.65 },
    ],
  },
  {
    id: 'amazona',
    nome: 'Amazona',
    descricao: 'Uma pessoa deitada de costas; a outra por cima, sentada ou ajoelhada, de frente.',
    dica: 'Quem está por cima controla ritmo e profundidade. Apoiar as mãos no peito do outro ajuda no equilíbrio.',
    figuras: [
      { c: 'a', p: [112, 103], t: 180, k: 0, l: [[0, -5], [8, -3]], a: [[30, 55], [20, 45]] },
      { c: 'b', p: [114, 82], t: 92, k: 0, l: [[-90, -3], [-90, 3]], a: [[-105, -125], [-95, -120]], f: -1, ls: 0.75 },
    ],
  },
  {
    id: 'amazona-invertida',
    nome: 'Amazona invertida',
    descricao: 'Parecida com a anterior, mas quem está por cima olha para os pés do outro.',
    dica: 'Apoie as mãos nas pernas ou na cama; inclinar o corpo para frente muda a sensação.',
    figuras: [
      { c: 'a', p: [112, 103], t: 180, k: 0, l: [[0, -5], [8, -3]], a: [[30, 55], [20, 45]] },
      { c: 'b', p: [110, 82], t: 62, k: 0, l: [[-90, 180], [-90, 177]], a: [[-80, -85], [-70, -80]], f: 1, ls: 0.75 },
    ],
  },
  {
    id: 'conchinha',
    nome: 'Conchinha',
    descricao: 'De lado, uma pessoa encaixada atrás da outra, como colheres.',
    dica: 'Ótima para ritmo lento, abraço e preguiça; combina com manhã de domingo.',
    z: [-0.35, 0.3],
    figuras: [
      { c: 'a', p: [108, 103], t: 180, k: 0, l: [[25, -15], [30, -10]], a: [[190, 185], [200, 190]], f: -1, fz: 1 },
      { c: 'b', p: [103, 102], t: 180, k: 0, l: [[30, -20], [35, -15]], a: [[185, 185], [195, 180]], f: -1, fz: 1 },
    ],
  },
  {
    id: 'de-quatro',
    nome: 'De quatro',
    descricao: 'Uma pessoa apoiada nas mãos e nos joelhos; a outra ajoelhada atrás.',
    dica: 'Apoiar os antebraços na cama alivia os punhos. Combinem a velocidade com palavras ou gestos.',
    figuras: [
      { c: 'a', p: [112, 82], t: 170, k: -15, l: [[-93, 2], [-96, 5]], a: [[-90, -90], [-88, -92]], f: -1, fl: true },
      { c: 'b', p: [128, 82], t: 95, k: 0, l: [[-85, 0], [-88, 3]], a: [[-125, -115], [-120, -110]], f: -1 },
    ],
  },
  {
    id: 'lotus',
    nome: 'Lótus',
    descricao: 'Os dois sentados, de frente, com as pernas entrelaçadas e os corpos abraçados.',
    dica: 'Muito contato visual e beijos, com movimento curtinho. Boa para ir com calma.',
    figuras: [
      { c: 'a', p: [88, 103], t: 90, k: 0, l: [[20, 200], [10, 190]], a: [[20, 40], [30, 50]], f: 1 },
      { c: 'b', p: [106, 88], t: 90, k: 0, l: [[195, 200], [190, 195]], a: [[200, 230], [205, 235]], f: -1, ls: 0.75 },
    ],
  },
  {
    id: 'em-pe-de-frente',
    nome: 'Em pé, de frente',
    descricao: 'Os dois em pé, corpos juntos. Quem for mais baixo pode subir num degrau.',
    dica: 'Uma parede nas costas dá estabilidade; um pé apoiado numa cadeira ajuda a alinhar a altura.',
    figuras: [
      { c: 'a', p: [94, 61], t: 90, k: 0, l: [[-92, -90], [-88, -92]], a: [[-60, -10], [-55, -5]], f: 1, as: 0.65 },
      { c: 'b', p: [112, 61], t: 90, k: 0, l: [[-88, -90], [-92, -88]], a: [[-120, 190], [-115, 185]], f: -1, as: 0.65 },
    ],
  },
  {
    id: 'cadeira',
    nome: 'Cadeira',
    descricao: 'Uma pessoa sentada numa cadeira firme; a outra senta no colo, de frente.',
    dica: 'Use uma cadeira sem rodinhas. Um abraço firme dá segurança e aproxima os corpos.',
    cenario: ['60,44 60,108','60,90 112,90','112,90 112,108'],
    figuras: [
      { c: 'a', p: [104, 72], t: 90, k: 0, l: [[200, 190], [200, 190]], a: [[190, 215], [200, 225]], f: -1, ls: 0.75 },
      { c: 'b', p: [84, 81], t: 90, k: 0, l: [[0, -90], [2, -88]], a: [[-30, -50], [-20, -40]], f: 1, as: 0.65 },
    ],
  },
  {
    id: 'tesoura',
    nome: 'Tesoura',
    descricao: 'Deitados de lado, um de frente para o outro, com as pernas cruzadas em X.',
    dica: 'Movimentos pequenos e sem pressa. É boa para ficar um tempão relaxando.',
    z: [-0.45, 0.45],
    figuras: [
      { c: 'a', p: [92, 103], t: 180, k: 0, l: [[35, -10], [20, -15]], a: [[190, 185], [200, 190]] },
      { c: 'b', p: [128, 103], t: 0, k: 0, l: [[145, 175], [160, 185]], a: [[0, 0], [10, 5]], f: -1 },
    ],
  },
  {
    id: 'beira-da-cama',
    nome: 'Beira da cama',
    descricao: 'Uma pessoa deitada de costas na beira da cama; a outra em pé, de frente.',
    dica: 'A altura da cama importa: ajuste com travesseiros e apoie as pernas só se estiver confortável.',
    cenario: ['14,80 130,80','20,80 20,108','124,80 124,108'],
    figuras: [
      { c: 'a', p: [100, 71], t: 180, k: 0, l: [[20, 40], [25, 45]], a: [[180, 180], [175, 170]] },
      { c: 'b', p: [142, 61], t: 90, k: 0, l: [[-92, -88], [-88, -92]], a: [[-140, -150], [-130, -140]], f: -1 },
    ],
  },
  {
    id: 'em-pe-por-tras',
    nome: 'Em pé, por trás',
    descricao: 'Uma pessoa em pé, inclinada para frente e apoiada na parede; a outra em pé, atrás.',
    dica: 'Apoio firme na parede e pés bem plantados evitam escorregões.',
    cenario: ['34,10 34,108'],
    figuras: [
      { c: 'a', p: [66, 61], t: 100, k: 0, l: [[-85, -95], [-90, -92]], a: [[185, 185], [175, 180]], f: -1 },
      { c: 'b', p: [88, 61], t: 90, k: 0, l: [[-92, -88], [-88, -92]], a: [[-130, -130], [-125, -125]], f: -1 },
    ],
  },
  {
    id: 'brucos',
    nome: 'Bruços',
    descricao: 'Uma pessoa deitada de barriga para baixo; a outra deita por cima, apoiada nos braços.',
    dica: 'Um travesseiro sob o quadril de quem está embaixo alivia a lombar. Vai bem em ritmo bem lento.',
    figuras: [
      { c: 'a', p: [100, 103], t: 180, k: 0, l: [[0, -5], [6, -4]], a: [[180, 180], [180, 175]], fl: true },
      { c: 'b', p: [114, 90], t: 178, k: -10, l: [[0, -6], [4, -3]], a: [[-60, 180], [-65, 175]], fl: true, as: 0.65 },
    ],
  },
  {
    id: 'dobradinha',
    nome: 'Dobradinha',
    descricao: 'Uma pessoa deitada de costas, com as pernas dobradas em direção ao peito; a outra ajoelhada, de frente.',
    dica: 'Segure as pernas na altura que for confortável, e quem está embaixo avisa se precisar baixar.',
    figuras: [
      { c: 'a', p: [66, 103], t: 180, k: 0, l: [[70, 20], [78, 30]], a: [[190, 185], [170, 175]] },
      { c: 'b', p: [108, 81], t: 92, k: 0, l: [[-92, 0], [-88, 3]], a: [[-150, -140], [-140, -130]], f: -1 },
    ],
  },
  {
    id: 'ajoelhados-de-frente',
    nome: 'Ajoelhados de frente',
    descricao: 'Os dois ajoelhados, de frente, abraçados, cada um apoiado nos próprios joelhos.',
    dica: 'Boa para beijo e conversa ao pé do ouvido. Uma almofada sob os joelhos ajuda.',
    figuras: [
      { c: 'a', p: [88, 81], t: 90, k: 0, l: [[-92, 180], [-88, 178]], a: [[-60, -10], [-55, -5]], f: 1, as: 0.65 },
      { c: 'b', p: [102, 81], t: 90, k: 0, l: [[-88, 0], [-92, 2]], a: [[-120, 190], [-115, 185]], f: -1, as: 0.65 },
    ],
  },
  {
    id: 'trono',
    nome: 'Trono',
    descricao: 'Uma pessoa sentada, apoiada nas mãos para trás; a outra senta no colo, de frente.',
    dica: 'Quem está sentado descansa as costas nas mãos ou em almofadas. O ritmo é de balanço suave.',
    figuras: [
      { c: 'a', p: [86, 91], t: 92, k: 0, l: [[190, 200], [185, 195]], a: [[200, 225], [205, 230]], f: -1, ls: 0.75 },
      { c: 'b', p: [70, 103], t: 110, k: 0, l: [[5, 3], [0, 0]], a: [[-115, -105], [-110, -100]], f: 1 },
    ],
  },
  {
    id: 'cadeira-invertida',
    nome: 'Cadeira invertida',
    descricao: 'Uma pessoa sentada numa cadeira firme; a outra senta no colo, de costas, recostada no peito.',
    dica: 'Boa para abraços e carinho. Escolha uma cadeira sem rodinhas.',
    cenario: ['60,44 60,108','60,90 112,90','112,90 112,108'],
    figuras: [
      { c: 'a', p: [84, 71], t: 95, k: 0, l: [[-15, -65], [-10, -60]], a: [[-70, -40], [-60, -30]], f: 1 },
      { c: 'b', p: [70, 81], t: 90, k: 0, l: [[0, -90], [2, -88]], a: [[-10, -20], [0, -10]], f: 1, as: 0.65 },
    ],
  },
  {
    id: 'perna-elevada',
    nome: 'Perna elevada',
    descricao: 'Os dois em pé, de frente; uma pessoa apoia uma perna num banquinho.',
    dica: 'Um banco firme, na altura do quadril, evita desequilíbrio. Apoie-se na parede se precisar.',
    cenario: ['118,88 152,88','122,88 122,108','148,88 148,108'],
    figuras: [
      { c: 'a', p: [94, 61], t: 90, k: 0, l: [[-92, -88], [0, -60]], a: [[-60, -10], [-55, -5]], f: 1, ls: 0.65 },
      { c: 'b', p: [108, 61], t: 90, k: 0, l: [[-90, -90], [-92, -88]], a: [[-120, 190], [-115, 185]], f: -1 },
    ],
  },
  {
    id: 'braco-do-sofa',
    nome: 'Braço do sofá',
    descricao: 'Uma pessoa inclinada para frente sobre o braço do sofá; a outra em pé, atrás.',
    dica: 'Uma almofada sobre o braço do sofá evita incômodo. Combinem o ritmo antes.',
    cenario: ['74,70 110,70','78,70 78,108','106,70 106,108'],
    figuras: [
      { c: 'a', p: [94, 62], t: 172, k: -25, l: [[-75, -95], [-78, -92]], a: [[-100, -85], [-95, -90]], f: -1, fl: true },
      { c: 'b', p: [112, 61], t: 100, k: 0, l: [[-92, -88], [-88, -92]], a: [[-110, -115], [-105, -110]], f: -1 },
    ],
  },
  {
    id: 'almofada',
    nome: 'Almofada',
    descricao: 'Uma pessoa deitada de costas com um travesseiro sob o quadril; a outra ajoelhada, de frente.',
    dica: 'O travesseiro muda o ângulo sem esforço. Teste alturas diferentes até achar a boa.',
    cenario: ['66,102 98,102'],
    figuras: [
      { c: 'a', p: [82, 93], t: 195, k: 0, l: [[25, 60], [30, 65]], a: [[190, 185], [165, 170]] },
      { c: 'b', p: [128, 81], t: 92, k: 0, l: [[-92, 0], [-88, 3]], a: [[-145, -150], [-140, -145]], f: -1 },
    ],
  },
  {
    id: 'contra-a-parede',
    nome: 'Contra a parede',
    descricao: 'Uma pessoa com as costas na parede, sustentada pela outra, com as pernas ao redor da cintura.',
    dica: 'Exige força e firmeza: só tente se os dois estiverem confortáveis, e desça sem pressa se cansar.',
    cenario: ['30,10 30,108'],
    figuras: [
      { c: 'a', p: [40, 68], t: 90, k: 0, l: [[20, -75], [28, -70]], a: [[30, 150], [35, 160]], f: 1, ls: 0.75 },
      { c: 'b', p: [53, 61], t: 90, k: 0, l: [[-95, -85], [-88, -92]], a: [[-95, -85], [-100, -80]], f: -1 },
    ],
  },
];
