# Como fazer um vídeo neste projeto

Este projeto faz shorts verticais (1080x1920) no formato **"Nessa cidade…"**: desenho 2D, um menino narrando,
legenda palavra por palavra. Leia este arquivo inteiro antes de começar. Ele é curto de propósito.

**Você não enxerga a imagem e não ouve o som.** Por isso nunca diga "ficou bom" olhando o código: rode os
verificadores, que respondem em texto. Só o que o verificador mediu conta como conferido.

## O que você escreve

Para um vídeo novo você cria **uma pasta e dois arquivos**. Nada mais.

| Arquivo | O que é |
|---|---|
| `src/videos/<nome>/roteiro.json` | as falas, na ordem |
| `src/videos/<nome>/cenas.json` | para cada trecho de fala, qual desenho pronto aparece |

`<nome>`: uma palavra em minúsculas, sem espaço e sem acento (ex.: `gatos`).

Você **não** escreve SVG, TSX nem TypeScript, e **não** edita `src/receita/`, `src/videos/chuva/` nem `scripts/`.
Todos os desenhos já existem: a lista está em [`PECAS.md`](PECAS.md). O vídeo-modelo é `src/videos/gatos/`.

## Passo a passo (nesta ordem; só avance com `0 FALHOU`)

```powershell
python scripts/voz.py <nome>          # 1. gera a voz (o app VoiceStudio precisa estar aberto)
python scripts/qa-som.py <nome>       # 2. confere o som da narração
node scripts/conferir.mjs <nome>      # 3. confere as cenas, em texto (rápido; rode a cada mudança)
python scripts/ver.py <nome>          # 4. um modelo de visão olha um quadro de cada cena (2 min)
node scripts/render.mjs <nome>        # 5. gera out/<nome>.mp4 (alguns minutos)
python scripts/qa-som.py <nome>       # 6. confere o som do mp4
```

Escreva o `roteiro.json` antes do passo 1 e o `cenas.json` antes do passo 3 (ele usa os tempos da voz).
Cada verificador termina com uma linha `RESULTADO …`. Cada `FALHOU` vem com `COMO CORRIGIR`: faça exatamente o
que está escrito ali, rode de novo, e só então passe ao próximo passo.

## 1. roteiro.json

```json
{ "falas": [
  "Nessa cidade, toda vez que alguém mente, aparece um gato.",
  "E não tem como esconder. Mentiu, miau.",
  "O meu pai falou que já tava chegando. Apareceram três gatos no sofá."
] }
```

- A fala 0 começa com **"Nessa cidade, "** e diz uma regra impossível.
- Quem narra é um menino, em 1ª pessoa: "o meu pai", "a minha professora", "aí eu…".
- Ordem da história: a regra → 3 ou 4 consequências engraçadas no dia a dia → um problema → uma virada no fim.
- 12 a 18 falas, cada uma com 5 a 16 palavras. Total entre 45 e 110 segundos (o passo 3 diz quanto deu).
- Escreva como se fala: "pra", "tá", "aí", "só que". Frase curta. Nada de palavra difícil.
- Cada fala precisa poder virar desenho com as peças do `PECAS.md`. Se não dá para desenhar, reescreva a fala.
- Quatro roteiros prontos para se inspirar: `exemplos/roteiros/`. Não copie; invente outra regra.

## 2. cenas.json

Uma **cena** é um desenho parado na tela por 1,5 a 3 segundos. Ela começa numa fala (`"fala": 3`) ou numa palavra
dessa fala (`"quando": "gato"`) e dura até a cena seguinte começar. Faça de 1 a 3 cenas por fala.

```json
{ "cenas": [
  { "fala": 0, "titulo": true },
  { "fala": 0, "quando": "toda", "cenario": "praca", "itens": [
    { "peca": "pessoa", "quem": "menino", "lugar": "direita", "tamanho": "grande", "boca": "fala" },
    { "peca": "gato", "lugar": "baixo", "tamanho": "pequeno", "entra": "aparece", "efeito": "cai" }
  ] },
  { "fala": 1, "cenario": "liso", "itens": [
    { "peca": "gato", "lugar": "baixo", "tamanho": "grande", "efeito": "pula" }
  ], "letreiro": { "texto": "MIAU!", "lugar": "alto", "entra": "miau" } }
] }
```

As duas primeiras cenas são sempre assim: `{ "fala": 0, "titulo": true }` e depois
`{ "fala": 0, "quando": "<terceira palavra da fala 0>", … }`.

### Campos da cena

| Campo | Valores |
|---|---|
| `fala` | número da fala no roteiro (a primeira é 0) |
| `quando` | começo de uma palavra dessa fala, em minúsculas (`"gato"`). Sem `quando`, a cena começa junto com a fala |
| `cenario` | um nome da lista de cenários do `PECAS.md` (`praca`, `rua`, `sala`, `escola`, `liso`…) |
| `clima` | `dia` (padrão), `tarde`, `noite`, `nublado` |
| `itens` | lista de pessoas e objetos (abaixo). O último da lista fica na frente |
| `letreiro` | grito curto desenhado, até 16 letras: `{ "texto": "HA HA", "lugar": "alto-direita", "entra": "rir" }` |
| `balao` | balão de fala, até 6 palavras curtas: `{ "texto": "foi você?", "lugar": "esquerda", "entra": "foi" }` (`lugar` = de que lado está quem fala) |
| `multidao` | gente ao fundo: `{ "boca": "riso" }` ou `{ "costas": true }` |
| `efeito` | `chuva`, `neve`, `confete`, `coracoes` (com `"efeitoQuando": "<palavra>"` para começar numa palavra) |
| `camera` | `lenta` (padrão), `parada`, `aproxima`, `afasta`, `treme` |

### Campos de um item

| Campo | Valores |
|---|---|
| `peca` | `"pessoa"` ou o nome de um objeto do `PECAS.md` (`gato`, `sofa`, `placa`…) |
| `quem` | só pessoa: nome do elenco (`menino`, `mae`, `pai`, `avo`, `avó`, `professora`, `prefeito`…) |
| `lugar` | `esquerda`, `centro`, `direita`; objetos aceitam também `alto-…` e `baixo-…` (`baixo` = no chão) |
| `tamanho` | pessoa: `pequeno`, `medio`, `grande`, `rosto` (close). Objeto: `pequeno`, `medio`, `grande`, `enorme` |
| `olhos`, `boca`, `braco`, `choro` | expressão da pessoa (valores no `PECAS.md`). `choro`: `true` |
| `muda` | a expressão muda numa palavra: `"muda": { "quando": "aparece", "olhos": "arregalados", "boca": "o" }` |
| `segura` | a pessoa segura um objeto pequeno: `"segura": "celular"` |
| `sobre` | o objeto fica em cima de outro da mesma cena: `{ "peca": "gato", "sobre": "sofa" }` |
| `entra` | o item só aparece quando esta palavra é dita |
| `efeito` | `pula`, `treme`, `gira`, `flutua`, `cai`, `desliza`, `pulsa` |
| `cor`, `texto`, `titulo`, `de`, `ate` | só nas peças que aceitam (coluna "campos extras" do `PECAS.md`) |
| `vira` | `true` = pessoa olhando para a esquerda |

Não use `x`, `y` nem `escala`. Eles existem, mas é com eles que as coisas saem do quadro.

### Cenas que sempre funcionam (copie e troque os nomes)

```json
{ "fala": 4, "cenario": "praca", "itens": [ { "peca": "pessoa", "quem": "prefeito", "tamanho": "rosto", "olhos": "arregalados", "boca": "reta" } ] }
```
Close do rosto: para reação, susto, choro, fala importante.

```json
{ "fala": 2, "cenario": "rua", "itens": [ { "peca": "pessoa", "quem": "pai", "lugar": "centro", "tamanho": "grande", "boca": "fala", "segura": "celular" } ], "balao": { "texto": "já tô chegando!", "lugar": "centro" } }
```
Uma pessoa falando, com balão.

```json
{ "fala": 8, "cenario": "rua", "itens": [
  { "peca": "pessoa", "quem": "vizinha", "lugar": "esquerda", "tamanho": "grande", "boca": "fala" },
  { "peca": "pessoa", "quem": "menino", "lugar": "direita", "tamanho": "medio", "olhos": "arregalados", "vira": true } ] }
```
Duas pessoas: uma em cada lado, nunca as duas no mesmo `lugar`.

```json
{ "fala": 2, "quando": "apareceram", "cenario": "sala", "itens": [
  { "peca": "sofa", "lugar": "baixo", "tamanho": "grande" },
  { "peca": "gato", "sobre": "sofa", "lugar": "esquerda", "tamanho": "pequeno", "entra": "três", "efeito": "cai" } ] }
```
Um objeto em cima de outro.

```json
{ "fala": 4, "quando": "tem", "cenario": "praca", "itens": [ { "peca": "placa", "lugar": "alto", "tamanho": "grande", "titulo": "GATOS", "de": 0, "ate": 2000 } ] }
```
Número grande: placa com contador (`de`/`ate`) ou com `"texto"`.

## Regras curtas

1. **Uma ideia por cena.** No máximo 3 itens. Ex.: fala "apareceram três gatos no sofá" → sofá + 3 gatos, sem gente.
2. **A cena mostra o que a fala acabou de dizer.** Fala "a minha avó olhou pro bolo" → avó + bolo, não a praça vazia.
3. **Troque o desenho a cada fala**, e no meio das falas compridas com `quando`. Cena com mais de 5 s reprova.
4. **A mesma pessoa é sempre o mesmo `quem`.** O narrador é `menino` do começo ao fim.
5. **Reação = mesma pessoa, tamanho `rosto`**, na cena seguinte. Ex.: cena do susto → close com `"olhos": "arregalados"`.
6. **Texto desenhado é curto.** `letreiro` até 16 letras, `balao` até 6 palavras, placa até 12 letras. A frase inteira já está na legenda.
7. **Palavra de `quando`/`entra`/`muda` tem que estar na fala**, escrita como no roteiro, com acento. Se o verificador disser que não achou, ele lista as palavras: escolha uma da lista.
8. **Nome que não está no `PECAS.md` não existe.** Não invente peça, cenário, cor nem expressão. Precisa de algo que não há? Use a peça mais parecida ou mude a fala.
9. **Não conserte no escuro.** Mudou o `cenas.json` → `node scripts/conferir.mjs <nome>` antes de qualquer outra coisa.
10. **Uma correção por vez.** Corrija só o que o `COMO CORRIGIR` mandou, rode de novo, e só depois mexa em outra cena.

## Regra das 3 tentativas

Os verificadores contam quantas **versões diferentes** de cada cena foram reprovadas.

- Na 3ª reprovação da mesma cena aparece `LIMITE` com uma cena simples já pronta (fundo liso + uma coisa só).
  **Apague a sua cena e cole a que ele mostrou.** Não tente uma 4ª versão.
- Se a cena simples também reprovar, aparece `PARE`. Pare e escreva ao humano o que o verificador disse.
- Vale o mesmo para a voz: se uma fala continua com aviso depois de 2 sementes diferentes
  (`--semente 21`, depois `--semente 33`), reescreva a fala com palavras mais simples.

Um vídeo com duas cenas simples e tudo conferido vale mais que um vídeo travado na cena perfeita.

## Voz e som

- A voz vem do app **VoiceStudio** (`http://localhost:3900`), que precisa estar aberto. Se o `voz.py` disser que
  ele não respondeu, peça ao humano para abrir o app. Não troque por outro gerador de voz. Não clique em janelas.
- `python scripts/voz.py <nome>` gera só as falas que faltam. Mudou o texto de uma fala →
  `python scripts/voz.py <nome> --fala 6`. Depois disso os tempos mudam: rode `conferir.mjs` de novo.
- Avisos do `voz.py`:
  - `CONFIRA: nao reconhecidas: X` — compare a linha `ouvido:` com o texto. Palavra faltando ou trocada →
    `python scripts/voz.py <nome> --fala N --semente 21`. Só grafia diferente ("tava" ouvido como "estava",
    onomatopeia como "miau") → pode seguir, e avise o humano no relatório.
  - `RITMO ESTRANHO` → gere a fala de novo com outra semente.
- A voz clonada (`voz_ref/referencia.wav`) e a música (`public/chuva/musica.m4a`) são de um criador que autorizou
  **só o dono deste projeto**. Não troque esses arquivos, não use voz nem música de mais ninguém, e não publique nada.

## O que dizer ao humano no fim

Cole as três linhas `RESULTADO` (som, cenas, visão) e o caminho do mp4. Depois liste o que **não foi conferido**:
você não ouviu a voz e não viu o vídeo; o modelo de visão olha um quadro por cena e erra às vezes. Peça para ele
assistir `out/<nome>.mp4` com som antes de publicar.

## Não faça

- Não faça `git commit` nem `git push` sem o humano pedir. Não leia nem escreva `.env`.
- Não edite `src/receita/`, `src/videos/chuva/`, `src/videos/acougue/`, `scripts/` nem `PECAS.md`
  (ele é gerado por `node scripts/catalogo.mjs --texto`).
- Não use `Set-Content`/`Out-File` do PowerShell para gravar arquivos: estragam os acentos. Use a ferramenta de edição.

Mais detalhes, só se precisar: [`docs/como-funciona.md`](docs/como-funciona.md) (motor e verificadores),
[`docs/3d-acougue-e-voz.md`](docs/3d-acougue-e-voz.md) (vídeo 3D antigo e histórico da voz).
