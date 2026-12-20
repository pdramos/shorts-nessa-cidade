// quadros.mjs — tira um quadro de conferencia de cada cena de um video de receita (chamado por scripts/ver.py).
//   node scripts/quadros.mjs <video> [id-da-cena ...]   -> out/<video>/ver/<n>_<id>.jpg (com legenda, 540x960)
// Precisa de out/<video>/plano.json (gerado por node scripts/conferir.mjs <video>).
import fs from "node:fs"; import path from "node:path";
import { root, lerJson, quadros } from "./_comum.mjs";

const [video, ...so] = process.argv.slice(2);
const arq = path.join(root, "out", video ?? "", "plano.json");
if (!video || !fs.existsSync(arq)) { console.log(`FALHOU: falta out/${video}/plano.json. COMO CORRIGIR: node scripts/conferir.mjs ${video}`); process.exit(1); }
const plano = lerJson(arq);
const cenas = plano.cenas.map((c, k) => ({ ...c, k })).filter((c) => !so.length || so.includes(c.id));
if (!cenas.length) { console.log(`FALHOU: nenhuma cena com id ${so.join(", ")}. Ids: ${plano.cenas.map((c) => c.id).join(", ")}`); process.exit(1); }
const pasta = path.join(root, "out", video, "ver");
if (!so.length) fs.rmSync(pasta, { recursive: true, force: true });
const nomes = cenas.map((c) => `${String(c.k + 1).padStart(2, "0")}_${c.id.replace(/[^a-z0-9áàâãéêíóôõúüç-]/gi, "_")}`);
const arqs = await quadros(video, cenas.map((c) => c.quadro), pasta, { scale: 0.5, nomes });
fs.writeFileSync(path.join(pasta, "lista.json"), JSON.stringify(cenas.map((c, i) => ({ id: c.id, arquivo: arqs[i] })), null, 1));
console.log(`${arqs.length} quadros -> out/${video}/ver/`);
process.exit(0);
