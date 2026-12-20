// conferir.mjs — verificador das CENAS em texto (para quem nao enxerga). Nao abre navegador: e rapido.
//   node scripts/conferir.mjs <video>
// Le src/videos/<video>/cenas.json + narracao.json e acusa, por cena:
//   peca/cenario/expressao que nao existe, palavra de "quando"/"entra" que nao e dita, coisa FORA DO QUADRO,
//   coisa importante DENTRO DA FAIXA DA LEGENDA (y 1380-1560), duas coisas uma em cima da outra, cena curta ou longa demais.
// Cada falha vem com COMO CORRIGIR. Grava out/<video>/plano.json (lido por scripts/ver.py).
import fs from "node:fs"; import path from "node:path";
import { root, lerPlano, contar, imprimirLimite } from "./_comum.mjs";

const video = process.argv[2];
if (!video || video.startsWith("-")) { console.log("uso: node scripts/conferir.mjs <video>     (<video> = pasta em src/videos/)"); process.exit(1); }
const { plano, receita, narracaoVelha, cenaSimples } = await lerPlano(video);
let falhou = 0, avisos = 0;
if (narracaoVelha) { falhou++; console.log(`FALHOU: o roteiro.json mudou depois que a voz foi gerada (narracao.json tem outro texto).\n   COMO CORRIGIR: python scripts/voz.py ${video} --refazer   (ou --fala N para uma fala so)`); }

for (const p of plano.problemas.filter((x) => x.idx < 0 || !plano.cenas.some((c) => c.idx === x.idx))) {
  falhou += p.nivel === "FALHOU"; avisos += p.nivel === "AVISO";
  console.log(`${p.nivel}: ${p.cena === "(arquivo)" ? "" : `cena "${p.cena}" (a ${p.idx + 1}a da lista): `}${p.msg}\n   COMO CORRIGIR: ${p.corrigir}`);
}
const falhas = new Set();
plano.cenas.forEach((c, k) => {
  const ps = plano.problemas.filter((x) => x.idx === c.idx);
  const ruim = ps.some((x) => x.nivel === "FALHOU");
  if (ruim) falhas.add(c.id);
  console.log(`\ncena ${String(k + 1).padStart(2, "0")} "${c.id}"  ${c.t0.toFixed(2)}-${c.t1.toFixed(2)} s (${(c.t1 - c.t0).toFixed(1)} s)  ${ruim ? "FALHOU" : "PASSOU"}`);
  console.log(`   fala ${c.fala}: ${c.falaTexto}`);
  console.log(`   mostra: ${c.descricao}`);
  for (const p of ps) { falhou += p.nivel === "FALHOU"; avisos += p.nivel === "AVISO"; console.log(`   ${p.nivel}: ${p.msg}\n      COMO CORRIGIR: ${p.corrigir}`); }
});

const cenas = plano.cenas.map((c) => ({ id: c.id, idx: c.idx, fala: c.fala, falaTexto: c.falaTexto, t0: c.t0, t1: c.t1, quadro: c.quadro, descricao: c.descricao, textos: c.esperaTextos, itens: c.esperaItens, hash: c.hash, simples: c.simples, titulo: c.titulo, trocaSimples: c.titulo ? null : cenaSimples(receita.cenas[c.idx]) }));
const out = path.join(root, "out", video); fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, "plano.json"), JSON.stringify({ video, total: plano.total, falhou, cenas }, null, 1));
imprimirLimite(contar(video, cenas, falhas));

const dur = plano.total;
if (dur < 40 || dur > 115) { avisos++; console.log(`\nAVISO: o video tem ${dur.toFixed(0)} s; o formato pede de 45 a 110 s.`); }
console.log(`\nRESULTADO DAS CENAS: ${falhou} FALHOU, ${avisos} AVISO em ${plano.cenas.length} cenas (${dur.toFixed(1)} s)`);
if (!falhou) console.log(`Proximo passo: python scripts/ver.py ${video}`);
process.exit(falhou ? 1 : 0);
