# Peças prontas (gerado por `node scripts/catalogo.mjs`; não edite à mão)

Use estes nomes exatamente como estão, em minúsculas. Nome que não está aqui não existe: o verificador reprova.

## Cenários (campo `"cenario"` da cena) — 16

| nome | o que é |
|---|---|
| `praca` | praça da cidade: prédios coloridos, bandeirinhas, chão de lajota |
| `rua` | rua de bairro: três casas, calçada larga, asfalto embaixo |
| `parque` | parque: gramado, árvores ao fundo, caminho de terra |
| `campo` | sítio: morros verdes, cerca branca, terra |
| `praia` | praia: mar com ondas e areia |
| `quintal` | quintal: cerca de madeira, grama, arbusto |
| `ceu` | só céu com nuvens, sem chão (para coisas voando ou caindo) |
| `espaco` | espaço: céu escuro com estrelas, planeta, chão de lua |
| `sala` | sala de casa: parede listrada, janela, quadro, tapete |
| `quarto` | quarto: parede lilás, janela, prateleira |
| `cozinha` | cozinha: azulejo, armários, bancada com fogão |
| `escola` | sala de aula: quadro verde na parede (aceita "texto" no quadro) |
| `loja` | loja/padaria: letreiro ("texto", padrão LOJA), prateleira e balcão na frente das pessoas |
| `palco` | palco: cortinas vermelhas, chão de madeira, luz |
| `hospital` | hospital: parede clara com cruz, janela, piso |
| `liso` | fundo de uma cor só com raios ("cor", padrão noite). Para destacar uma coisa |

Climas (campo `"clima"`): `dia`, `tarde`, `noite`, `nublado`. Em lugar fechado o clima só muda a janela.

## Objetos (campo `"peca"` de um item) — 44

| nome | o que é | campos extras | cabe na mão (`"segura"`) |
|---|---|---|---|
| `sol` | sol amarelo com raios girando |  |  |
| `lua` | lua crescente |  |  |
| `nuvem` | nuvem (cor: branco ou cinza) | cor |  |
| `estrela` | estrela amarela |  |  |
| `arvore` | árvore de copa redonda |  |  |
| `flor` | flor com cabo e folhas | cor |  |
| `vaso` | planta num vaso |  |  |
| `fogo` | chama de fogo |  |  |
| `gota` | gota d'água / lágrima |  |  |
| `cachorro` | cachorro sentado, de frente |  |  |
| `gato` | gato sentado, de frente | cor |  |
| `passaro` | passarinho | cor |  |
| `casa` | casa com telhado, porta e janelas | cor |  |
| `porta` | porta fechada | cor |  |
| `cama` | cama com travesseiro e cobertor | cor |  |
| `sofa` | sofá de três lugares | cor |  |
| `mesa` | mesa de madeira |  |  |
| `tv` | televisão ligada |  |  |
| `relogio` | relógio de parede com ponteiros andando |  |  |
| `lampada` | lâmpada acesa (ideia) |  | sim |
| `bolo` | bolo de aniversário com vela |  | sim |
| `pao` | pão |  | sim |
| `pizza` | pizza redonda |  | sim |
| `sorvete` | sorvete de casquinha |  | sim |
| `celular` | celular |  | sim |
| `livro` | livro fechado | cor | sim |
| `papel` | folha de papel com um texto curto grande (nota da prova, aviso) | texto | sim |
| `bola` | bola | cor | sim |
| `presente` | caixa de presente com laço | cor | sim |
| `baloes` | três balões de festa |  | sim |
| `trofeu` | troféu dourado |  | sim |
| `dinheiro` | nota de dinheiro e moedas |  | sim |
| `mala` | mala de viagem |  | sim |
| `microfone` | microfone |  | sim |
| `guarda-chuva` | guarda-chuva aberto | cor | sim |
| `carro` | carro de lado | cor |  |
| `onibus` | ônibus de lado | cor |  |
| `bicicleta` | bicicleta |  |  |
| `placa` | placa num poste: "titulo" pequeno em cima e "texto" grande. Com "de" e "ate" vira contador | texto, titulo, de, ate |  |
| `calendario` | folha de calendário: "titulo" (padrão DIA) e "texto" grande | texto, titulo |  |
| `coracao` | coração vermelho |  | sim |
| `coracao-partido` | coração partido |  |  |
| `interrogacao` | ponto de interrogação amarelo |  |  |
| `zzz` | ZZZ de sono |  |  |

## Pessoas (`"peca": "pessoa"`, campo `"quem"`) — elenco pronto

- `menino`: bone, camisa amarelo, pele media
- `menina`: cacheado, camisa rosa, pele escura, saia
- `mae`: coque, camisa coral, pele media, saia
- `pai`: curto, camisa turquesa, pele media, bigode
- `avo`: vovo, camisa azul, pele media, bigode
- `avó`: vovó, camisa lilas, pele media, óculos, saia
- `professora`: coque, camisa verde, pele clara, óculos, saia
- `prefeito`: cartola, camisa marinho, pele clara, bigode, faixa
- `padeiro`: chef, camisa branco, pele clara, bigode
- `motorista`: quepe, camisa azul, pele escura
- `bebe`: bebe, camisa turquesa, pele clara
- `vizinha`: cacheado, camisa vermelho, pele clara, óculos, saia
- `vizinho`: careca, camisa verde, pele escura
- `palhaco`: cacheado, camisa amarelo, pele clara, nariz de palhaço

Pessoa nova: declare em `"elenco"` no topo do `cenas.json`, por exemplo
`"elenco": { "tio": { "cabelo": "careca", "camisa": "verde", "pele": "clara", "bigode": true } }`.

| campo | valores |
|---|---|
| `cabelo` | bone, coque, careca, vovo, vovó, curto, cacheado, chef, cartola, bebe, quepe |
| `camisa` e `cor` | amarelo, verde, rosa, lilas, azul, coral, vermelho, turquesa, creme, cinza, branco, laranja, marrom, marinho, noite |
| `pele` | clara, media, escura |
| `olhos` | abertos, fechados, felizes, tristes, arregalados, piscada |
| `boca` | sorriso, aberta, o, triste, reta, riso, choro, fala |
| `braco` | baixo, alto, segura, ombros, aponta |
| `tamanho` (pessoa) | pequeno, medio, grande, rosto |
| `tamanho` (objeto) | pequeno, medio, grande, enorme |
| `lugar` | alto-esquerda, alto, alto-direita, esquerda, centro, direita, baixo-esquerda, baixo, baixo-direita |
| `efeito` (item) | pula, treme, gira, flutua, cai, desliza, pulsa |
| `efeito` (cena) | chuva, neve, confete, coracoes |
| `camera` | lenta, parada, aproxima, afasta, treme |
