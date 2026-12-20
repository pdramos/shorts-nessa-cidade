// _comum.mjs — o que os scripts de imagem compartilham: empacotar o projeto, tirar quadros, ler o plano.
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";

process.removeAllListeners("warning"); // o Node avisa ao ler .ts direto; nao interessa a quem le a saida
export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const tmp = path.resolve(root, "..", "tmp"); fs.mkdirSync(tmp, { recursive: true }); process.env.TEMP = process.env.TMP = tmp;
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
export const browserExecutable = fs.existsSync(CHROME) ? CHROME : undefined;

export const lerJson = (p) => JSON.parse(fs.readFileSync(p, "utf8").replace(/^\uFEFF/, ""));
export const pastaVideo = (video) => path.join(root, "src", "videos", video);

/** Le cenas.json + narracao.json do video e devolve o plano (cenas com posicoes + problemas). */
export async function lerPlano(video) {
  const base = pastaVideo(video);
  const faltam = ["roteiro.json", "cenas.json", "narracao.json"].filter((f) => !fs.existsSync(path.join(base, f)));
  if (faltam.length) {
    console.log(`FALHOU: falta ${faltam.join(" e ")} em src/videos/${video}/.`);
    console.log(faltam.includes("narracao.json") && !faltam.includes("roteiro.json") ? `COMO CORRIGIR: gere a voz primeiro: python scripts/voz.py ${video}` : "COMO CORRIGIR: crie o arquivo (modelo: src/videos/gatos/).");
    process.exit(1);
  }
  let receita;
  try { receita = lerJson(path.join(base, "cenas.json")); } catch (e) {
    console.log(`FALHOU: src/videos/${video}/cenas.json nao e um JSON valido: ${e.message}`);
    console.log("COMO CORRIGIR: confira virgulas, aspas e chaves. Toda chave e todo texto ficam entre aspas duplas; nao ha virgula depois do ultimo item.");
    process.exit(1);
  }
  const nar = lerJson(path.join(base, "narracao.json"));
  const roteiro = lerJson(path.join(base, "roteiro.json"));
  const meta = await import(new URL("../src/receita/meta.ts", import.meta.url));
  const { planejar, cenaSimples } = await import(new URL("../src/receita/plano.ts", import.meta.url));
  const velho = roteiro.falas.length !== nar.falas.length || roteiro.falas.some((t, i) => t !== nar.falas[i].text);
  return { receita, nar, roteiro, meta, plano: planejar(receita, nar, meta), cenaSimples, narracaoVelha: velho, base };
}

let _serve;
export async function abrir(comp) {
  _serve ??= await bundle({ entryPoint: path.join(root, "src/index.ts") });
  const composition = await selectComposition({ serveUrl: _serve, id: comp, browserExecutable, logLevel: "error" });
  return { serveUrl: _serve, composition };
}
/** Tira os quadros pedidos (numeros de frame) e grava em pasta/NNN.jpg. Devolve os caminhos. */
export async function quadros(comp, frames, pasta, { scale = 0.5, nomes, inputProps } = {}) {
  const { serveUrl, composition } = await abrir(comp);
  fs.mkdirSync(pasta, { recursive: true });
  const out = [];
  for (let k = 0; k < frames.length; k++) {
    const arq = path.join(pasta, (nomes ? nomes[k] : String(k).padStart(3, "0")) + ".jpg");
    await renderStill({ composition, serveUrl, output: arq, frame: Math.min(composition.durationInFrames - 1, Math.max(0, frames[k])), imageFormat: "jpeg", jpegQuality: 82, scale, browserExecutable, logLevel: "error", inputProps });
    out.push(arq);
  }
  return out;
}

// ---- contagem de reprovacoes por cena (regra das 3 tentativas). Fica em out/<video>/tentativas.json
// Conta VERSOES diferentes da cena que foram reprovadas: repetir o comando sem editar a cena nao soma.
export const LIMITE = 3;
export function contar(video, cenas, falhas) {
  const arq = path.join(root, "out", video, "tentativas.json");
  fs.mkdirSync(path.dirname(arq), { recursive: true });
  const t = fs.existsSync(arq) ? lerJson(arq) : {};
  const avisos = [];
  for (const c of cenas) {
    if (!falhas.has(c.id)) continue;
    const reg = t[c.id] ?? { n: 0, vistos: [] };
    if (!reg.vistos.includes(c.hash)) { reg.vistos.push(c.hash); reg.n = reg.vistos.length; }
    t[c.id] = reg;
    if (c.simples) avisos.push({ id: c.id, n: reg.n, pare: true });
    else if (reg.n >= LIMITE) avisos.push({ id: c.id, n: reg.n, simples: c.trocaSimples, idx: c.idx });
    else avisos.push({ id: c.id, n: reg.n });
  }
  fs.writeFileSync(arq, JSON.stringify(t, null, 1));
  return avisos;
}
export function imprimirLimite(avisos) {
  for (const a of avisos) {
    if (a.pare) console.log(`\nPARE: a cena "${a.id}" ja e a versao simples e continua reprovada. Nao tente de novo: escreva ao humano o que o verificador disse.`);
    else if (a.simples) {
      console.log(`\nLIMITE: a cena "${a.id}" ja foi reprovada em ${a.n} versoes diferentes. NAO tente consertar de novo.`);
      console.log(`COMO CORRIGIR: no cenas.json, apague a cena inteira (a ${a.idx + 1}a da lista "cenas") e cole esta no lugar:\n   ${JSON.stringify(a.simples)}`);
    } else console.log(`   (cena "${a.id}": ${a.n} de ${LIMITE} versoes reprovadas; na ${LIMITE}a, troque pela cena simples que o verificador vai mostrar)`);
  }
}
