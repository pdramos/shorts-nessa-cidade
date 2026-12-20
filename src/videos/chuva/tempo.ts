// tempo.ts — a linha do tempo vem da narracao (narracao.json, gerado por scripts/voz.py). Nada de frame fixo:
// cada corte e marcado por uma FALA ou por uma PALAVRA dela, entao regerar a voz nao quebra a animacao.
import nar from "./narracao.json";

export const FPS = 30, W = 1080, H = 1920;
export const FALAS = nar.falas;
export const TOTAL_S = nar.total;
export const TOTAL = Math.ceil(nar.total * FPS);

const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9áàâãéêíóôõúüç]/g, "");

/** Segundo em que a fala i comeca. */
export const fala = (i: number) => FALAS[i].a;
/** Segundo em que comeca a n-esima palavra da fala i que comeca com `prefixo` (sem acento nao: escreva como no roteiro). */
export const palavra = (i: number, prefixo: string, n = 0): number => {
  const hits = FALAS[i].words.filter((w) => norm(w.w).startsWith(norm(prefixo)));
  if (!hits[n]) throw new Error(`tempo.ts: a fala ${i} ("${FALAS[i].text}") nao tem a palavra "${prefixo}" (ocorrencia ${n})`);
  return hits[n].a;
};
