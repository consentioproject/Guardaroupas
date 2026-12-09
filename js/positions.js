// Dados do sorteio. Cada figura é desenhada em um quadro 200 x 120 (chão em y = 108);
// "p" são polilinhas "x,y x,y ..." e "h" é o centro da cabeça. Cor "a" e "b" = as duas pessoas.
// Os desenhos são esquemáticos de propósito: bonecos de traço, sem realismo.

export const POSITIONS = [
  {
    id: 'papai-e-mamae',
    nome: 'Papai e mamãe',
    descricao: 'A clássica: uma pessoa deitada de costas, a outra por cima, de frente.',
    dica: 'Joelhos dobrados e um travesseiro sob o quadril mudam bastante o ângulo e o conforto.',
    figuras: [
      { c: 'a', h: [26, 98], p: ['36,100 96,100', '96,100 122,74 144,94', '44,100 58,108'] },
      { c: 'b', h: [42, 56], p: ['51,62 104,70', '58,64 58,98', '104,70 150,88', '104,70 150,100'] },
    ],
  },
  {
    id: 'amazona',
    nome: 'Amazona',
    descricao: 'Uma pessoa deitada de costas; a outra por cima, sentada ou ajoelhada, de frente.',
    dica: 'Quem está por cima controla ritmo e profundidade. Apoiar as mãos no peito do outro ajuda no equilíbrio.',
    figuras: [
      { c: 'a', h: [26, 100], p: ['36,102 104,102', '104,102 150,98 170,104', '44,102 56,108'] },
      { c: 'b', h: [100, 32], p: ['100,42 100,88', '100,52 82,74 70,96', '100,52 118,70 122,84', '100,88 126,92 126,106', '100,88 74,92 74,106'] },
    ],
  },
  {
    id: 'amazona-invertida',
    nome: 'Amazona invertida',
    descricao: 'Parecida com a anterior, mas quem está por cima olha para os pés do outro.',
    dica: 'Apoie as mãos nas pernas ou na cama; inclinar o corpo para frente muda a sensação.',
    figuras: [
      { c: 'a', h: [26, 100], p: ['36,102 104,102', '104,102 150,98 170,104', '44,102 56,108'] },
      { c: 'b', h: [116, 36], p: ['104,46 100,88', '106,54 128,72 140,98', '106,54 132,66 156,96', '100,88 124,92 124,106', '100,88 78,92 78,106'] },
    ],
  },
  {
    id: 'conchinha',
    nome: 'Conchinha',
    descricao: 'De lado, uma pessoa encaixada atrás da outra, como colheres.',
    dica: 'Ótima para ritmo lento, abraço e preguiça; combina com manhã de domingo.',
    figuras: [
      { c: 'a', h: [36, 70], p: ['45,72 98,76', '98,76 126,80 118,90', '56,74 66,86'] },
      { c: 'b', h: [60, 98], p: ['69,98 122,100', '122,100 152,102 144,108', '76,98 50,88'] },
    ],
  },
  {
    id: 'de-quatro',
    nome: 'De quatro',
    descricao: 'Uma pessoa apoiada nas mãos e nos joelhos; a outra ajoelhada atrás.',
    dica: 'Apoiar os antebraços na cama alivia os punhos. Combinem a velocidade com palavras ou gestos.',
    figuras: [
      { c: 'a', h: [58, 50], p: ['67,56 122,60', '72,58 72,104', '122,60 122,100 146,104'] },
      { c: 'b', h: [162, 30], p: ['160,40 156,86', '156,86 156,104 180,106', '158,50 140,62 126,62'] },
    ],
  },
  {
    id: 'lotus',
    nome: 'Lótus',
    descricao: 'Os dois sentados, de frente, com as pernas entrelaçadas e os corpos abraçados.',
    dica: 'Muito contato visual e beijos, com movimento curtinho. Boa para ir com calma.',
    figuras: [
      { c: 'a', h: [78, 34], p: ['78,44 78,88', '78,90 104,102', '78,90 54,102', '78,54 108,66'] },
      { c: 'b', h: [112, 34], p: ['112,44 112,88', '112,90 86,102', '112,90 136,102', '112,54 82,66'] },
    ],
  },
  {
    id: 'em-pe-de-frente',
    nome: 'Em pé, de frente',
    descricao: 'Os dois em pé, corpos juntos. Quem for mais baixo pode subir num degrau.',
    dica: 'Uma parede nas costas dá estabilidade; um pé apoiado numa cadeira ajuda a alinhar a altura.',
    figuras: [
      { c: 'a', h: [92, 24], p: ['92,34 92,70', '92,70 84,106', '92,70 100,106', '92,44 108,52'] },
      { c: 'b', h: [114, 22], p: ['114,32 110,70', '110,70 104,106', '110,70 118,106', '114,44 94,54'] },
    ],
  },
  {
    id: 'cadeira',
    nome: 'Cadeira',
    descricao: 'Uma pessoa sentada numa cadeira firme; a outra senta no colo, de frente.',
    dica: 'Use uma cadeira sem rodinhas. Um abraço firme dá segurança e aproxima os corpos.',
    cenario: ['60,38 60,106', '60,82 114,82', '114,82 114,106'],
    figuras: [
      { c: 'b', h: [74, 30], p: ['74,40 72,76', '72,78 108,80', '108,80 108,106', '74,50 94,58'] },
      { c: 'a', h: [96, 22], p: ['96,32 98,72', '98,74 124,84 126,102', '96,44 78,48'] },
    ],
  },
  {
    id: 'tesoura',
    nome: 'Tesoura',
    descricao: 'Deitados de lado, um de frente para o outro, com as pernas cruzadas em X.',
    dica: 'Movimentos pequenos e sem pressa. É boa para ficar um tempão relaxando.',
    figuras: [
      { c: 'a', h: [24, 66], p: ['33,68 90,76', '90,76 146,98', '40,68 52,78'] },
      { c: 'b', h: [176, 100], p: ['167,100 114,98', '114,98 56,76', '160,100 150,92'] },
    ],
  },
  {
    id: 'beira-da-cama',
    nome: 'Beira da cama',
    descricao: 'Uma pessoa deitada de costas na beira da cama; a outra em pé, de frente.',
    dica: 'A altura da cama importa: ajuste com travesseiros e apoie as pernas só se estiver confortável.',
    cenario: ['14,80 130,80', '20,80 20,108', '124,80 124,108'],
    figuras: [
      { c: 'a', h: [28, 70], p: ['37,72 98,72', '98,72 120,50 122,32', '98,72 126,56 130,40'] },
      { c: 'b', h: [150, 22], p: ['150,32 148,68', '148,68 142,108', '148,68 156,108', '150,42 128,48 124,46'] },
    ],
  },
  {
    id: 'em-pe-por-tras',
    nome: 'Em pé, por trás',
    descricao: 'Uma pessoa em pé, inclinada para frente e apoiada na parede; a outra em pé, atrás.',
    dica: 'Apoio firme na parede e pés bem plantados evitam escorregões.',
    cenario: ['34,10 34,108'],
    figuras: [
      { c: 'a', h: [46, 28], p: ['74,66 54,38', '54,42 36,56', '74,66 72,106', '74,66 84,106'] },
      { c: 'b', h: [108, 28], p: ['108,38 100,68', '100,68 94,108', '100,68 108,108', '106,48 82,62 78,64'] },
    ],
  },
];
