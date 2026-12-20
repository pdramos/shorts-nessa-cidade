// meta.ts — a lista de tudo que uma receita (cenas.json) pode usar. So dados, sem imports: o motor (Motor.tsx),
// o verificador (scripts/conferir.mjs) e o catalogo (PECAS.md) leem daqui. Peca nova = uma linha aqui + o desenho
// em pecas.tsx (objeto) ou cenarios.tsx (cenario).

export const W = 1080, H = 1920;
/** Faixa da legenda (y). Nada importante pode ficar aqui. */
export const FAIXA = [1380, 1560] as const;

export const CORES: Record<string, string> = {
  amarelo: "#f5b72e", verde: "#58b98a", rosa: "#f08fb0", lilas: "#b99be0", azul: "#5d7fe0", coral: "#f2957c",
  vermelho: "#e85a4f", turquesa: "#4bbfb4", creme: "#fdebc8", cinza: "#c9cfdd", branco: "#ffffff", laranja: "#f29a4a",
  marrom: "#a8683c", marinho: "#3b4668", noite: "#3a3f7a",
};
export const PELES: Record<string, string> = { clara: "#f6c9a4", media: "#d99a6c", escura: "#9c6240" };

export const OLHOS = ["abertos", "fechados", "felizes", "tristes", "arregalados", "piscada"];
export const BOCAS = ["sorriso", "aberta", "o", "triste", "reta", "riso", "choro", "fala"];
export const BRACOS = ["baixo", "alto", "segura", "ombros", "aponta"];
export const CABELOS = ["bone", "coque", "careca", "vovo", "vovó", "curto", "cacheado", "chef", "cartola", "bebe", "quepe"];
export const LUGARES = ["alto-esquerda", "alto", "alto-direita", "esquerda", "centro", "direita", "baixo-esquerda", "baixo", "baixo-direita"];
export const TAMANHOS = ["pequeno", "medio", "grande", "enorme"];
export const TAMANHOS_PESSOA = ["pequeno", "medio", "grande", "rosto"];
export const EFEITOS = ["pula", "treme", "gira", "flutua", "cai", "desliza", "pulsa"];
export const CLIMAS = ["dia", "tarde", "noite", "nublado"];
export const EFEITOS_CENA = ["chuva", "neve", "confete", "coracoes"];
export const CAMERAS = ["lenta", "parada", "aproxima", "afasta", "treme"];

export type PessoaDef = { cabelo?: string; camisa?: string; pele?: string; corCabelo?: string; oculos?: boolean; bigode?: boolean; saia?: boolean; faixa?: boolean; narizPalhaco?: boolean };

/** Elenco pronto. A receita pode usar estes nomes em "quem" sem declarar nada, ou criar os seus em "elenco". */
export const ELENCO: Record<string, PessoaDef> = {
  menino: { cabelo: "bone", camisa: "amarelo", pele: "media" },
  menina: { cabelo: "cacheado", camisa: "rosa", pele: "escura", corCabelo: "#2e2430", saia: true },
  mae: { cabelo: "coque", camisa: "coral", pele: "media", corCabelo: "#5a3524", saia: true },
  pai: { cabelo: "curto", camisa: "turquesa", pele: "media", corCabelo: "#3a2c2c", bigode: true },
  avo: { cabelo: "vovo", camisa: "azul", pele: "media", bigode: true, corCabelo: "#eeeef2" },
  avó: { cabelo: "vovó", camisa: "lilas", pele: "media", oculos: true, saia: true },
  professora: { cabelo: "coque", camisa: "verde", pele: "clara", corCabelo: "#8a4b2a", saia: true, oculos: true },
  prefeito: { cabelo: "cartola", camisa: "marinho", pele: "clara", bigode: true, corCabelo: "#3a2c2c", faixa: true },
  padeiro: { cabelo: "chef", camisa: "branco", pele: "clara", bigode: true, corCabelo: "#6b4a3a" },
  motorista: { cabelo: "quepe", camisa: "azul", pele: "escura", corCabelo: "#5d7fe0" },
  bebe: { cabelo: "bebe", camisa: "turquesa", pele: "clara" },
  vizinha: { cabelo: "cacheado", camisa: "vermelho", pele: "clara", corCabelo: "#c9772f", oculos: true, saia: true },
  vizinho: { cabelo: "careca", camisa: "verde", pele: "escura", corCabelo: "#2e2430" },
  palhaco: { cabelo: "cacheado", camisa: "amarelo", pele: "clara", corCabelo: "#e85a4f", narizPalhaco: true },
};

/** Cenarios: fundo da cena inteira. interno = lugar fechado (o clima so muda a janela). */
export const CENARIOS: Record<string, { desc: string; interno: boolean; params?: string }> = {
  praca: { desc: "praça da cidade: prédios coloridos, bandeirinhas, chão de lajota", interno: false },
  rua: { desc: "rua de bairro: três casas, calçada larga, asfalto embaixo", interno: false },
  parque: { desc: "parque: gramado, árvores ao fundo, caminho de terra", interno: false },
  campo: { desc: "sítio: morros verdes, cerca branca, terra", interno: false },
  praia: { desc: "praia: mar com ondas e areia", interno: false },
  quintal: { desc: "quintal: cerca de madeira, grama, arbusto", interno: false },
  ceu: { desc: "só céu com nuvens, sem chão (para coisas voando ou caindo)", interno: false },
  espaco: { desc: "espaço: céu escuro com estrelas, planeta, chão de lua", interno: false },
  sala: { desc: "sala de casa: parede listrada, janela, quadro, tapete", interno: true },
  quarto: { desc: "quarto: parede lilás, janela, prateleira", interno: true },
  cozinha: { desc: "cozinha: azulejo, armários, bancada com fogão", interno: true },
  escola: { desc: "sala de aula: quadro verde na parede (aceita \"texto\" no quadro)", interno: true, params: "texto" },
  loja: { desc: "loja/padaria: letreiro (\"texto\", padrão LOJA), prateleira e balcão na frente das pessoas", interno: true, params: "texto" },
  palco: { desc: "palco: cortinas vermelhas, chão de madeira, luz", interno: true },
  hospital: { desc: "hospital: parede clara com cruz, janela, piso", interno: true },
  liso: { desc: "fundo de uma cor só com raios (\"cor\", padrão noite). Para destacar uma coisa", interno: true, params: "cor" },
};

/** Objetos: w,h = tamanho do desenho (o motor ajusta ao lugar). mao = tamanho quando uma pessoa segura.
 *  apoio = onde outro objeto pousa quando usa "sobre" (0 = no topo da caixa, 1 = na base). Padrao 0.08. */
export const OBJETOS: Record<string, { w: number; h: number; desc: string; params?: string; mao?: number; apoio?: number }> = {
  sol: { w: 360, h: 360, desc: "sol amarelo com raios girando" },
  lua: { w: 240, h: 300, desc: "lua crescente" },
  nuvem: { w: 420, h: 220, desc: "nuvem (cor: branco ou cinza)", params: "cor" },
  estrela: { w: 300, h: 290, desc: "estrela amarela" },
  arvore: { w: 380, h: 560, desc: "árvore de copa redonda" },
  flor: { w: 220, h: 380, desc: "flor com cabo e folhas", params: "cor" },
  vaso: { w: 300, h: 420, desc: "planta num vaso" },
  fogo: { w: 260, h: 340, desc: "chama de fogo" },
  gota: { w: 180, h: 260, desc: "gota d'água / lágrima" },
  cachorro: { w: 430, h: 380, desc: "cachorro sentado, de frente" },
  gato: { w: 380, h: 380, desc: "gato sentado, de frente", params: "cor" },
  passaro: { w: 330, h: 280, desc: "passarinho" , params: "cor" },
  casa: { w: 460, h: 500, apoio: 0.3, desc: "casa com telhado, porta e janelas", params: "cor" },
  porta: { w: 260, h: 470, desc: "porta fechada", params: "cor" },
  cama: { w: 540, h: 320, apoio: 0.5, desc: "cama com travesseiro e cobertor", params: "cor" },
  sofa: { w: 540, h: 320, apoio: 0.58, desc: "sofá de três lugares", params: "cor" },
  mesa: { w: 480, h: 300, apoio: 0.06, desc: "mesa de madeira" },
  tv: { w: 460, h: 400, apoio: 0.12, desc: "televisão ligada" },
  relogio: { w: 312, h: 312, desc: "relógio de parede com ponteiros andando" },
  lampada: { w: 300, h: 360, desc: "lâmpada acesa (ideia)", mao: 170 },
  bolo: { w: 370, h: 370, desc: "bolo de aniversário com vela", mao: 200 },
  pao: { w: 340, h: 200, desc: "pão", mao: 170 },
  pizza: { w: 340, h: 340, desc: "pizza redonda", mao: 200 },
  sorvete: { w: 200, h: 380, desc: "sorvete de casquinha", mao: 190 },
  celular: { w: 220, h: 400, desc: "celular", mao: 170 },
  livro: { w: 320, h: 260, apoio: 0.1, desc: "livro fechado", params: "cor", mao: 180 },
  papel: { w: 280, h: 360, desc: "folha de papel com um texto curto grande (nota da prova, aviso)", params: "texto", mao: 210 },
  bola: { w: 260, h: 260, desc: "bola", params: "cor", mao: 150 },
  presente: { w: 320, h: 340, apoio: 0.14, desc: "caixa de presente com laço", params: "cor", mao: 190 },
  baloes: { w: 320, h: 480, desc: "três balões de festa", mao: 300 },
  trofeu: { w: 350, h: 380, desc: "troféu dourado", mao: 210 },
  dinheiro: { w: 410, h: 250, desc: "nota de dinheiro e moedas", mao: 190 },
  mala: { w: 340, h: 320, apoio: 0.26, desc: "mala de viagem", mao: 210 },
  microfone: { w: 120, h: 260, desc: "microfone", mao: 170 },
  "guarda-chuva": { w: 440, h: 420, desc: "guarda-chuva aberto", params: "cor", mao: 330 },
  carro: { w: 540, h: 280, apoio: 0.12, desc: "carro de lado", params: "cor" },
  onibus: { w: 640, h: 340, apoio: 0.06, desc: "ônibus de lado", params: "cor" },
  bicicleta: { w: 460, h: 300, desc: "bicicleta" },
  placa: { w: 520, h: 460, desc: "placa num poste: \"titulo\" pequeno em cima e \"texto\" grande. Com \"de\" e \"ate\" vira contador", params: "texto, titulo, de, ate" },
  calendario: { w: 380, h: 400, desc: "folha de calendário: \"titulo\" (padrão DIA) e \"texto\" grande", params: "texto, titulo" },
  coracao: { w: 320, h: 290, desc: "coração vermelho", mao: 170 },
  "coracao-partido": { w: 320, h: 290, desc: "coração partido" },
  interrogacao: { w: 250, h: 370, desc: "ponto de interrogação amarelo" },
  zzz: { w: 320, h: 290, desc: "ZZZ de sono" },
};

// ---- medidas da Pessoa (arte.tsx), em escala 1, com (0,0) nos pes
export const PESSOA = { rosto: [-125, -505, 125, -280], corpo: [-170, -600, 170, 12], cabecaY: -392, mao: [146, -392] } as const;
