# Como trabalhar neste projeto (shorts animados com Remotion)

Este projeto faz shorts verticais 1080x1920 no estilo da skill `lab/claude-animated-shorts`
(personagens 2D em cartões dentro de um cenário 3D). O vídeo que funciona fica em `src/videos/acougue/`.

## O formato que o humano quer: 2D "Nessa cidade…" (`src/videos/chuva/`)

Em 20/12/2026 o humano definiu o objetivo final: os vídeos de https://www.tiktok.com/@tramasquegrudam.
O 3D do açougue **não** é mais o alvo. Para vídeo novo, copie `src/videos/chuva/`, não `acougue/`.

O que a referência tem (medido num vídeo dela) e o nosso precisa ter:

- **História:** começa com "Nessa cidade, <regra impossível>." Narrador em 1ª pessoa (um menino), fala do dia
  a dia ("a minha professora", "o meu avô"), mostra 3 ou 4 consequências engraçadas da regra, um problema,
  e uma virada no fim. Frases curtas, jeito de fala ("pra", "aí", "só que"). 45 a 110 s.
- **Voz:** clone do VoiceStudio (seção "De onde vem a voz"), ~170 palavras/min, pausas de ~0,3 s.
- **Imagem:** desenho 2D chapado, contorno azul-marinho grosso, cores pastel, olhos azuis grandes. Um desenho
  novo a cada 1,5 a 3 s, sempre mostrando o que a frase acabou de dizer. Cartão "Nessa cidade…" no 1º segundo.
- **Legenda:** 2 ou 3 palavras por vez, Poppins 800, branca com a palavra falada em amarelo.
- **Som:** música baixa contínua, ~15 dB abaixo da voz.

Arquivos de um vídeo 2D:

| Arquivo | Para quê |
|---|---|
| `roteiro.json` | as falas, uma por linha. É a única fonte do texto (voz e legenda saem daqui). |
| `narracao.json` | gerado por `scripts/voz.py`: início/fim de cada fala e de cada palavra. Não edite à mão. |
| `tempo.ts` | `fala(i)` e `palavra(i, "prefixo", n)` devolvem o segundo em que aquilo é dito. |
| `arte.tsx` | os desenhos: `Pessoa`, `Cidade`, `Sala`, `Nuvem`, `Chuva`, `GuardaChuva`, `Sol`, `Balao`, `Texto`… |
| `cenas.tsx` | a lista `LISTA` de cenas: `{ id, t, cam?, draw(lf, k, n) }`. |
| `Video.tsx` | composição: câmera, legenda, narração e música. Raramente precisa mexer. |

Passo a passo:

```powershell
python scripts/voz.py chuva --refazer     # gera a voz; imprime avisos por fala
python scripts/qa-som.py chuva            # som da narração (e do out/chuva.mp4, se existir)
npx tsc --noEmit
node scripts/folha.mjs Chuva chuva        # out/folha_Chuva.jpg: um quadro de cada trecho, para o humano olhar
python scripts/qa-som.py chuva            # de novo, depois do render final
```

Render final: o comando da seção "Windows" trocando `Acougue out/video.mp4` por `Chuva out/chuva.mp4`
(sem `--gl=angle`, que só o 3D precisa).

Regras que evitam os erros já cometidos:

- **Nunca use número de frame fixo numa cena.** `t` de cada cena é `fala(i)` ou `palavra(i, "…")`; dentro de
  `draw`, `lf` é o frame contado do início da cena e `k(palavra(i, "…"))` dá o frame local em que a palavra
  é dita. Assim, regerar a voz não desmonta a animação. Se você mudar uma palavra do roteiro que uma cena usa,
  `palavra()` dá erro com o nome da fala: corrija a cena.
- **Faixa da legenda:** y de 1380 a 1560 (quadro 1080x1920). Não ponha rosto, placa ou número importante aí.
- **Uma ideia por cena**, grande e no centro. Rosto em close: use `Rosto` com `s` de 2 a 2,5.
- **Elenco fixo** (`MENINO`, `VO`, `VOVO`, `POVO` em `cenas.tsx`): a mesma pessoa tem sempre a mesma roupa e
  cabelo. Expressão muda por `olhos`, `boca`, `choro`, `braco`.
- **Voz: a mesma semente dá o mesmo áudio.** Para consertar uma fala ruim: `python scripts/voz.py chuva --fala 6
  --semente 21`. O script avisa `CONFIRA` (palavra não reconhecida; compare o "ouvido" com o texto: número por
  extenso ou uma letra diferente é normal, palavra faltando não é) e `RITMO ESTRANHO`.
- **Música:** `public/<video>/musica.m4a`. A atual é a trilha do vídeo-modelo, separada com
  `python -m demucs --two-stems vocals` (o humano obteve autorização do criador em 20/12/2026). Não use música
  de mais ninguém sem o humano dizer que pode. Volume em `Video.tsx`; o `qa-som.py` acusa se passar do ponto.
- Você não vê a folha de quadros nem ouve o vídeo: peça ao humano para olhar `out/folha_<Comp>.jpg` e ouvir
  a narração antes do render final. Diga "não conferido" para o que só ele pode julgar.

## Vídeo 3D do açougue — Regra nº 1: você não enxerga a imagem, então meça

Se você é um modelo sem visão, abrir um PNG não te diz nada. Nunca conclua "o personagem aparece" ou
"é bug de renderização" olhando nomes de arquivo ou supondo. Use o verificador, que devolve texto:

```powershell
node scripts/qa.mjs            # confere frames-chave de todos os planos
node scripts/qa.mjs 348,918    # confere só esses frames
```

Ele escreve `out/qa/RELATORIO.txt`. Para cada frame diz onde a câmera está, quanto de cada personagem
aparece, o nome do objeto que o esconde, o tamanho dele na tela e se foi pintado de fato (compara o frame
com e sem elenco). Cada falha vem com "COMO CORRIGIR".

Você também não ouve. O som tem o seu próprio verificador:

```powershell
node scripts/qa-audio.mjs      # confere a narração e, se existir, out/video.mp4
```

Ele mede o volume de cada fala no trecho em que ela deveria tocar e compara com o clipe da fala. Acusa
fala muda, fala empilhada em cima de outra e duração errada.

- O trabalho só está pronto com `0 FALHOU` nos dois verificadores. Cole as linhas `RESULTADO` na resposta.
- Rode `qa-audio.mjs` depois de gerar a narração e de novo depois do render final, no `out/video.mp4`.
- Rode depois de cada mudança em `story.ts`, `cast.ts` ou `world.ts`, não só no fim.
- `out/qa/folha.jpg` é para o humano olhar. Peça para ele conferir o que o texto não mede: se está bonito,
  se a expressão combina, se o enquadramento agrada.

## Quando um personagem "some": ordem de investigação

O sumiço de 20/12/2026 foi tratado como bug de material/camada/post durante horas. Era a câmera dentro do
balcão. Por isso a ordem é sempre da causa mais provável para a menos provável:

1. **Câmera.** O relatório diz `a CAMERA esta DENTRO do objeto`, `imagem CHAPADA` ou `GIGANTE na tela`?
   Então a câmera está no lugar errado. Corrija em `CAMS` (`story.ts`).
2. **Algo na frente.** `escondido por: balcao 68%` quer dizer que o balcão tapa o personagem. Compare as
   alturas e mude o personagem de lugar, suba a câmera ou abaixe o objeto.
3. **Fora do quadro.** `FORA_DO_QUADRO`: aponte o `look` da câmera para a cabeça dele ou afaste a câmera.
4. **Ninguém no palco.** `nenhum personagem neste frame`: veja `stage()` em `cast.ts` (beat e linha).
5. **Só então o render.** `deveria aparecer mas NAO FOI PINTADO` é o único caso em que vale mexer em
   material, camada `NOINK`, textura ou post-processing.

Uma hipótese por vez. Se a tentativa não mudou o resultado do verificador, desfaça-a antes da próxima:
tentativas empilhadas (escala, material, yaw, culling) viram bugs novos e escondem a causa.

## Fatos deste cenário que já causaram erro

- **Frame local.** Dentro de `CAMS`, `f` é o frame dentro do plano (0 = primeiro frame do plano). `camAt` já
  converte. `pushK(f, f0, rate)` aproxima a câmera um pouco por frame a partir de `f0`; com o frame do vídeo
  inteiro (ex.: 1477) a câmera atravessa o cenário. Para começar um movimento numa fala, use `L(i)`.
- **Alturas.** Adulto 1,68 m, criança 1,30 m, tampo do balcão 0,99 m. Quem fica atrás do balcão (z < 0)
  aparece do peito para cima; a criança atrás do balcão some inteira, por isso fica na frente (z > 0).
- **Quadro vertical é estreito.** Largura visível = `2 × distância × tan(fov/2) × 9/16`. A 4,9 m com fov 50
  cabem só 2,5 m. Dois personagens no mesmo plano precisam ficar a menos de ~1,3 m um do outro.
- **Não mude `SU`, material do `Actor` nem camadas para arrumar enquadramento.** Enquadramento se arruma
  na câmera, na posição ou no `scale` do personagem.
- **Personagens se desenham com `bodyFront`** (de `toon.ts`: expressões, piscada, braço levantado, roupas).
  Não desenhe corpos com `poly()` na mão; só acrescente acessórios por cima, como o chapéu e o telefone
  em `cast.ts`. As expressões válidas estão no tipo `Expr` de `toon.ts`.
- **Figurante.** Personagem que pode ficar cortado ou fora do quadro leva `{ bg: true }` em `add(...)`;
  sem isso o verificador exige o rosto dele visível.
- **Bibliotecas da skill** (`toon.ts`, `ink.ts`, `lensblur.ts`, `grade.ts`, `lights.ts`, `shade.ts`,
  `paint.ts`, `cardshade.ts`) são cópias do template. Não edite; se precisar comparar, o original está em
  `lab/claude-animated-shorts/templates/bridge/`.
- **Todo objeto novo do cenário precisa de `name`** (use o `mk("nome", ...)` de `world.ts`), senão o
  verificador não consegue dizer o que está tapando.

## Áudio

- Em 20/12/2026 o vídeo saiu com todas as falas tocando juntas nos primeiros 4 segundos e mudo no resto.
  O `tts_acougue.py` atrasava cada fala só pelo intervalo de 0,18 s em vez do início absoluto dela. Ninguém
  mediu o arquivo; "o áudio existe e tem 59 s" não prova nada, porque silêncio também tem duração.
- Ao juntar clipes numa faixa só, cada clipe é atrasado pelo seu início absoluto na linha do tempo
  (`adelay` com `starts[i]`), nunca pelo espaço até o clipe anterior.
- `tts_acougue.py` não refaz vozes que já existem em `vo/` (use `--refazer` para forçar). Ele remonta
  `narracao.m4a` e copia para `public/acougue/`, que é de onde o Remotion lê.

### De onde vem a voz: VoiceStudio

A voz é gerada pelo **VoiceStudio**, um app que roda neste PC e atende em `http://localhost:3900`. Não use
`edge-tts` (voz de leitor de tela; o humano rejeitou em 20/12/2026).

- O app precisa estar **aberto**. Teste com `curl http://localhost:3900/health`: tem que responder
  `"status":"ok"`. Sem resposta = app fechado: peça ao humano para abrir. `"starting"` = espere e tente de
  novo (a primeira partida leva minutos). Nunca troque para outro gerador por conta própria.
- Use o app só por código (essa API). Não tente clicar na janela dele.
- Comandos, sempre a partir de `shorts/projeto`:

```powershell
python src/videos/acougue/tts_acougue.py              # só remonta a narração com as falas que já existem
python src/videos/acougue/tts_acougue.py --refazer    # gera as 14 falas de novo, mesma voz
python src/videos/acougue/tts_acougue.py --nova-voz   # recarrega a referência (voz_ref/referencia.wav) e gera as falas
```

- A voz **clona um áudio de referência**: `src/videos/acougue/voz_ref/referencia.wav` (5 s da narração do
  vídeo-modelo de @tramasquegrudam; o humano obteve autorização do criador em 20/12/2026). O timbre e o jeito
  de falar (entonação, ritmo, pausas) vêm desse áudio. Não troque esse arquivo por conta própria e não clone
  a voz de mais ninguém sem o humano dizer que tem autorização.
- Por que clone e não voz "desenhada": a voz criada por descrição (`VOZ` + `SEMENTE`) sai num tom só (medido:
  9 semitons de variação, contra 20 da referência) e o humano rejeitou como robótica. O clone mediu 22.
  Regra: **referência falada de forma chapada = clone chapado**.
- Para trocar de voz (só a pedido do humano): outro WAV de 3 a 10 s, sem música, em `REF_ARQUIVO`; em
  `REF_TEXT` exatamente o que é dito nele; rode com `--nova-voz`. Se o áudio tem música, separe a voz antes
  (`python -m demucs --two-stems vocals arquivo.wav`).
- Como funciona, para não quebrar: todas as 14 falas clonam a mesma referência (`POST /generate` com
  `ref_audio` + `ref_text`). Se cada fala for gerada solta com `voice: "default"`, cada uma sai com uma voz
  diferente.
- Roteiro escrito como fala rende mais: frases curtas, primeira pessoa, "pra" em vez de "para". Texto com cara
  de redação deixa qualquer voz dura.
- Dá para conferir as palavras sem ouvir: transcreva `public/acougue/narracao.m4a` com `faster_whisper`
  (modelo `small`, `language="pt"`) e compare com `LINES`. Diferença de uma letra costuma ser erro do
  transcritor; palavra faltando ou trocada é erro da voz: gere a fala de novo.
- Erros conhecidos da API:
  - HTTP 429 "GPU pool saturated": há outra geração na fila. Espere 10 s e repita; não dispare em paralelo.
  - "needs an installed speech-to-text model": você usou um perfil salvo do app (`voice: "<nome>"`) ou mandou
    `ref_audio` sem `ref_text`. Mande sempre o `ref_text` exato do áudio de referência.
  - "clone_ref_too_long": a referência tem que ter de 3 a 10 s.
- O texto das falas existe em dois lugares: `LINES` do `tts_acougue.py` (o que é falado) e `LINES` do
  `story.ts` (o que vira legenda). Mudou um, mude o outro igual, na mesma ordem.
- Depois de gerar, as durações mudam (`tts_manifest.json`) e com elas todos os frames: rode `node scripts/qa.mjs`
  e `node scripts/qa-audio.mjs` antes de renderizar. Se a narração passar de 59,5 s o script avisa.
- Você não ouve. Os verificadores provam que cada fala está no lugar e no volume certo, não que a voz está
  boa nem que as palavras saíram certas. Depois de trocar a voz, peça ao humano para ouvir
  `public/acougue/narracao.m4a` **antes** do render final.
- Os pesos do modelo padrão (OmniVoice) são de uso não comercial. Avise o humano se ele falar em monetizar.
- Se mudar o texto ou a ordem das falas, as durações mudam: rode o script, depois os dois verificadores.
- Volume médio do arquivo inteiro não serve de teste. Meça por trecho, como o `qa-audio.mjs` faz.

## Windows

- Escreva arquivos com a ferramenta de escrita/edição. `Set-Content` e `Out-File` do PowerShell estragam os
  acentos dos `.ts`. Se um arquivo aparecer com `Ã`, ele já foi estragado: restaure, não continue por cima.
- Depois de editar, rode `npx tsc --noEmit`. Zero erros antes de renderizar.
- O Remotion copia `public/` para a pasta temporária a cada empacotamento. `scripts/qa.mjs` já manda isso
  para `lab/shorts/tmp`; no render final defina `TEMP` e `TMP` para essa pasta.
- Render final (uns minutos):

```powershell
$env:TEMP="C:\Users\pedro\Documents\Default Project\lab\shorts\tmp"; $env:TMP=$env:TEMP; npx remotion render src/index.ts Acougue out/video.mp4 --codec h264 --crf 18 --gl=angle --browser-executable="C:/Program Files/Google/Chrome/Application/chrome.exe"
```

## Fazer um vídeo novo

1. Copie `src/videos/acougue/` para `src/videos/<nome>/` e registre a composição em `src/Root.tsx`.
   Comece desta pasta, não de `templates/bridge`: ela já tem o verificador ligado.
2. Roteiro em `LINES` (`story.ts`), uma fala por linha com o seu `beat`. Gere as vozes com o VoiceStudio
   (`tts_acougue.py --nova-voz`, com o texto novo em `LINES` e `REF_TEXT` do script; ver "De onde vem a voz")
   antes de mexer em câmera: a duração real das falas define todos os frames.
3. Cenário em `world.ts`. Anote no topo de `story.ts` as medidas (altura de móveis, onde cada um fica).
4. `stage()` em `cast.ts`: quem aparece em cada fala, com qual expressão.
5. Câmeras em `CAMS`, um corte por fala ou a cada duas. Rode `node scripts/qa.mjs` até `0 FALHOU`.
6. Rode `node scripts/qa-audio.mjs` na narração até `0 FALHOU`.
7. Peça ao humano para olhar `out/qa/folha.jpg`. Só depois faça o render final.
8. Depois do render, rode `node scripts/qa-audio.mjs` de novo e peça ao humano para assistir com som.

## Ao relatar

Diga o que o verificador mediu, não o que você acha. "Verificado" só vale com a saída do comando junto,
e só para o que o comando mede: imagem conferida não quer dizer som conferido.
Se não rodou, escreva "não conferido".
