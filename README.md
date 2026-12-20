# Shorts "Nessa cidade…"

Fábrica de shorts verticais (1080x1920, TikTok) em desenho 2D, feita para uma IA **fraca, sem visão e sem
audição** (opencode + DeepSeek) produzir um vídeo sozinha, do roteiro ao mp4.

A IA escreve só dois arquivos JSON (as falas e uma "receita" de cenas com peças prontas). O resto é automático:
a voz, a legenda palavra por palavra, a animação e três verificadores que respondem em texto.

> **Repositório privado.** A voz clonada (`voz_ref/referencia.wav`) e a música (`public/chuva/musica.m4a`) vêm de
> um criador que autorizou o uso só pelo dono deste projeto. Não torne o repositório público nem reutilize esses
> dois arquivos em outro lugar. Os pesos do modelo de voz padrão do VoiceStudio (OmniVoice) são de uso não comercial.

## Como pedir um vídeo à IA

Abra o opencode nesta pasta e peça, por exemplo:

> Leia o AGENTS.md e faça um vídeo novo chamado `balao`. Ideia: nessa cidade, todo segredo vira um balão em cima
> da cabeça. Siga o passo a passo até o render e me mostre as linhas RESULTADO.

Antes, abra o app **VoiceStudio** e deixe-o aberto. No fim, assista `out/<nome>.mp4` com som: é a única conferência
que nenhum verificador faz.

## O que precisa estar instalado

- Node 24 ou mais novo (os scripts leem arquivos `.ts` direto) e `npm install` nesta pasta
- Python 3.12 com `faster-whisper` e `soundfile` (`pip install faster-whisper soundfile`)
- `ffmpeg` e `ffprobe` no PATH; Google Chrome
- VoiceStudio aberto, atendendo em `http://localhost:3900`
- Uma chave de um modelo com visão. Por padrão o `scripts/ver.py` usa a chave que o opencode já tem
  (River AI, modelo `deepseek-ai/DeepSeek-V4.1-Flash`). Para usar outra, copie `.env.example` para `.env`.
  `python scripts/ver.py --teste` diz se está funcionando.

## Os comandos

| Comando | O que faz |
|---|---|
| `python scripts/voz.py <nome>` | gera a narração com a voz clonada e o tempo de cada palavra |
| `python scripts/qa-som.py <nome>` | mede o som fala por fala (muda, fora do lugar, música alta) |
| `node scripts/conferir.mjs <nome>` | confere a receita: nome que não existe, coisa fora do quadro, coisa na faixa da legenda, coisas uma em cima da outra, cena curta ou longa demais |
| `python scripts/ver.py <nome>` | manda um quadro de cada cena ao modelo de visão e devolve PASSOU/FALHOU com a correção |
| `node scripts/render.mjs <nome>` | render final em `out/<nome>.mp4` |
| `node scripts/catalogo.mjs` | regenera `PECAS.md` e as folhas de imagem de todas as peças em `out/catalogo/` |
| `node scripts/folha.mjs <nome> <nome>` | folha de quadros do vídeo inteiro, para um humano olhar |

## O que tem aqui

```
AGENTS.md              as regras que a IA lê (curtas, com exemplo)
PECAS.md               lista das peças prontas: 16 cenários, 44 objetos, 14 pessoas
exemplos/roteiros/     4 roteiros de exemplo no formato
src/receita/           o motor: meta.ts (lista de peças), plano.ts (posições e regras), pecas.tsx e
                       cenarios.tsx (desenhos), Motor.tsx (animação, legenda, som)
src/videos/gatos/      vídeo-modelo feito só com receita (roteiro.json + cenas.json)
src/videos/chuva/      vídeo 2D feito à mão (cenas.tsx); é de onde vem o traço e a Pessoa
src/videos/acougue/    vídeo 3D antigo (não é mais o alvo)
scripts/               voz, verificadores e render
voz_ref/               áudio de referência da voz clonada
docs/                  como o motor funciona; documentação do vídeo 3D e histórico da voz
```

Uma pasta em `src/videos/` que tenha `cenas.json` e `narracao.json` vira sozinha uma composição do Remotion com o
nome da pasta. Não é preciso registrar nada.

## O que foi medido (20/12/2026)

- Vídeo de prova `gatos` (44 s, 24 cenas) feito só com receita: som 0 FALHOU, cenas 0 FALHOU, visão 0 FALHOU.
- Defeitos plantados de propósito no `gatos` (rosto meio fora do quadro, placa cortada na frente de um rosto, rosto
  atrás da legenda): o `conferir.mjs` reprovou os três e o `ver.py` reprovou os três.
- Nas 24 cenas boas o `ver.py` não acusou nenhum defeito (antes de separar as perguntas, acusava 5 falsos).

## Limites conhecidos

- O modelo de visão olha **um quadro por cena**, não o movimento, e pode errar. O `conferir.mjs` é a medida exata
  para posição; a visão é a segunda opinião.
- Ninguém automático julga se a piada funciona, se a voz está natural ou se a música combina.
- As pessoas só ficam em pé, de frente ou de costas. Não há sentar, andar de lado nem segurar com as duas mãos.
- Peça que não existe não pode ser inventada pela IA. Peça nova = uma linha em `src/receita/meta.ts` e um desenho em
  `src/receita/pecas.tsx`, conferidos com `node scripts/catalogo.mjs` (olhando as imagens).
