// scripts/qa.mjs — VERIFICADOR DE PLANOS EM TEXTO (para quem nao consegue olhar a imagem).
//
//   node scripts/qa.mjs                 -> confere frames-chave de TODOS os planos da composicao "Acougue"
//   node scripts/qa.mjs 348,918         -> confere so esses frames
//   node scripts/qa.mjs all Outra       -> outra composicao (precisa imprimir QAINFO/QA como o Short.tsx)
//
// Para cada frame ele renderiza 2 stills (com e sem elenco), le o diagnostico geometrico do browser (qa.ts)
// e compara os pixels. Saida: tabela PASSOU/FALHOU com o MOTIVO e a CORRECAO sugerida, em out/qa/RELATORIO.txt,
// mais out/qa/folha.jpg (folha de contato para um humano olhar). Sai com codigo 1 se algum frame falhar.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const TMP = process.env.REMOTION_TMP || path.resolve("..", "tmp");
fs.mkdirSync(TMP, { recursive: true });
process.env.TEMP = process.env.TMP = TMP;
const { bundle } = await import("@remotion/bundler");
const { renderStill, selectComposition } = await import("@remotion/renderer");

const [framesArg = "all", compId = "Acougue"] = process.argv.slice(2);
const OUT = path.resolve("out", "qa");
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const browserExecutable = fs.existsSync(CHROME) ? CHROME : undefined;
const chromiumOptions = { gl: "angle" };
const SCALE = 0.5, PW = 270, PH = 480;

console.log("empacotando o projeto (1x)...");
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });

let info = null;
const errors = [];
const base = { serveUrl, browserExecutable, chromiumOptions };
const composition = await selectComposition({ ...base, id: compId, inputProps: { qa: true },
  onBrowserLog: (l) => { if (l.text.startsWith("QAINFO|")) info = JSON.parse(l.text.slice(7)); } });
if (!info) { console.error("A composicao nao imprimiu QAINFO. Veja Short.tsx (modo QA)."); process.exit(2); }
const shotAt = (f) => { let s = info.shots[0]; for (const x of info.shots) if (f >= x.a) s = x; return s; };

let frames;
if (framesArg === "all") {
  const set = new Set();
  for (const s of info.shots) { set.add(Math.min(s.a + 3, s.b - 1)); set.add(Math.floor((s.a + s.b) / 2)); set.add(Math.max(s.a, s.b - 4)); }
  for (const lf of info.lines) set.add(Math.min(lf + 14, info.total - 1));
  frames = [...set].sort((a, b) => a - b);
} else frames = framesArg.split(",").map(Number);

const still = async (f, inputProps, file) => {
  const logs = [];
  await renderStill({ ...base, composition: { ...composition, props: inputProps }, inputProps, frame: f, output: file, imageFormat: "jpeg", jpegQuality: 85,
    scale: SCALE, timeoutInMilliseconds: 180000, logLevel: "error",
    onBrowserLog: (l) => { if (l.text.startsWith("QA|")) logs.push(JSON.parse(l.text.slice(3))); else if (l.type === "error") errors.push(`f${f}: ${l.text.slice(0, 200)}`); } });
  return logs;
};
const pixels = (file) => execFileSync("ffmpeg", ["-v", "error", "-i", file, "-vf", `scale=${PW}:${PH}`, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], { maxBuffer: 1 << 26 });
const pct = (x) => Math.round(x * 100) + "%";

const rows = [];
let fails = 0, warns = 0;
for (const f of frames) {
  const file = path.join(OUT, `f${String(f).padStart(4, "0")}.jpg`), bgFile = path.join(OUT, `_bg${f}.jpg`);
  const shot = shotAt(f);
  const logs = await still(f, { qa: true }, file);
  await still(f, { qa: true, hideCast: true }, bgFile);
  const q = logs.filter((l) => l.id === shot.id && l.f === f).pop();
  const A = pixels(file), B = pixels(bgFile);
  fs.rmSync(bgFile);
  // imagem chapada?
  let sum = 0, sum2 = 0; const N = PW * PH;
  for (let i = 0; i < N; i++) { const y = 0.3 * A[i * 3] + 0.59 * A[i * 3 + 1] + 0.11 * A[i * 3 + 2]; sum += y; sum2 += y * y; }
  const std = Math.sqrt(Math.max(0, sum2 / N - (sum / N) ** 2));
  const painted = (box) => {
    const x0 = Math.floor(box[0] * PW), y0 = Math.floor(box[1] * PH), x1 = Math.ceil(box[2] * PW), y1 = Math.ceil(box[3] * PH);
    let n = 0, d = 0;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = (y * PW + x) * 3; n++; if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 40) d++; }
    return n ? d / n : 0;
  };
  const problems = [], notes = [];
  const fail = (msg, fix) => problems.push({ level: "FALHOU", msg, fix });
  const warn = (msg, fix) => problems.push({ level: "AVISO", msg, fix });
  if (!q) fail("o browser nao devolveu diagnostico para este frame", "veja se world.update roda e se Short.tsx imprime QA|");
  else {
    const c = q.cam;
    notes.push(`camera em [${c.pos.join(", ")}] fov ${c.fov}; a frente: ${c.aheadName ?? "nada"} a ${c.aheadM ?? "-"} m`);
    if (c.insideOf) fail(`a CAMERA esta DENTRO do objeto "${c.insideOf}"`, "mude pos da camera em CAMS (story.ts). Confira se o push-in (pushK) usa frame LOCAL do plano.");
    else if (c.lensBlockedBy) fail(`o objeto "${c.lensBlockedBy}" esta a menos de 0.6 m da lente e tampa o quadro`, "afaste a camera desse objeto em CAMS (story.ts).");
    if (std < 7) fail(`a imagem esta CHAPADA (quase uma cor so; desvio ${std.toFixed(1)})`, "a camera provavelmente esta colada/dentro de algo. Confira a posicao da camera acima.");
    if (!q.actors.length) warn("nenhum personagem neste frame", "se era para ter alguem, veja stage() em cast.ts (beat/linha).");
    for (const a of q.actors) {
      const who = `"${a.key}"`;
      const hid = Object.entries(a.hiddenBy).sort((x, y) => y[1] - x[1]).map(([k, v]) => `${k} ${pct(v)}`).join(", ");
      const pp = painted(a.box);
      notes.push(`${who}: ${a.heightM} m de altura, a ${a.distM} m da camera, visivel ${pct(a.visible)} (rosto ${pct(a.headVisible)}), ocupa ${a.screenH} quadro(s) de altura, centro na tela (${a.screenX}, ${a.screenY}), pixels pintados ${pct(pp)}${hid ? "; escondido por: " + hid : ""}`);
      if (a.bg) continue;
      if (!a.texture) { fail(`${who} esta com a textura VAZIA`, "o draw() desse personagem nao desenhou nada (veja o Pool.flush e a funcao de desenho)."); continue; }
      if (a.headVisible < 0.5) {
        const top = Object.entries(a.hiddenBy).sort((x, y) => y[1] - x[1])[0]?.[0];
        const fix = top === "FORA_DO_QUADRO" ? "aponte a camera (look) para a cabeca dele, ou afaste a camera."
          : top === "ATRAS_DA_CAMERA" || top === "PERTO_DEMAIS_DA_LENTE" ? "a camera passou do personagem: afaste a camera (confira o pushK com frame LOCAL)."
          : `o objeto "${top}" esta entre a camera e o personagem: suba a camera, mude o personagem de lugar, ou abaixe/retire "${top}". Compare a altura do personagem (${a.heightM} m) com a do objeto.`;
        fail(`${who} NAO APARECE: so ${pct(a.headVisible)} do rosto visivel (escondido por: ${hid || "?"})`, fix);
      } else if (a.visible >= 0.25 && pp < 0.04) {
        fail(`${who} deveria aparecer (geometria ok, ${pct(a.visible)} visivel) mas NAO FOI PINTADO na imagem (${pct(pp)})`, "agora sim e problema de material/camada: confira Actor (alphaTest 0.5, sem transparent), layers NOINK na camera e bind() da textura.");
      }
      if (a.screenH > 3.2) fail(`${who} esta GIGANTE na tela (${a.screenH}x a altura do quadro): camera perto demais`, `a camera esta a ${a.distM} m dele; afaste para pelo menos ~1.2 m (confira o pushK com frame LOCAL).`);
      else if (a.screenH > 2.4) warn(`${who} muito perto (${a.screenH}x o quadro)`, "close extremo: confirme se e intencional.");
      else if (a.screenH < 0.14) warn(`${who} muito pequeno na tela (${a.screenH} do quadro)`, "aproxime a camera ou aumente o fov menor.");
    }
  }
  const level = problems.some((p) => p.level === "FALHOU") ? "FALHOU" : problems.length ? "AVISO" : "PASSOU";
  if (level === "FALHOU") fails++; else if (level === "AVISO") warns++;
  rows.push({ f, shot, level, problems, notes });
  console.log(`frame ${f} (plano ${shot.id} "${shot.beat}", frame local ${f - shot.a}): ${level}`);
  for (const p of problems) console.log(`   ${p.level}: ${p.msg}\n      COMO CORRIGIR: ${p.fix}`);
}

const lines = [`VERIFICACAO DE PLANOS — ${compId} — ${frames.length} frames — ${fails} FALHOU, ${warns} AVISO, ${frames.length - fails - warns} PASSOU`, ""];
for (const r of rows) {
  lines.push(`frame ${r.f}  plano ${r.shot.id} "${r.shot.beat}" (frames ${r.shot.a}-${r.shot.b}, local ${r.f - r.shot.a})  => ${r.level}`);
  for (const p of r.problems) lines.push(`   ${p.level}: ${p.msg}`, `      COMO CORRIGIR: ${p.fix}`);
  for (const n of r.notes) lines.push(`   - ${n}`);
  lines.push("");
}
if (errors.length) lines.push("ERROS DO BROWSER:", ...[...new Set(errors)].slice(0, 20));
fs.writeFileSync(path.join(OUT, "RELATORIO.txt"), lines.join("\n"), "utf8");

// folha de contato para humanos (na ordem dos frames do relatorio)
{
  try {
    const list = path.join(OUT, "lista.txt");
    fs.writeFileSync(list, frames.map((f) => `file 'f${String(f).padStart(4, "0")}.jpg'\nduration 1`).join("\n"));
    const cols = Math.min(6, frames.length), rowsN = Math.ceil(frames.length / cols);
    execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", "lista.txt", "-vf", `scale=270:480,tile=${cols}x${rowsN}`, "-frames:v", "1", "folha.jpg"], { cwd: OUT });
    fs.rmSync(list);
  } catch (e) { console.log("(nao consegui montar a folha de contato: " + String(e).slice(0, 120) + ")"); }
}
console.log(`\nRESULTADO: ${fails} FALHOU, ${warns} AVISO, ${frames.length - fails - warns} PASSOU  ->  out/qa/RELATORIO.txt  e  out/qa/folha.jpg`);
process.exit(fails ? 1 : 0);
