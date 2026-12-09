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
  {
    id: 'brucos',
    nome: 'Bruços',
    descricao: 'Uma pessoa deitada de barriga para baixo; a outra deita por cima, apoiada nos braços.',
    dica: 'Um travesseiro sob o quadril de quem está embaixo alivia a lombar. Vai bem em ritmo bem lento.',
    figuras: [
      { c: 'a', h: [28, 98], p: ['38,100 100,100', '100,100 150,100', '48,100 30,106'] },
      { c: 'b', h: [60, 72], p: ['69,76 124,84', '78,78 78,100', '124,84 160,98', '124,84 150,104'] },
    ],
  },
  {
    id: 'dobradinha',
    nome: 'Dobradinha',
    descricao: 'Uma pessoa deitada de costas, com as pernas dobradas em direção ao peito; a outra ajoelhada, de frente.',
    dica: 'Segure as pernas na altura que for confortável, e quem está embaixo avisa se precisar baixar.',
    figuras: [
      { c: 'a', h: [26, 100], p: ['36,102 90,102', '90,102 108,72 124,60', '90,102 112,76 128,66'] },
      { c: 'b', h: [150, 34], p: ['150,44 148,86', '148,86 146,102 172,104', '150,54 130,62 126,64'] },
    ],
  },
  {
    id: 'ajoelhados-de-frente',
    nome: 'Ajoelhados de frente',
    descricao: 'Os dois ajoelhados, de frente, abraçados, cada um apoiado nos próprios joelhos.',
    dica: 'Boa para beijo e conversa ao pé do ouvido. Uma almofada sob os joelhos ajuda.',
    figuras: [
      { c: 'a', h: [82, 34], p: ['82,44 82,84', '82,84 82,102 58,104', '82,54 108,62'] },
      { c: 'b', h: [114, 34], p: ['114,44 114,84', '114,84 114,102 138,104', '114,54 88,62'] },
    ],
  },
  {
    id: 'trono',
    nome: 'Trono',
    descricao: 'Uma pessoa sentada, apoiada nas mãos para trás; a outra senta no colo, de frente.',
    dica: 'Quem está sentado descansa as costas nas mãos ou em almofadas. O ritmo é de balanço suave.',
    figuras: [
      { c: 'b', h: [50, 62], p: ['56,72 74,98', '56,72 44,100', '74,98 128,102'] },
      { c: 'a', h: [94, 36], p: ['92,92 94,46', '92,92 66,98', '94,54 64,70'] },
    ],
  },
  {
    id: 'cadeira-invertida',
    nome: 'Cadeira invertida',
    descricao: 'Uma pessoa sentada numa cadeira firme; a outra senta no colo, de costas, recostada no peito.',
    dica: 'Boa para abraços e carinho. Escolha uma cadeira sem rodinhas.',
    cenario: ['60,38 60,106', '60,82 114,82', '114,82 114,106'],
    figuras: [
      { c: 'b', h: [76, 30], p: ['76,40 74,78', '74,80 108,82', '108,82 108,106', '76,52 100,62'] },
      { c: 'a', h: [90, 24], p: ['92,34 96,72', '96,76 126,82 128,104', '92,44 82,34'] },
    ],
  },
  {
    id: 'perna-elevada',
    nome: 'Perna elevada',
    descricao: 'Os dois em pé, de frente; uma pessoa apoia uma perna num banquinho.',
    dica: 'Um banco firme, na altura do quadril, evita desequilíbrio. Apoie-se na parede se precisar.',
    cenario: ['134,88 168,88', '138,88 138,108', '164,88 164,108'],
    figuras: [
      { c: 'a', h: [96, 24], p: ['96,34 96,70', '96,70 92,106', '96,70 128,78 152,86', '96,44 112,50'] },
      { c: 'b', h: [116, 22], p: ['116,32 114,70', '114,70 108,106', '114,70 120,106', '116,44 98,52'] },
    ],
  },
  {
    id: 'braco-do-sofa',
    nome: 'Braço do sofá',
    descricao: 'Uma pessoa inclinada para frente sobre o braço do sofá; a outra em pé, atrás.',
    dica: 'Uma almofada sobre o braço do sofá evita incômodo. Combinem o ritmo antes.',
    cenario: ['40,76 96,76', '44,76 44,108', '92,76 92,108'],
    figuras: [
      { c: 'a', h: [48, 66], p: ['60,66 104,62', '104,62 102,106', '104,62 112,106', '64,68 60,92'] },
      { c: 'b', h: [150, 30], p: ['150,40 146,70', '146,70 142,106', '146,70 154,106', '148,50 128,60 112,62'] },
    ],
  },
  {
    id: 'almofada',
    nome: 'Almofada',
    descricao: 'Uma pessoa deitada de costas com um travesseiro sob o quadril; a outra ajoelhada, de frente.',
    dica: 'O travesseiro muda o ângulo sem esforço. Teste alturas diferentes até achar a boa.',
    cenario: ['66,102 98,102'],
    figuras: [
      { c: 'a', h: [26, 100], p: ['36,102 80,96', '80,96 112,82 140,86', '44,102 56,108'] },
      { c: 'b', h: [156, 34], p: ['156,44 154,86', '154,86 152,102 178,104', '156,54 136,62 132,64'] },
    ],
  },
  {
    id: 'contra-a-parede',
    nome: 'Contra a parede',
    descricao: 'Uma pessoa com as costas na parede, sustentada pela outra, com as pernas ao redor da cintura.',
    dica: 'Exige força e firmeza: só tente se os dois estiverem confortáveis, e desça sem pressa se cansar.',
    cenario: ['30,10 30,108'],
    figuras: [
      { c: 'a', h: [38, 26], p: ['38,36 44,70', '44,70 72,78 68,92', '40,44 66,40'] },
      { c: 'b', h: [68, 28], p: ['68,38 62,76', '62,76 56,106', '62,76 70,106', '66,48 46,62'] },
    ],
  },
];
