// render.mjs — render final de um video de receita.
//   node scripts/render.mjs <video>      -> out/<video>.mp4   (leva alguns minutos)
// Recusa renderizar se o verificador de cenas (scripts/conferir.mjs) ainda tiver FALHOU.
import { renderMedia } from "@remotion/renderer";
import fs from "node:fs"; import path from "node:path";
import { root, lerPlano, abrir, browserExecutable } from "./_comum.mjs";

const video = process.argv[2];
if (!video) { console.log("uso: node scripts/render.mjs <video>"); process.exit(1); }
if (!process.argv.includes("--forcar")) {
  const { plano, narracaoVelha } = await lerPlano(video);
  const f = plano.problemas.filter((p) => p.nivel === "FALHOU").length + (narracaoVelha ? 1 : 0);
  if (f) { console.log(`FALHOU: o verificador de cenas ainda tem ${f} FALHOU. COMO CORRIGIR: node scripts/conferir.mjs ${video}`); process.exit(1); }
}
const { serveUrl, composition } = await abrir(video);
const saida = path.join(root, "out", video + ".mp4"); fs.mkdirSync(path.dirname(saida), { recursive: true });
let ultimo = -1;
await renderMedia({ composition, serveUrl, codec: "h264", crf: 18, outputLocation: saida, browserExecutable, logLevel: "error",
  onProgress: ({ progress }) => { const p = Math.floor(progress * 10); if (p !== ultimo) { ultimo = p; console.log(`render ${p * 10}%`); } } });
console.log(`-> out/${video}.mp4 (${(composition.durationInFrames / composition.fps).toFixed(1)} s)\nProximo passo: python scripts/qa-som.py ${video}`);
process.exit(0);
