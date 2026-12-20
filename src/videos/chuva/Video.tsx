// Video.tsx — composicao "Chuva": cenas 2D (cenas.tsx) + legenda palavra a palavra + narracao + musica.
import React from "react";
import { AbsoluteFill, Audio, Composition, continueRender, delayRender, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { FPS, W, H, TOTAL, FALAS } from "./tempo";
import { cenaEm } from "./cenas";

const PROPS = getInputProps() as { qa?: boolean };

// Poppins 800 (legenda e textos das cenas), servida de public/fonts
const fonte = delayRender("fonte Poppins");
if (typeof document !== "undefined") {
  Promise.all(["poppins-latin-800-normal.woff2", "poppins-latin-ext-800-normal.woff2"].map((f) => {
    const ff = new FontFace("Poppins", `url(${staticFile("fonts/" + f)}) format("woff2")`, { weight: "800" });
    return ff.load().then((x) => document.fonts.add(x));
  })).then(() => continueRender(fonte)).catch(() => continueRender(fonte));
}

// ---- legenda: pedacos de ate 3 palavras; a palavra falada fica amarela
type Pal = { w: string; a: number; b: number };
const PEDACOS: { a: number; b: number; pal: Pal[] }[] = [];
FALAS.forEach((f, fi) => {
  let cur: Pal[] = [];
  const fecha = (fim: number) => { if (cur.length) PEDACOS.push({ a: cur[0].a, b: fim, pal: cur }); cur = []; };
  f.words.forEach((w, i) => {
    const letras = cur.reduce((s, x) => s + x.w.length + 1, 0) + w.w.length;
    if (cur.length >= 3 || (cur.length && letras > 17)) fecha(w.a);
    cur.push(w);
    if (/[.,!?:]$/.test(w.w) && i < f.words.length - 1) fecha(f.words[i + 1].a);
  });
  fecha(Math.min(f.b + 0.25, fi + 1 < FALAS.length ? FALAS[fi + 1].a : f.b + 0.6));
});

const Legenda: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const p = PEDACOS.find((x) => t >= x.a && t < x.b);
  if (!p) return null;
  const pop = Math.min(1, ((t - p.a) * FPS) / 3), scale = 0.9 + 0.1 * (1 - (1 - pop) ** 3);
  let atual = 0; p.pal.forEach((w, i) => { if (t >= w.a) atual = i; });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 1420 }}>
      <div style={{ fontFamily: "Poppins, 'Segoe UI', Arial, sans-serif", fontWeight: 800, fontSize: 78, lineHeight: 1.1, textAlign: "center", maxWidth: 980, transform: `scale(${scale})`,
        WebkitTextStroke: "16px #1d2440", paintOrder: "stroke fill", letterSpacing: -1 }}>
        {p.pal.map((w, i) => <span key={i} style={{ color: i === atual ? "#ffd23f" : "#ffffff" }}>{w.w}{i < p.pal.length - 1 ? " " : ""}</span>)}
      </div>
    </AbsoluteFill>
  );
};

const Clip: React.FC = () => {
  const f = useCurrentFrame();
  const { cena, lf, n } = cenaEm(f);
  // camera: a da cena, ou um empurrao lento; mais um "tranco" curto de entrada em cada corte
  const [cx, cy, z0] = cena.cam ? cena.cam(lf, n) : [540, 960, 1.02 + lf * 0.0011];
  const z = z0 * (1 + 0.07 * (1 - Math.min(1, lf / 6)) ** 3);
  return (
    <AbsoluteFill style={{ background: "#27304f" }}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        <g transform={`translate(540 960) scale(${z}) translate(${-cx} ${-cy})`}>{cena.draw(lf, (seg) => Math.round(seg * FPS) - Math.round(cena.t * FPS), n)}</g>
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(20,24,50,0.38) 100%)" }} />
      {!PROPS.qa && <Legenda />}
      <Audio src={staticFile("chuva/narracao.m4a")} />
      <Audio src={staticFile("chuva/musica.m4a")} volume={1.5} />
    </AbsoluteFill>
  );
};

export const ChuvaComposition: React.FC = () => (
  <Composition id="Chuva" component={Clip} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />
);
