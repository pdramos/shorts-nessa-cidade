# Como o motor de receitas funciona

Para quem vai **mexer no motor** (acrescentar peça, mudar regra). Quem só faz vídeo não precisa ler: basta o `AGENTS.md`.

## Caminho dos dados

```
roteiro.json ──voz.py──► vo/falaNN.mp3 + narracao.json (tempo de cada palavra) + public/<nome>/narracao.m4a
cenas.json + narracao.json ──plano.ts──► plano (onde e quando cada coisa aparece) + problemas
plano ──Motor.tsx──► vídeo            plano ──conferir.mjs──► relatório em texto + out/<nome>/plano.json
out/<nome>/plano.json ──quadros.mjs──► um jpg por cena ──ver.py──► relatório da visão
```

`src/receita/plano.ts` é a única fonte de posição e de tempo. O motor desenha o que ele calcula e o verificador
imprime o que ele acusa, então o que o texto mede é o que o vídeo mostra. Ele não tem imports nem JSX para o Node
poder ler o `.ts` direto (Node 24).

## Posições (quadro 1080x1920)

- Faixa da legenda: y 1380 a 1560. Topo coberto pela interface do TikTok: y < 110.
- Pessoa: pés em `y = 1325 + 290 × escala`; escalas 0,75 / 1,0 / 1,35; `rosto` = 2,3 com a cabeça em y 880.
  Assim o queixo fica sempre logo acima da faixa da legenda e as pernas atrás dela.
- Colunas: x 230 / 540 / 850 (a pessoa `grande` é empurrada para dentro para o braço não sair).
- Objeto: cabe numa caixa de 380 × 400 (linhas `alto` y 400 e meio y 820) ou 380 × 320 (linha `baixo`, com a base
  em y 1330), vezes 0,6 / 1 / 1,7 / 2,4 conforme o tamanho.
- `sobre`: o objeto pousa na fração `apoio` da altura do objeto de baixo (`meta.ts`), com no máximo 55% da largura dele.
- Câmera: zoom em torno de (540, 960). As medidas são feitas depois do zoom, no quadro de conferência.

## O que o conferir.mjs acusa

| Falha | Limite |
|---|---|
| fora do quadro | mais de 10% da caixa importante para fora |
| na faixa da legenda | mais de 12% da altura da caixa dentro de y 1380–1560 |
| um em cima do outro | mais de 30% da menor caixa (15% quando é pessoa × objeto ou texto) |
| cena curta / longa | menos de 0,7 s / mais de 5,2 s (aviso a partir de 3,8 s) |

Caixa importante: o rosto (pessoa), a peça inteira (objeto), o texto (letreiro e balão). Corpo, cenário e multidão
não contam.

## O que o ver.py pergunta

Uma chamada por pergunta, nunca o checklist inteiro de uma vez (o DeepSeek V4.1 Flash responde "tudo certo" a um
checklist longo; medido em 20/12/2026):

1. descreva a imagem e copie todos os textos → os textos são comparados aqui com os que a receita mandou escrever;
2. para cada peça esperada: "aparece isto ou algo parecido?";
3. cortado pela borda? rosto tapado por objeto? legenda cortada? imagem quebrada?
4. num **recorte só da faixa da legenda**: há olho, placa ou número atrás das letras?

## Regra das 3 tentativas

`out/<nome>/tentativas.json` guarda, por cena, o hash de cada versão reprovada (texto ou visão). Rodar de novo sem
editar não soma. Na 3ª versão reprovada o verificador imprime a cena simples (`cenaSimples` em `plano.ts`); se a
simples reprovar, imprime `PARE`.

## Acrescentar uma peça

1. Uma linha em `OBJETOS` (ou `CENARIOS`) de `src/receita/meta.ts`, com `w`, `h` e a descrição.
2. O desenho em `src/receita/pecas.tsx` (ou `cenarios.tsx`), centrado em (0,0) e dentro da caixa `w × h`.
3. `node scripts/catalogo.mjs` e **olhe** `out/catalogo/*.jpg`: o desenho tem de caber no tracejado vermelho.
4. `npx tsc --noEmit`.

Isto é trabalho para quem enxerga (humano ou modelo com visão). A IA sem visão não deve desenhar peça.
