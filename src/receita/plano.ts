// plano.ts — transforma a receita (cenas.json) + a narracao (narracao.json) num PLANO: onde e quando cada coisa
// aparece, e a lista de PROBLEMAS (fora do quadro, em cima da legenda, um em cima do outro, palavra que nao existe).
// Sem imports e sem JSX: o motor (Motor.tsx) desenha este plano e o verificador (scripts/conferir.mjs) imprime
// os problemas. Assim o que o verificador mede e exatamente o que o video mostra.
/* eslint-disable @typescript-eslint/no-explicit-any */

export type Caixa = [number, number, number, number];
export type Problema = { cena: string; idx: number; nivel: "FALHOU" | "AVISO"; msg: string; corrigir: string };
export type ItemPlano = {
  tipo: "pessoa" | "objeto"; nome: string; rotulo: string; x: number; y: number; s: number; w: number; h: number;
  caixa: Caixa; entra: number; efeito?: string; vira: boolean; props: Record<string, any>;
  muda?: { f: number; props: Record<string, any> };
  segura?: { nome: string; x: number; y: number; s: number; props: Record<string, any> };
  sobre?: string; col?: number;
};
export type TextoPlano = { tipo: "letreiro" | "balao"; linhas: string[]; x: number; y: number; size: number; w: number; h: number; caixa: Caixa; entra: number; cor: string; ponta: number; rotulo: string };
export type CenaPlano = {
  id: string; idx: number; fala: number; falaTexto: string; t0: number; t1: number; f0: number; n: number; titulo: boolean;
  cenario: string; clima: string; cenarioProps: Record<string, any>; itens: ItemPlano[]; textos: TextoPlano[];
  multidao?: Record<string, any>; efeito?: { nome: string; f: number }; camera: string; quadro: number; descricao: string; hash: string; simples: boolean;
  /** para o revisor de visao: textos desenhados que tem de estar inteiros, e coisas que tem de aparecer */
  esperaTextos: string[]; esperaItens: string[];
};
export type Plano = { cenas: CenaPlano[]; problemas: Problema[]; total: number };

const norm = (w: string) => String(w).toLowerCase().replace(/[^a-z0-9áàâãéêíóôõúüç]/g, "");
const lista = (a: string[]) => a.join(", ");
const cl = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const ease = (x: number) => 1 - (1 - cl(x, 0, 1)) ** 3;
const hash = (s: string) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };

/** Zoom da camera no frame local lf de uma cena de n frames. O centro e sempre (540, 960). */
export const zoomDe = (camera: string, lf: number, n: number): number => {
  if (camera === "parada") return 1;
  if (camera === "aproxima") return 1 + 0.16 * ease(lf / Math.max(1, n));
  if (camera === "afasta") return 1.16 - 0.16 * ease(lf / Math.max(1, n * 0.7));
  if (camera === "treme") return 1.04;
  return 1 + Math.min(lf, 150) * 0.0006;
};

const CABELO_VISUAL: Record<string, string> = { bone: "de boné", coque: "de coque", careca: "careca", vovo: "careca com cabelo branco dos lados", "vovó": "de coque branco", curto: "de cabelo curto", cacheado: "de cabelo cacheado", chef: "de chapéu de cozinheiro", cartola: "de cartola", bebe: "bebê", quepe: "de quepe" };
const CHAVES_CENA = ["id", "fala", "quando", "n", "titulo", "cenario", "clima", "texto", "cor", "itens", "letreiro", "balao", "multidao", "efeito", "efeitoQuando", "camera", "simples", "nota"];
const CHAVES_ITEM = ["peca", "quem", "lugar", "tamanho", "olhos", "boca", "braco", "choro", "vira", "costas", "segura", "sobre", "muda", "entra", "n", "efeito", "cor", "texto", "titulo", "de", "ate", "x", "y", "escala"];

/** Cena mais simples possivel no mesmo instante: fundo liso + uma coisa so, grande, no centro. */
export const cenaSimples = (c: any): any => {
  const it = (c.itens ?? []).find((i: any) => i && i.peca === "pessoa") ?? (c.itens ?? [])[0];
  const base: any = { fala: c.fala };
  if (c.quando) base.quando = c.quando;
  if (c.n) base.n = c.n;
  base.cenario = "liso";
  if (!it || it.peca === "pessoa") base.itens = [{ peca: "pessoa", quem: it?.quem ?? "menino", tamanho: "rosto", olhos: it?.muda?.olhos ?? it?.olhos ?? "abertos", boca: it?.muda?.boca ?? it?.boca ?? "fala" }];
  else { const o: any = { peca: it.peca, tamanho: "enorme" }; for (const k of ["texto", "titulo", "cor", "de", "ate"]) if (it[k] !== undefined) o[k] = it[k]; base.itens = [o]; }
  base.simples = true;
  return base;
};

export function planejar(receita: any, nar: any, meta: any, fps = 30): Plano {
  const problemas: Problema[] = [];
  const W = meta.W, H = meta.H, FAIXA = meta.FAIXA;
  const falas: any[] = nar.falas;
  const cenasIn: any[] = Array.isArray(receita?.cenas) ? receita.cenas : [];
  if (!cenasIn.length) problemas.push({ cena: "(arquivo)", idx: -1, nivel: "FALHOU", msg: "cenas.json nao tem a lista \"cenas\"", corrigir: "O arquivo precisa ser { \"cenas\": [ ... ] }. Copie o formato de src/videos/gatos/cenas.json." });
  const elenco: Record<string, any> = { ...meta.ELENCO, ...(receita?.elenco ?? {}) };

  const cor = (v: any, pad: string, onde: () => void) => { if (v === undefined) return pad; if (meta.CORES[v]) return meta.CORES[v]; if (/^#[0-9a-fA-F]{6}$/.test(v)) return v; onde(); return pad; };

  // ---------- 1) quando cada cena comeca
  type Pre = { c: any; idx: number; id: string; t0: number; ok: boolean };
  const pre: Pre[] = [];
  const ids = new Set<string>();
  cenasIn.forEach((c, idx) => {
    let id = typeof c?.id === "string" ? c.id : `f${c?.fala}${c?.quando ? "-" + norm(c.quando) + (c.n ? c.n : "") : ""}`;
    const p = (nivel: "FALHOU" | "AVISO", msg: string, corrigir: string) => problemas.push({ cena: id, idx, nivel, msg, corrigir });
    if (ids.has(id)) { p("FALHOU", `duas cenas com o mesmo inicio/id "${id}"`, "Cada cena comeca num ponto diferente: mude \"quando\" (outra palavra da fala) ou apague a repetida."); id += "#" + idx; }
    ids.add(id);
    for (const k of Object.keys(c ?? {})) if (!CHAVES_CENA.includes(k)) p("FALHOU", `campo desconhecido "${k}" na cena`, `Campos validos da cena: ${lista(CHAVES_CENA.filter((x) => x !== "simples" && x !== "nota"))}.`);
    if (!Number.isInteger(c?.fala) || c.fala < 0 || c.fala >= falas.length) { p("FALHOU", `"fala": ${JSON.stringify(c?.fala)} nao existe`, `Use o numero da fala no roteiro.json, de 0 a ${falas.length - 1}.`); pre.push({ c, idx, id, t0: 0, ok: false }); return; }
    let t0 = falas[c.fala].a;
    if (c.quando !== undefined) {
      const hits = falas[c.fala].words.filter((w: any) => norm(w.w).startsWith(norm(c.quando)));
      const h = hits[c.n ?? 0];
      if (!h) { p("FALHOU", `"quando": "${c.quando}"${c.n ? ` (n=${c.n})` : ""} nao esta na fala ${c.fala}`, `Palavras da fala ${c.fala}: ${falas[c.fala].words.map((w: any) => norm(w.w)).join(" ")}. Escolha uma delas.`); pre.push({ c, idx, id, t0, ok: false }); return; }
      t0 = h.a;
    }
    if (c.fala === 0 && c.quando === undefined) t0 = 0;
    pre.push({ c, idx, id, t0, ok: true });
  });
  const ord = pre.filter((x) => x.ok).sort((a, b) => a.t0 - b.t0 || a.idx - b.idx);
  if (ord.length && !(ord[0].c.titulo === true && ord[0].t0 === 0))
    problemas.push({ cena: ord[0].id, idx: ord[0].idx, nivel: "FALHOU", msg: "a primeira cena nao e o cartao de titulo", corrigir: "A primeira cena do arquivo tem que ser exatamente { \"fala\": 0, \"titulo\": true }. A segunda comeca com { \"fala\": 0, \"quando\": \"<terceira palavra da fala 0>\", ... }." });

  // palavra dita durante a cena (procura da fala da cena ate a fala da cena seguinte)
  const achaF = (i: number, palavra: string, n: number | undefined, f0: number, nFrames: number, falaFim: number): number | null => {
    for (let fi = ord[i].c.fala; fi <= falaFim; fi++) {
      const hits = falas[fi].words.filter((w: any) => norm(w.w).startsWith(norm(palavra)));
      const h = hits[fi === ord[i].c.fala ? (n ?? 0) : 0];
      if (h) { const lf = Math.round(h.a * fps) - f0; if (lf >= -2 && lf < nFrames) return Math.max(0, lf); }
    }
    return null;
  };

  // ---------- 2) o que cada cena mostra
  const cenas: CenaPlano[] = [];
  ord.forEach((o, i) => {
    const c = o.c, id = o.id, idx = o.idx;
    const p = (nivel: "FALHOU" | "AVISO", msg: string, corrigir: string) => problemas.push({ cena: id, idx, nivel, msg, corrigir });
    const t0 = o.t0, t1 = i + 1 < ord.length ? ord[i + 1].t0 : nar.total;
    const f0 = Math.round(t0 * fps), n = Math.max(1, Math.round(t1 * fps) - f0);
    const falaFim = i + 1 < ord.length ? Math.max(c.fala, ord[i + 1].c.fala - (ord[i + 1].c.quando === undefined ? 1 : 0)) : falas.length - 1;
    const palavrasCena = () => { const out: string[] = []; for (let fi = c.fala; fi <= falaFim; fi++) for (const w of falas[fi].words) { const lf = Math.round(w.a * fps) - f0; if (lf >= -2 && lf < n) out.push(norm(w.w)); } return out.join(" "); };
    const quandoF = (palavra: any, nn: any, campo: string): number => {
      if (palavra === undefined) return 0;
      const f = achaF(i, String(palavra), nn, f0, n, falaFim);
      if (f === null) { p("FALHOU", `"${campo}": "${palavra}" nao e dita durante esta cena`, `Palavras ditas nesta cena: ${palavrasCena()}. Escolha uma delas ou apague "${campo}".`); return 0; }
      return f;
    };
    const d = t1 - t0;
    const titulo = c.titulo === true;
    if (d < 0.7) p("FALHOU", `cena de ${d.toFixed(2)} s: rapida demais para ver`, "Apague esta cena ou comece a proxima numa palavra mais adiante.");
    else if (d > 5.2) p("FALHOU", `cena parada por ${d.toFixed(1)} s (o formato pede desenho novo a cada 1,5 a 3 s)`, `Acrescente outra cena no meio: { "fala": ${falaFim}, "quando": "<palavra>", ... }. Palavras ditas nesta cena: ${palavrasCena()}.`);
    else if (d > 3.8 && !titulo) p("AVISO", `cena de ${d.toFixed(1)} s: longa`, "Se der, divida em duas com \"quando\", ou ponha algo com \"entra\" / \"muda\" no meio para ter movimento.");

    const cena: CenaPlano = { id, idx, fala: c.fala, falaTexto: falas[c.fala].text, t0, t1, f0, n, titulo, cenario: "liso", clima: "dia", cenarioProps: {}, itens: [], textos: [], camera: "lenta", quadro: f0 + Math.round(n * 0.6), descricao: "", hash: hash(JSON.stringify(c)), simples: c.simples === true, esperaTextos: [], esperaItens: [] };
    if (titulo) { cena.descricao = "cartão de título: fundo azul-escuro com prédios e o texto grande \"Nessa cidade...\""; cena.camera = "parada"; cena.esperaTextos = ["Nessa", "cidade"]; cenas.push(cena); return; }

    // cenario
    if (!meta.CENARIOS[c.cenario]) p("FALHOU", c.cenario === undefined ? "cena sem \"cenario\"" : `cenario "${c.cenario}" nao existe`, `Cenarios validos: ${lista(Object.keys(meta.CENARIOS))}.`);
    else cena.cenario = c.cenario;
    if (c.clima !== undefined && !meta.CLIMAS.includes(c.clima)) p("FALHOU", `clima "${c.clima}" nao existe`, `Climas validos: ${lista(meta.CLIMAS)}.`);
    else if (c.clima) cena.clima = c.clima;
    if (c.camera !== undefined && !meta.CAMERAS.includes(c.camera)) p("FALHOU", `camera "${c.camera}" nao existe`, `Cameras validas: ${lista(meta.CAMERAS)}.`);
    else if (c.camera) cena.camera = c.camera;
    cena.cenarioProps = { texto: c.texto, cor: cor(c.cor, meta.CORES.noite, () => p("FALHOU", `cor "${c.cor}" nao existe`, `Cores validas: ${lista(Object.keys(meta.CORES))}.`)) };
    if (c.efeito !== undefined) {
      if (!meta.EFEITOS_CENA.includes(c.efeito)) p("FALHOU", `efeito de cena "${c.efeito}" nao existe`, `Efeitos de cena validos: ${lista(meta.EFEITOS_CENA)}.`);
      else cena.efeito = { nome: c.efeito, f: quandoF(c.efeitoQuando, undefined, "efeitoQuando") };
    }
    if (c.multidao !== undefined) {
      const m = c.multidao === true ? {} : c.multidao;
      if (m.olhos && !meta.OLHOS.includes(m.olhos)) p("FALHOU", `multidao: olhos "${m.olhos}" nao existe`, `Olhos validos: ${lista(meta.OLHOS)}.`);
      if (m.boca && !meta.BOCAS.includes(m.boca)) p("FALHOU", `multidao: boca "${m.boca}" nao existe`, `Bocas validas: ${lista(meta.BOCAS)}.`);
      cena.multidao = { olhos: m.olhos, boca: m.boca, choro: m.choro, costas: m.costas === true };
    }
    if (Array.isArray(c.itens) && c.itens.length > 4) p("AVISO", `cena com ${c.itens.length} itens: muita coisa para ler em 2 s`, "Deixe so o que a fala diz (ate 3 ou 4 itens) ou divida em duas cenas com \"quando\".");
    let ultimo = 0; // ultimo frame local em que algo muda (para escolher o quadro de conferencia)
    const coluna = (lugar: string) => (lugar.includes("esquerda") ? 0 : lugar.includes("direita") ? 2 : 1);

    // itens
    const itensIn: any[] = Array.isArray(c.itens) ? c.itens : [];
    if (c.itens !== undefined && !Array.isArray(c.itens)) p("FALHOU", "\"itens\" nao e uma lista", "Escreva \"itens\": [ { \"peca\": ... }, ... ].");
    itensIn.forEach((it, k) => {
      const nomeIt = `item ${k + 1} (${it?.peca})`;
      for (const key of Object.keys(it ?? {})) if (!CHAVES_ITEM.includes(key)) p("FALHOU", `${nomeIt}: campo desconhecido "${key}"`, `Campos validos de um item: ${lista(CHAVES_ITEM)}.`);
      const lugar = it?.lugar ?? "centro";
      if (!meta.LUGARES.includes(lugar)) { p("FALHOU", `${nomeIt}: lugar "${lugar}" nao existe`, `Lugares validos: ${lista(meta.LUGARES)}.`); return; }
      if (it.efeito !== undefined && !meta.EFEITOS.includes(it.efeito)) { p("FALHOU", `${nomeIt}: efeito "${it.efeito}" nao existe`, `Efeitos validos: ${lista(meta.EFEITOS)}.`); it = { ...it, efeito: undefined }; }
      const entra = quandoF(it.entra, it.n, "entra"); ultimo = Math.max(ultimo, entra + ((it.efeito === "cai" || it.efeito === "desliza") ? 16 : 0));
      const col = coluna(lugar);
      if (it.peca === "pessoa") {
        const quem = it.quem ?? "menino", def = elenco[quem];
        if (!def) { p("FALHOU", `${nomeIt}: "quem": "${quem}" nao esta no elenco`, `Elenco pronto: ${lista(Object.keys(meta.ELENCO))}. Para outra pessoa, declare em "elenco" no topo do cenas.json.`); return; }
        const tam = it.tamanho ?? "medio";
        if (!meta.TAMANHOS_PESSOA.includes(tam)) { p("FALHOU", `${nomeIt}: tamanho "${tam}" nao serve para pessoa`, `Tamanhos de pessoa: ${lista(meta.TAMANHOS_PESSOA)}.`); return; }
        for (const [campo, vals] of [["olhos", meta.OLHOS], ["boca", meta.BOCAS], ["braco", meta.BRACOS]] as [string, string[]][]) {
          for (const alvo of [it, it.muda ?? {}]) if (alvo[campo] !== undefined && !vals.includes(alvo[campo])) p("FALHOU", `${nomeIt}: ${campo} "${alvo[campo]}" nao existe`, `Valores validos de ${campo}: ${lista(vals)}.`);
        }
        for (const campo of ["cabelo"]) if (def[campo] !== undefined && !meta.CABELOS.includes(def[campo])) p("FALHOU", `elenco "${quem}": cabelo "${def[campo]}" nao existe`, `Cabelos validos: ${lista(meta.CABELOS)}.`);
        if (def.pele !== undefined && !meta.PELES[def.pele]) p("FALHOU", `elenco "${quem}": pele "${def.pele}" nao existe`, `Peles validas: ${lista(Object.keys(meta.PELES))}.`);
        const rosto = tam === "rosto";
        const s = typeof it.escala === "number" ? it.escala : ({ pequeno: 0.75, medio: 1.0, grande: 1.35, rosto: 2.3 } as Record<string, number>)[tam];
        const x = typeof it.x === "number" ? it.x : rosto ? [400, 540, 680][col] : [Math.max(230, 30 + 165 * s), 540, Math.min(850, W - 30 - 165 * s)][col];
        const y = typeof it.y === "number" ? it.y : rosto ? 880 + 392 * s : 1325 + 290 * s;
        const R = meta.PESSOA.rosto;
        const props: Record<string, any> = {
          cabelo: meta.CABELOS.includes(def.cabelo) ? def.cabelo : "curto", pele: meta.PELES[def.pele] ?? meta.PELES.clara, corCabelo: def.corCabelo,
          camisa: cor(def.camisa, meta.CORES.amarelo, () => p("FALHOU", `elenco "${quem}": camisa "${def.camisa}" nao existe`, `Cores validas: ${lista(Object.keys(meta.CORES))}.`)),
          oculos: !!def.oculos, bigode: !!def.bigode, saia: !!def.saia, faixa: !!def.faixa, narizPalhaco: !!def.narizPalhaco,
          olhos: meta.OLHOS.includes(it.olhos) ? it.olhos : undefined, boca: meta.BOCAS.includes(it.boca) ? it.boca : "sorriso", braco: meta.BRACOS.includes(it.braco) ? it.braco : "baixo",
          choro: typeof it.choro === "number" ? cl(it.choro, 0, 1) : it.choro === true ? 1 : 0, costas: it.costas === true,
        };
        const vira = it.vira === true;
        const item: ItemPlano = { tipo: "pessoa", nome: quem, rotulo: "", x, y, s, w: 340 * s, h: 612 * s, caixa: [x + R[0] * s, y + R[1] * s, x + R[2] * s, y + R[3] * s], entra, efeito: it.efeito, vira, props };
        if (it.sobre !== undefined) p("FALHOU", `${nomeIt}: "sobre" so serve para objeto (pessoa fica sempre em pe no chao)`, "Apague \"sobre\" da pessoa. Para a pessoa ter um objeto, use \"segura\".");
        if (it.muda !== undefined) {
          const mf = quandoF(it.muda.quando, it.muda.n, "muda.quando"); ultimo = Math.max(ultimo, mf);
          if (it.muda.quando === undefined) p("FALHOU", `${nomeIt}: "muda" sem "quando"`, "Escreva \"muda\": { \"quando\": \"<palavra>\", \"olhos\": ..., \"boca\": ... }.");
          const mp: Record<string, any> = {};
          for (const kk of ["olhos", "boca", "braco"]) if (it.muda[kk] !== undefined) mp[kk] = it.muda[kk];
          if (it.muda.choro !== undefined) mp.choro = it.muda.choro === true ? 1 : Number(it.muda.choro) || 0;
          item.muda = { f: mf, props: mp };
        }
        if (it.segura !== undefined) {
          const sg = typeof it.segura === "string" ? { peca: it.segura } : it.segura, om = meta.OBJETOS[sg?.peca];
          if (!om) p("FALHOU", `${nomeIt}: "segura": "${sg?.peca}" nao e um objeto`, `Objetos que cabem na mao: ${lista(Object.keys(meta.OBJETOS).filter((q) => meta.OBJETOS[q].mao))}.`);
          else {
            if (!om.mao) p("AVISO", `${nomeIt}: "${sg.peca}" e grande para segurar`, `Objetos que cabem na mao: ${lista(Object.keys(meta.OBJETOS).filter((q) => meta.OBJETOS[q].mao))}.`);
            const ms = ((om.mao ?? 190) * s) / Math.max(om.w, om.h), lado = vira ? -1 : 1;
            item.props.braco = "segura"; if (item.muda) delete item.muda.props.braco;
            item.segura = { nome: sg.peca, x: x + lado * meta.PESSOA.mao[0] * s, y: y + meta.PESSOA.mao[1] * s - (om.h * ms) / 2 + 26 * s, s: ms, props: { texto: sg.texto, titulo: sg.titulo, cor: cor(sg.cor, "", () => 0) || undefined } };
          }
        }
        const fim = { ...props, ...(item.muda?.props ?? {}) };
        const humor = fim.choro > 0.3 ? "chorando" : fim.boca === "riso" ? "rindo" : fim.boca === "triste" || fim.olhos === "tristes" ? "triste" : fim.olhos === "arregalados" ? "de olhos arregalados" : fim.boca === "fala" || fim.boca === "aberta" ? "falando" : "";
        item.rotulo = `${rosto ? "close do rosto de " : ""}pessoa ${CABELO_VISUAL[props.cabelo] ?? ""}${def.bigode ? ", de bigode" : ""}${def.oculos ? ", de óculos" : ""}${props.costas ? ", de costas" : ""}${humor ? ", " + humor : ""}${item.segura ? `, segurando ${item.segura.nome}` : ""} (${["à esquerda", "no centro", "à direita"][col]})`;
        cena.itens.push(item);
      } else {
        const om = meta.OBJETOS[it?.peca];
        if (!om) { p("FALHOU", `${nomeIt}: peca "${it?.peca}" nao existe`, `Pecas validas: pessoa, ${lista(Object.keys(meta.OBJETOS))}.`); return; }
        const tam = it.tamanho ?? "medio";
        if (!meta.TAMANHOS.includes(tam)) { p("FALHOU", `${nomeIt}: tamanho "${tam}" nao existe`, `Tamanhos de objeto: ${lista(meta.TAMANHOS)}.`); return; }
        const fk = ({ pequeno: 0.6, medio: 1, grande: 1.7, enorme: 2.4 } as Record<string, number>)[tam];
        const linha = lugar.startsWith("alto") ? 0 : lugar.startsWith("baixo") ? 2 : 1;
        let s = Math.min((380 * fk) / om.w, ((linha === 2 ? 320 : 400) * fk) / om.h);
        if (om.w * s > 1000) s = 1000 / om.w;
        if (om.h * s > 1160) s = 1160 / om.h;
        const hw = (om.w * s) / 2, hh = (om.h * s) / 2;
        let x = cl([230, 540, 850][col], 40 + hw, W - 40 - hw);
        let y = linha === 0 ? 400 : linha === 1 ? 820 : 1330 - hh;
        y = cl(y, 160 + hh, 1330 - hh);
        if (typeof it.escala === "number") s = it.escala;
        if (typeof it.x === "number") x = it.x;
        if (typeof it.y === "number") y = it.y;
        if (it.ate !== undefined) ultimo = Math.max(ultimo, entra + Math.min(n * 0.55, 40));
        const props: Record<string, any> = { texto: it.texto, titulo: it.titulo, de: it.de, ate: it.ate, cor: it.cor === undefined ? undefined : cor(it.cor, "", () => p("FALHOU", `${nomeIt}: cor "${it.cor}" nao existe`, `Cores validas: ${lista(Object.keys(meta.CORES))}.`)) || undefined };
        if (it.texto !== undefined && String(it.texto).length > (it.peca === "placa" ? 12 : 5) && ["placa", "papel", "calendario"].includes(it.peca)) p("FALHOU", `${nomeIt}: texto "${it.texto}" comprido demais`, it.peca === "placa" ? "Na placa cabem ate 12 letras no \"texto\" e 14 no \"titulo\"." : "Aqui cabem ate 5 letras ou numeros (ex.: \"10\", \"DIA 3\").");
        if (it.titulo !== undefined && String(it.titulo).length > 14) p("FALHOU", `${nomeIt}: titulo "${it.titulo}" comprido demais`, "O \"titulo\" aceita ate 14 letras.");
        cena.itens.push({ tipo: "objeto", nome: it.peca, rotulo: `${it.peca}${it.texto !== undefined ? ` escrito "${it.texto}"` : it.ate !== undefined ? ` com o numero ${it.ate}` : ""} (${tam}, ${lugar})`, x, y, s, w: om.w * s, h: om.h * s, caixa: [x - om.w * s / 2, y - om.h * s / 2, x + om.w * s / 2, y + om.h * s / 2], entra, efeito: it.efeito, vira: it.vira === true, props, sobre: it.sobre, col });
      }
    });
    // "sobre": o objeto fica apoiado em cima de outro objeto da mesma cena (gato no sofa, bolo na mesa)
    for (const it of [...cena.itens]) {
      if (it.sobre === undefined) continue;
      const base = cena.itens.find((q) => q !== it && q.tipo === "objeto" && q.nome === it.sobre && q.sobre === undefined);
      if (!base) { p("FALHOU", `${it.nome}: "sobre": "${it.sobre}" nao e um objeto desta cena`, `Objetos desta cena: ${lista(cena.itens.filter((q) => q !== it && q.tipo === "objeto").map((q) => q.nome)) || "(nenhum)"}. Ponha o objeto de baixo na lista "itens" (com "lugar": "baixo") ou apague "sobre".`); it.sobre = undefined; continue; }
      const om = meta.OBJETOS[it.nome];
      if (it.w > base.w * 0.55) it.s *= (base.w * 0.55) / it.w;
      it.w = om.w * it.s; it.h = om.h * it.s;
      it.x = base.x + [-0.27, 0, 0.27][it.col ?? 1] * base.w;
      it.y = base.y - base.h / 2 + base.h * (meta.OBJETOS[base.nome].apoio ?? 0.08) - it.h / 2 + it.h * 0.05;
      it.caixa = [it.x - it.w / 2, it.y - it.h / 2, it.x + it.w / 2, it.y + it.h / 2];
      it.rotulo = `${it.nome} em cima de ${base.nome}`;
      cena.itens.splice(cena.itens.indexOf(it), 1); cena.itens.splice(cena.itens.indexOf(base) + 1, 0, it); // desenhado logo depois da base
    }

    // letreiro(s) e balao
    const lets: any[] = c.letreiro === undefined ? [] : Array.isArray(c.letreiro) ? c.letreiro : [c.letreiro];
    lets.forEach((L) => {
      const texto = String(L?.texto ?? ""), lugar = L?.lugar ?? "alto";
      if (!texto) { p("FALHOU", "letreiro sem \"texto\"", "Escreva \"letreiro\": { \"texto\": \"HA HA\", \"lugar\": \"alto-direita\" }."); return; }
      if (texto.length > 16) { p("FALHOU", `letreiro "${texto}" comprido demais (${texto.length} letras)`, "Letreiro e um grito curto: ate 16 letras (ex.: \"HA HA\", \"MIAU!\", \"3 DIAS\"). Frase inteira vai em \"balao\" ou fica so na narracao."); return; }
      if (!meta.LUGARES.includes(lugar)) { p("FALHOU", `letreiro: lugar "${lugar}" nao existe`, `Lugares validos: ${lista(meta.LUGARES)}.`); return; }
      const size = Math.floor(cl(860 / (texto.length * 0.68), 60, 150)), w = texto.length * 0.68 * size, col = coluna(lugar);
      const x = cl([230, 540, 850][col], 50 + w / 2, W - 50 - w / 2), y = lugar.startsWith("alto") ? 420 : lugar.startsWith("baixo") ? 1240 : 840;
      const entra = quandoF(L.entra, L.n, "letreiro.entra"); ultimo = Math.max(ultimo, entra);
      cena.textos.push({ tipo: "letreiro", linhas: [texto], x, y, size, w, h: size, caixa: [x - w / 2, y - size * 0.8, x + w / 2, y + size * 0.25], entra, cor: cor(L.cor, "#ffffff", () => p("FALHOU", `letreiro: cor "${L.cor}" nao existe`, `Cores validas: ${lista(Object.keys(meta.CORES))}.`)), ponta: 0, rotulo: `letreiro "${texto}"` });
    });
    if (c.balao !== undefined) {
      const B = typeof c.balao === "string" ? { texto: c.balao } : c.balao, texto = String(B?.texto ?? ""), lugar = B?.lugar ?? "centro";
      const linhas: string[] = []; let cur = "";
      for (const w of texto.split(/\s+/).filter(Boolean)) { if (cur && (cur + " " + w).length > 15) { linhas.push(cur); cur = w; } else cur = cur ? cur + " " + w : w; }
      if (cur) linhas.push(cur);
      if (!texto) p("FALHOU", "balao sem \"texto\"", "Escreva \"balao\": { \"texto\": \"foi você?\", \"lugar\": \"esquerda\" }.");
      else if (linhas.length > 3 || linhas.some((l) => l.length > 17)) p("FALHOU", `balao "${texto}" comprido demais`, "No balao cabem ate 3 linhas de 15 letras (umas 6 palavras curtas). Encurte.");
      else if (!meta.LUGARES.includes(lugar)) p("FALHOU", `balao: lugar "${lugar}" nao existe`, "No balao, \"lugar\" e de quem fala: esquerda, centro ou direita.");
      else {
        const size = 62, w = Math.max(280, Math.max(...linhas.map((l) => l.length)) * 0.64 * size + 110), h = linhas.length * 74 + 76, cx = [230, 540, 850][coluna(lugar)];
        const x = cl(cx, 40 + w / 2, W - 40 - w / 2), y = 200 + h / 2;
        const entra = quandoF(B.entra, B.n, "balao.entra"); ultimo = Math.max(ultimo, entra);
        cena.textos.push({ tipo: "balao", linhas, x, y, size, w, h, caixa: [x - w / 2, y - h / 2, x + w / 2, y + h / 2], entra, cor: "#ffffff", ponta: cl(cx - x, -w / 2 + 60, w / 2 - 60), rotulo: `balão de fala com "${texto}"` });
      }
    }

    if (!cena.itens.length && !cena.textos.length && !cena.multidao) p("FALHOU", "cena vazia: so o cenario", "Ponha pelo menos um item: { \"peca\": \"pessoa\", \"quem\": \"menino\", \"tamanho\": \"rosto\" } ou um objeto grande no centro.");

    // quadro de conferencia: depois que tudo entrou
    const lq = Math.round(cl(Math.max(ultimo + 12, n * 0.6), 0, n - 2));
    cena.quadro = f0 + Math.max(0, lq);
    if (ultimo + 8 > n - 2 && ultimo > 0) p("AVISO", "algo entra quase no fim da cena e mal aparece", "Use em \"entra\"/\"muda\" uma palavra mais cedo desta cena.");

    // ---------- 3) medidas: fora do quadro, faixa da legenda, um em cima do outro
    const z = zoomDe(cena.camera, lq, n);
    const tela = (b: Caixa): Caixa => [540 + (b[0] - 540) * z, 960 + (b[1] - 960) * z, 540 + (b[2] - 540) * z, 960 + (b[3] - 960) * z];
    type Imp = { nome: string; b: Caixa; dono?: ItemPlano; ajuste: string; corpo?: Caixa };
    const imp: Imp[] = [];
    cena.itens.forEach((it) => imp.push({ nome: it.tipo === "pessoa" ? `rosto de ${it.nome}` : it.nome, b: tela(it.caixa), dono: it, corpo: it.tipo === "pessoa" ? tela([it.x - 150 * it.s, it.y - 560 * it.s, it.x + 150 * it.s, it.y - 110 * it.s]) : undefined, ajuste: it.tipo === "pessoa" ? "Apague \"x\", \"y\" e \"escala\" desse item e use so \"lugar\" (esquerda, centro, direita) e \"tamanho\" (pequeno, medio, grande, rosto)." : "Apague \"x\", \"y\" e \"escala\" desse item e use so \"lugar\" e \"tamanho\"." }));
    cena.textos.forEach((t) => imp.push({ nome: t.rotulo, b: tela(t.caixa), ajuste: "Mude o \"lugar\" do texto ou encurte." }));
    for (const m of imp) {
      const [x0, y0, x1, y1] = m.b, area = Math.max(1, (x1 - x0) * (y1 - y0));
      const dentro = Math.max(0, Math.min(x1, W) - Math.max(x0, 0)) * Math.max(0, Math.min(y1, H) - Math.max(y0, 0));
      const fora = 1 - dentro / area;
      if (fora > 0.1) p("FALHOU", `${m.nome} esta ${Math.round(fora * 100)}% FORA DO QUADRO (ocupa x ${Math.round(x0)} a ${Math.round(x1)}, y ${Math.round(y0)} a ${Math.round(y1)}; o quadro vai de 0 a ${W} e de 0 a ${H})`, m.ajuste);
      else if (y0 < 110) p("AVISO", `${m.nome} encosta no topo (y ${Math.round(y0)}); o TikTok cobre os primeiros ~110 px`, "Troque o lugar \"alto...\" por \"centro\"/\"esquerda\"/\"direita\", ou diminua o tamanho.");
      const naFaixa = Math.max(0, Math.min(y1, FAIXA[1]) - Math.max(y0, FAIXA[0])) / Math.max(1, y1 - y0);
      if (naFaixa > 0.12 && fora <= 0.9) p("FALHOU", `${m.nome} esta ${Math.round(naFaixa * 100)}% DENTRO DA FAIXA DA LEGENDA (y ${Math.round(y0)} a ${Math.round(y1)}; a legenda ocupa y ${FAIXA[0]} a ${FAIXA[1]})`, m.ajuste);
    }
    for (let a = 0; a < imp.length; a++) for (let b = a + 1; b < imp.length; b++) {
      const pa = imp[a].dono?.tipo === "pessoa", pb = imp[b].dono?.tipo === "pessoa", misto = pa !== pb; // pessoa x objeto/texto: conta o corpo
      if (imp[a].dono && imp[b].dono && (imp[a].dono!.sobre === imp[b].dono!.nome || imp[b].dono!.sobre === imp[a].dono!.nome)) continue;
      const A = misto && pa ? imp[a].corpo! : imp[a].b, B = misto && pb ? imp[b].corpo! : imp[b].b;
      const inter = Math.max(0, Math.min(A[2], B[2]) - Math.max(A[0], B[0])) * Math.max(0, Math.min(A[3], B[3]) - Math.max(A[1], B[1]));
      const menor = Math.min((A[2] - A[0]) * (A[3] - A[1]), (B[2] - B[0]) * (B[3] - B[1]));
      if (inter / Math.max(1, menor) > (misto ? 0.15 : 0.3)) p("FALHOU", `${imp[a].nome} e ${imp[b].nome} estao UM EM CIMA DO OUTRO (${Math.round((inter / menor) * 100)}% de sobreposicao)`, "Ponha cada um num \"lugar\" diferente (ex.: um \"esquerda\", outro \"direita\"; ou um \"alto\" e outro \"baixo\"), ou diminua o \"tamanho\" de um deles. Para um objeto ficar apoiado em outro (gato no sofa), use \"sobre\": \"<objeto de baixo>\". Para a pessoa ter o objeto na mao, use \"segura\".");
    }
    const ant = cenas[cenas.length - 1];
    if (ant && !ant.titulo && ant.cenario === cena.cenario && JSON.stringify(ant.itens.map((q) => [q.nome, q.x, q.y, q.s])) === JSON.stringify(cena.itens.map((q) => [q.nome, q.x, q.y, q.s])) && cena.itens.length)
      p("AVISO", "o desenho e igual ao da cena anterior (mesmo cenario, mesmas pecas, mesmos lugares)", "Mude o enquadramento: troque o tamanho para \"rosto\", troque o cenario ou acrescente um objeto.");

    const nomesCen: Record<string, string> = { praca: "praça com prédios", rua: "rua com casas", parque: "parque", campo: "sítio com cerca", praia: "praia", quintal: "quintal com cerca", ceu: "céu", espaco: "espaço", sala: "sala de casa", quarto: "quarto", cozinha: "cozinha", escola: "sala de aula", loja: "loja com balcão", palco: "palco", hospital: "hospital", liso: "fundo de uma cor só" };
    cena.descricao = [`fundo: ${nomesCen[cena.cenario] ?? cena.cenario}${meta.CENARIOS[cena.cenario]?.interno ? "" : cena.clima === "noite" ? " à noite" : cena.clima === "nublado" ? " com céu nublado" : ""}`, cena.multidao ? `multidão ao fundo${cena.multidao.costas ? " de costas" : ""}` : "", ...cena.itens.map((q) => q.rotulo), ...cena.textos.map((q) => q.rotulo), cena.efeito ? `efeito de ${cena.efeito.nome}` : ""].filter(Boolean).join("; ");
    const NOME_VISUAL: Record<string, string> = { sofa: "sofá", arvore: "árvore", passaro: "passarinho", onibus: "ônibus", relogio: "relógio", lampada: "lâmpada acesa", pao: "pão", papel: "folha de papel", baloes: "balões", trofeu: "troféu", calendario: "folha de calendário", coracao: "coração", "coracao-partido": "coração partido", interrogacao: "ponto de interrogação", zzz: "letras Z de sono", tv: "televisão", dinheiro: "dinheiro", placa: "placa ou painel com texto", casa: "casa desenhada em primeiro plano", bola: "bola", mala: "mala", porta: "porta", cama: "cama", mesa: "mesa", vaso: "planta num vaso", lua: "lua", estrela: "estrela" };
    const vistos = new Set<string>();
    for (const q of cena.itens) {
      const nomeV = q.tipo === "pessoa" ? `uma pessoa ${CABELO_VISUAL[q.props.cabelo] ?? ""}` : (NOME_VISUAL[q.nome] ?? q.nome);
      if (!vistos.has(nomeV)) { vistos.add(nomeV); cena.esperaItens.push(nomeV); }
      if (q.segura && !vistos.has(q.segura.nome)) { vistos.add(q.segura.nome); cena.esperaItens.push(NOME_VISUAL[q.segura.nome] ?? q.segura.nome); }
      for (const tx of [q.props.titulo ?? (q.nome === "calendario" ? "DIA" : undefined), q.props.ate !== undefined ? String(q.props.ate) : q.props.texto ?? (q.nome === "papel" ? "10" : q.nome === "calendario" ? "1" : undefined)]) if (tx !== undefined && ["placa", "papel", "calendario"].includes(q.nome)) cena.esperaTextos.push(String(tx));
    }
    for (const t of cena.textos) cena.esperaTextos.push(t.linhas.join(" "));
    if (cena.cenario === "loja") cena.esperaTextos.push(String(cena.cenarioProps.texto ?? "LOJA"));
    cenas.push(cena);
  });

  // falas sem nenhuma cena propria so sao problema se a cena ficar longa: ja coberto pela duracao.
  return { cenas, problemas, total: nar.total };
}
