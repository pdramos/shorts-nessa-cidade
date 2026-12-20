// scripts/qa-audio.mjs — VERIFICADOR DE AUDIO EM TEXTO (para quem nao consegue ouvir).
//
//   node scripts/qa-audio.mjs                  -> confere public/acougue/narracao.m4a E out/video.mp4 (se existir)
//   node scripts/qa-audio.mjs caminho/arquivo  -> confere so esse arquivo
//
// Para cada fala ele mede o volume (RMS, em dB) no trecho em que ela deveria tocar e compara com o volume do
// proprio clipe da fala (vo/lineNN.mp3). Fala muda, fala empilhada em cima de outra e fala fora do lugar aparecem
// como FALHOU. Sai com codigo 1 se algo falhar.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const DIR = path.resolve("src/videos/acougue");
const GAP = 0.18, TAIL = 0.6; // os mesmos de story.ts e tts_acougue.py
const man = JSON.parse(fs.readFileSync(path.join(DIR, "tts_manifest.json"), "utf8"));
const durs = man.durations, starts = [];
{ let t = 0; for (const d of durs) { starts.push(t); t += d + GAP; } }
const total = starts[starts.length - 1] + durs[durs.length - 1] + TAIL;

const SR = 8000;
const decode = (file) => {
  const b = execFileSync("ffmpeg", ["-v", "error", "-i", file, "-vn", "-ac", "1", "-ar", String(SR), "-f", "s16le", "-"], { maxBuffer: 1 << 28 });
  return new Int16Array(b.buffer, b.byteOffset, Math.floor(b.length / 2));
};
const rms = (pcm, a, b) => {
  const i0 = Math.max(0, Math.floor(a * SR)), i1 = Math.min(pcm.length, Math.floor(b * SR));
  if (i1 <= i0) return -99;
  let s = 0; for (let i = i0; i < i1; i++) s += pcm[i] * pcm[i];
  return Math.max(-99, 10 * Math.log10(s / (i1 - i0) / (32768 * 32768) + 1e-12));
};
const clips = durs.map((_, i) => { const p = decode(path.join(DIR, "vo", `line${String(i).padStart(2, "0")}.mp3`)); return rms(p, 0, p.length / SR); });

const check = (file) => {
  const pcm = decode(file), dur = pcm.length / SR;
  let fails = 0;
  console.log(`\n${file}  (${dur.toFixed(2)} s; esperado ${total.toFixed(2)} s)`);
  if (Math.abs(dur - total) > 0.35) { fails++; console.log(`   FALHOU: duracao ${dur.toFixed(2)} s, esperado ${total.toFixed(2)} s\n      COMO CORRIGIR: rode python src/videos/acougue/tts_acougue.py para remontar a narracao.`); }
  durs.forEach((d, i) => {
    const got = rms(pcm, starts[i] + 0.1, starts[i] + d - 0.1), want = clips[i], diff = got - want;
    let level = "PASSOU", why = "";
    if (got < -45) { level = "FALHOU"; why = "MUDA: nao ha som onde esta fala deveria tocar"; }
    else if (diff > 3.5) { level = "FALHOU"; why = `ALTA demais (+${diff.toFixed(1)} dB): ha outra fala tocando por cima`; }
    else if (diff < -3) { level = "FALHOU"; why = `BAIXA demais (${diff.toFixed(1)} dB): fala cortada ou fora do lugar`; }
    if (level === "FALHOU") fails++;
    console.log(`   fala ${String(i).padStart(2, "0")}  ${starts[i].toFixed(2)}-${(starts[i] + d).toFixed(2)} s  volume ${got.toFixed(1)} dB (clipe ${want.toFixed(1)} dB)  ${level}${why ? ": " + why : ""}`);
  });
  if (fails) console.log("      COMO CORRIGIR: cada fala tem que comecar no seu inicio ABSOLUTO (a tabela acima). Veja o `adelay` em tts_acougue.py\n      e rode-o de novo (ele nao refaz as vozes, so remonta). Se a narracao passa e o video falha, renderize o video de novo.");
  return fails;
};

const arg = process.argv[2];
const files = arg ? [arg] : ["public/acougue/narracao.m4a", "out/video.mp4"].filter((f) => fs.existsSync(f));
let fails = 0;
for (const f of files) fails += check(f);
console.log(`\nRESULTADO DO AUDIO: ${fails} FALHOU em ${files.length} arquivo(s)`);
process.exit(fails ? 1 : 0);
