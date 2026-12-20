// Motor.tsx — desenha um video inteiro a partir da receita (cenas.json) e da narracao (narracao.json).
// Nao ha nada especifico de um video aqui: video novo = pasta nova em src/videos/ com roteiro.json e cenas.json.
// As posicoes e os tempos vem do plano.ts (o mesmo que scripts/conferir.mjs confere).
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import { AbsoluteFill, Audio, Composition, continueRender, delayRender, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { Pessoa, PessoaProps, Chuva, Balao, Texto, Olhos } from "../videos/chuva/arte";
import * as META from "./meta";
import { planejar, zoomDe, CenaPlano, ItemPlano, TextoPlano } from "./plano";
import { PECAS } from "./pecas";
import { CENARIOS, Clima } from "./cenarios";

const FPS = 30, W = META.W, H = META.H;
const PROPS = getInputProps() as { qa?: boolean };

const fonte = delayRender("fonte Poppins (receita)");
if (typeof document !== "undefined") {
  Promise.all(["poppins-latin-800-normal.woff2", "poppins-latin-ext-800-normal.woff2"].map((f) => {
    const ff = new FontFace("Poppins", `url(${staticFile("fonts/" + f)}) format("woff2")`, { weight: "800" });
    return ff.load().then((x) => document.fonts.add(x));
  })).then(() => continueRender(fonte)).catch(() => continueRender(fonte));
}

const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (x: number) => 1 - (1 - cl(x)) ** 3;
const pop = (lf: number, start: number, dur = 9) => { const x = cl((lf - start) / dur); return x <= 0 ? 0 : 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2; };
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const pisca = (lf: number, ph = 0): Olhos => ((lf + ph * 17) % 78 < 4 ? "fechados" : "abertos");

// ---------------------------------------------------------------- legenda (igual a do video Chuva)
type Pal = { w: string; a: number; b: number };
const pedacos = (falas: any[]) => {
  const out: { a: number; b: number; pal: Pal[] }[] = [];
  falas.forEach((f, fi) => {
    let cur: Pal[] = [];
    const fecha = (fim: number) => { if (cur.length) out.push({ a: cur[0].a, b: fim, pal: cur }); cur = []; };
    f.words.forEach((w: Pal, i: number) => {
      const letras = cur.reduce((s, x) => s + x.w.length + 1, 0) + w.w.length;
      if (cur.length >= 3 || (cur.length && letras > 17)) fecha(w.a);
      cur.push(w);
      if (/[.,!?:]$/.test(w.w) && i < f.words.length - 1) fecha(f.words[i + 1].a);
    });
    fecha(Math.min(f.b + 0.25, fi + 1 < falas.length ? falas[fi + 1].a : f.b + 0.6));
  });
  return out;
};
const Legenda: React.FC<{ ped: ReturnType<typeof pedacos> }> = ({ ped }) => {
  const t = useCurrentFrame() / FPS;
  const p = ped.find((x) => t >= x.a && t < x.b);
  if (!p) return null;
  const k = Math.min(1, ((t - p.a) * FPS) / 3), scale = 0.9 + 0.1 * (1 - (1 - k) ** 3);
  let atual = 0; p.pal.forEach((w, i) => { if (t >= w.a) atual = i; });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 1420 }}>
      <div style={{ fontFamily: "Poppins, 'Segoe UI', Arial, sans-serif", fontWeight: 800, fontSize: 78, lineHeight: 1.1, textAlign: "center", maxWidth: 980, transform: `scale(${scale})`, WebkitTextStroke: "16px #1d2440", paintOrder: "stroke fill", letterSpacing: -1 }}>
        {p.pal.map((w, i) => <span key={i} style={{ color: i === atual ? "#ffd23f" : "#ffffff" }}>{w.w}{i < p.pal.length - 1 ? " " : ""}</span>)}
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- pedacos da cena
const POVO = ["mae", "pai", "menina", "vizinho", "vizinha", "avó", "professora", "motorista"].map((n) => META.ELENCO[n]);
const defParaProps = (d: META.PessoaDef): Partial<PessoaProps> => ({ cabelo: d.cabelo as PessoaProps["cabelo"], camisa: META.CORES[d.camisa ?? "amarelo"] ?? d.camisa, pele: META.PELES[d.pele ?? "clara"], corCabelo: d.corCabelo, oculos: d.oculos, bigode: d.bigode, saia: d.saia });

const Multidao: React.FC<{ lf: number; m: Record<string, any> }> = ({ lf, m }) => {
  const filas = m.costas ? [[1840, 1.05, 5], [1650, 0.85, 6]] : [[1400, 0.86, 5], [1270, 0.72, 6], [1150, 0.6, 5]];
  return (
    <g>{[...filas].reverse().map(([y, s, n], r) => Array.from({ length: n }, (_, c) => {
      const i = r * 7 + c, dx = 1080 / 5;
      return <Pessoa key={i} {...defParaProps(POVO[(i * 3 + r) % POVO.length])} x={dx * (c + 0.5) - (n === 6 ? dx / 2 : 0)} y={y + Math.sin(lf / 9 + i) * 3} s={s} costas={m.costas} olhos={m.olhos ?? pisca(lf, i)} boca={m.boca ?? "reta"} choro={m.choro ? ease((lf - (i % 5) * 2) / 10) : 0} />;
    }))}</g>
  );
};

const Titulo: React.FC<{ lf: number }> = ({ lf }) => (
  <g>
    <rect x={-200} y={-200} width={1480} height={2320} fill="#2c2f6b" />
    {Array.from({ length: 9 }, (_, i) => <g key={i}><rect x={-40 + i * 130} y={1180 + ((i * 53) % 5) * 60} width={118} height={900} fill={i % 2 ? "#3a3d86" : "#34377a"} />
      {Array.from({ length: 5 }, (_, j) => ((i * 7 + j * 3) % 4 < 2) && <rect key={j} x={-14 + i * 130 + (j % 2) * 52} y={1240 + ((i * 53) % 5) * 60 + j * 74} width={26} height={30} fill={(lf + i * 5 + j * 9) % 40 < 30 ? "#ffd23f" : "#6b6fa8"} />)}</g>)}
    <g transform={`translate(540 760) scale(${0.9 + 0.1 * pop(lf, 0, 10)})`}>
      <Texto x={0} y={0} size={170} cor="#fff">Nessa</Texto>
      <Texto x={0} y={175} size={170} cor="#ffd23f">cidade{".".repeat(1 + Math.min(2, Math.floor(lf / 6)))}</Texto>
    </g>
  </g>
);

const Item: React.FC<{ it: ItemPlano; lf: number; n: number; k: number }> = ({ it, lf, n, k }) => {
  if (lf < it.entra) return null;
  const t = lf - it.entra;
  let dx = 0, dy = 0, rot = 0, sc = it.entra > 0 && it.efeito !== "cai" && it.efeito !== "desliza" ? pop(lf, it.entra) : 1;
  switch (it.efeito) {
    case "pula": dy = -Math.abs(Math.sin(lf / 4)) * 46 * Math.min(1.4, it.s + 0.4); break;
    case "treme": dx = Math.sin(lf * 1.7) * 7; rot = Math.sin(lf * 1.3) * 1.6; break;
    case "gira": rot = lf * 7; break;
    case "flutua": dy = Math.sin(lf / 11 + k) * 20; rot = Math.sin(lf / 17 + k) * 3; break;
    case "cai": { const x = cl(t / 13); dy = -1500 * (1 - x) ** 2 + (x >= 1 ? -Math.abs(Math.sin((t - 13) / 2.4)) * 26 * Math.exp(-(t - 13) / 7) : 0); break; }
    case "desliza": dx = (it.x < 540 ? -1 : 1) * 900 * (1 - ease(t / 13)); break;
    case "pulsa": sc *= 1 + 0.08 * Math.sin(lf / 3); break;
  }
  if (it.tipo === "pessoa") {
    const mudou = it.muda && lf >= it.muda.f, p = { ...it.props, ...(mudou ? it.muda!.props : {}) };
    const choro = (p.choro ?? 0) * (mudou && it.muda!.props.choro !== undefined ? ease((lf - it.muda!.f) / 10) : ease((t + 6) / 10));
    const boca = p.boca === "fala" ? (lf % 8 < 4 ? "fala" : "reta") : p.boca;
    const olhos = p.olhos === undefined || p.olhos === "abertos" ? pisca(lf, k) : p.olhos;
    const cy = -300 * it.s, quieto = !it.efeito ? Math.sin(lf / 9 + k) * 4 * it.s : 0;
    return (
      <g transform={`translate(${it.x + dx} ${it.y + dy + quieto}) translate(0 ${cy}) rotate(${rot}) scale(${sc}) translate(0 ${-cy})`}>
        <Pessoa x={0} y={0} s={it.s} vira={it.vira} cabelo={p.cabelo} camisa={p.camisa} pele={p.pele} corCabelo={p.corCabelo} oculos={p.oculos} bigode={p.bigode} saia={p.saia} faixa={p.faixa} narizPalhaco={p.narizPalhaco} costas={p.costas} olhos={olhos} boca={boca} braco={p.braco} choro={choro} />
        {it.segura && PECAS[it.segura.nome] && <g transform={`translate(${it.segura.x - it.x} ${it.segura.y - it.y}) scale(${it.segura.s})`}>{React.createElement(PECAS[it.segura.nome], { f: lf, n, ...it.segura.props })}</g>}
      </g>
    );
  }
  const Peca = PECAS[it.nome];
  if (!Peca) return null;
  return <g transform={`translate(${it.x + dx} ${it.y + dy}) rotate(${rot}) scale(${(it.vira ? -1 : 1) * it.s * sc} ${it.s * sc})`}><Peca f={t} n={n - it.entra} {...it.props} /></g>;
};

const TextoCena: React.FC<{ t: TextoPlano; lf: number; k: number }> = ({ t, lf, k }) => {
  if (lf < t.entra) return null;
  const s = pop(lf, t.entra, 8);
  if (t.tipo === "letreiro") return <g transform={`translate(${t.x} ${t.y}) scale(${s}) rotate(${(k % 2 ? 5 : -5) + Math.sin(lf / 6) * 1.5})`}><Texto x={0} y={0} size={t.size} cor={t.cor} contorno>{t.linhas[0]}</Texto></g>;
  return (
    <g transform={`translate(${t.x} ${t.y}) scale(${s})`}><Balao x={0} y={0} w={t.w} h={t.h} ponta={t.ponta}>
      {t.linhas.map((l, i) => <Texto key={i} x={0} y={(i - (t.linhas.length - 1) / 2) * 74 + 22} size={t.size}>{l}</Texto>)}
    </Balao></g>
  );
};

const EfeitoCena: React.FC<{ nome: string; lf: number }> = ({ nome, lf }) => {
  if (lf < 0) return null;
  const forca = cl(lf / 10);
  if (nome === "chuva") return <Chuva f={lf} n={70} forca={forca} />;
  const N = nome === "neve" ? 60 : nome === "coracoes" ? 20 : 46;
  return (
    <g opacity={forca}>{Array.from({ length: N }, (_, i) => {
      const x = rnd(i * 3.1) * 1180 - 50 + Math.sin(lf / 14 + i) * 30, v = (nome === "neve" ? 7 : 12) + rnd(i * 5.7) * 8;
      const sobe = nome === "coracoes", y0 = (rnd(i * 9.3) * 2100 + lf * v) % 2100, y = sobe ? 2000 - y0 : y0 - 90;
      if (nome === "neve") return <circle key={i} cx={x} cy={y} r={7 + rnd(i) * 9} fill="#fff" opacity={0.9} />;
      if (sobe) return <path key={i} d="M 0 30 C -52 -6 -30 -44 0 -18 C 30 -44 52 -6 0 30 Z" transform={`translate(${x} ${y}) scale(${0.7 + rnd(i) * 0.7})`} fill="#e8453c" stroke="#27304f" strokeWidth={4} opacity={0.9} />;
      return <rect key={i} x={x} y={y} width={22} height={34} rx={5} fill={["#e85a4f", "#f5b72e", "#58b98a", "#5d7fe0", "#f08fb0", "#b99be0"][i % 6]} transform={`rotate(${lf * (4 + (i % 5)) + i * 40} ${x + 11} ${y + 17})`} />;
    })}</g>
  );
};

export const DesenhaCena: React.FC<{ cena: CenaPlano; lf: number }> = ({ cena, lf }) => {
  if (cena.titulo) return <Titulo lf={lf} />;
  const cen = (CENARIOS[cena.cenario] ?? CENARIOS.liso)({ clima: cena.clima as Clima, f: lf, ...cena.cenarioProps });
  return (
    <g>
      {cen.fundo}
      {cena.multidao && !cena.multidao.costas && <Multidao lf={lf} m={cena.multidao} />}
      {cena.itens.map((it, k) => <Item key={k} it={it} lf={lf} n={cena.n} k={k} />)}
      {cen.frente}
      {cena.multidao && cena.multidao.costas && <Multidao lf={lf} m={cena.multidao} />}
      {cena.efeito && <EfeitoCena nome={cena.efeito.nome} lf={lf - cena.efeito.f} />}
      {cena.textos.map((t, k) => <TextoCena key={k} t={t} lf={lf} k={k} />)}
    </g>
  );
};

/** Registra a composicao de um video de receita. id = nome da pasta em src/videos/. */
export const criaVideo = (pasta: string, receita: any, nar: any) => {
  const plano = planejar(receita, nar, META, FPS);
  const ped = pedacos(nar.falas);
  const total = Math.ceil(nar.total * FPS);
  const Clip: React.FC = () => {
    const f = useCurrentFrame();
    let i = 0; while (i + 1 < plano.cenas.length && f >= plano.cenas[i + 1].f0) i++;
    const cena = plano.cenas[i];
    if (!cena) return <AbsoluteFill style={{ background: "#27304f" }} />;
    const lf = f - cena.f0;
    const z = zoomDe(cena.camera, lf, cena.n) * (1 + 0.07 * (1 - Math.min(1, lf / 6)) ** 3);
    const tx = cena.camera === "treme" ? Math.sin(lf * 2.3) * 9 : 0, ty = cena.camera === "treme" ? Math.cos(lf * 2.9) * 7 : 0;
    return (
      <AbsoluteFill style={{ background: "#27304f" }}>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
          <g transform={`translate(${540 + tx} ${960 + ty}) scale(${z}) translate(-540 -960)`}><DesenhaCena cena={cena} lf={lf} /></g>
        </svg>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(20,24,50,0.38) 100%)" }} />
        {!PROPS.qa && <Legenda ped={ped} />}
        <Audio src={staticFile(`${pasta}/narracao.m4a`)} />
        <Audio src={staticFile(receita.musica ?? "chuva/musica.m4a")} volume={receita.volumeMusica ?? 1.5} loop />
      </AbsoluteFill>
    );
  };
  return <Composition key={pasta} id={pasta} component={Clip} durationInFrames={total} fps={FPS} width={W} height={H} />;
};
