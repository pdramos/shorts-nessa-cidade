// folha.mjs — tira um quadro de cada cena (no meio e no fim) e monta uma folha de contato para olhar de uma vez.
//   node scripts/folha.mjs Chuva chuva            -> out/folha_Chuva.jpg  (com legenda)
//   node scripts/folha.mjs gatos gatos            -> video de receita: a composicao tem o nome da pasta
// Use para videos 2D (src/videos/<pasta>/cenas.tsx). Imprime a lista de cenas com o segundo em que comecam.
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const [comp = "Chuva", pasta = "chuva", modo = "meio"] = process.argv.slice(2);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const tmp = path.resolve(root, "..", "tmp"); fs.mkdirSync(tmp, { recursive: true }); process.env.TEMP = process.env.TMP = tmp;
const nar = JSON.parse(fs.readFileSync(path.join(root, "src/videos", pasta, "narracao.json"), "utf8"));
const tsx = path.join(root, "src/videos", pasta, "cenas.tsx"), rec = path.join(root, "src/videos", pasta, "cenas.json");
// video feito a mao (cenas.tsx) ou de receita (cenas.json)
const ids = fs.existsSync(tsx) ? [...fs.readFileSync(tsx, "utf8").matchAll(/\{ id: "([^"]+)", t: /g)].map((m) => m[1]) : JSON.parse(fs.readFileSync(rec, "utf8")).cenas.map((c, i) => c.id ?? "cena" + (i + 1));
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts") });
const browserExecutable = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const composition = await selectComposition({ serveUrl, id: comp, browserExecutable, logLevel: "error" });
// descobre os cortes renderizando nada: le do proprio bundle via inputProps nao da; usa uma grade fina de tempo
const N = Number(process.env.QUADROS ?? ids.length * 2), out = path.join(root, "out", "folha_" + comp); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const frames = process.env.FRAMES ? process.env.FRAMES.split(",").map(Number) : Array.from({ length: N }, (_, i) => Math.min(composition.durationInFrames - 1, Math.round(((i + 0.5) / N) * composition.durationInFrames)));
let k = 0;
for (const f of frames) {
  await renderStill({ composition, serveUrl, output: path.join(out, String(k++).padStart(3, "0") + ".jpg"), frame: f, imageFormat: "jpeg", jpegQuality: 80, scale: 0.3, browserExecutable, logLevel: "error" });
}
const cols = Math.min(9, Math.ceil(Math.sqrt(frames.length * 1.8)));
execFileSync("ffmpeg", ["-y", "-v", "error", "-framerate", "1", "-i", path.join(out, "%03d.jpg"), "-vf", `tile=${cols}x${Math.ceil(frames.length / cols)}`, "-frames:v", "1", path.join(root, "out", `folha_${comp}.jpg`)]);
console.log(`${frames.length} quadros (${frames.map((f) => (f / 30).toFixed(1) + "s").join(" ")})\n-> out/folha_${comp}.jpg   | narracao ${nar.total}s, ${ids.length} cenas: ${ids.join(", ")}`);
process.exit(0);
