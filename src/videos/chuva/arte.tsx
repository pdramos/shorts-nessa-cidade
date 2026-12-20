// arte.tsx — desenhos 2D chapados (SVG) no estilo "Nessa cidade...": contorno azul-marinho grosso, cores pastel,
// olhos azuis grandes. Tudo em unidades do quadro 1080x1920. Nenhum desenho depende do tempo, a nao ser pelos
// numeros que recebe (ex.: cry, open): quem anima e o cenas.tsx.
import React from "react";

export const INK = "#27304f";
export const SW = 7; // espessura do contorno
const st = { stroke: INK, strokeWidth: SW, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

export const PELE = { clara: "#f6c9a4", media: "#d99a6c", escura: "#9c6240" };
export const COR = { amarelo: "#f5b72e", verde: "#58b98a", rosa: "#f08fb0", lilas: "#b99be0", azul: "#5d7fe0", coral: "#f2957c", vermelho: "#e85a4f", turquesa: "#4bbfb4", creme: "#fdebc8", cinza: "#c9cfdd" };

export type Cabelo = "bone" | "coque" | "careca" | "vovo" | "vovó" | "curto" | "cacheado" | "chef" | "cartola" | "bebe" | "quepe";
export type Olhos = "abertos" | "fechados" | "felizes" | "tristes" | "arregalados" | "piscada";
export type Boca = "sorriso" | "aberta" | "o" | "triste" | "reta" | "riso" | "choro" | "fala";
export type Braco = "baixo" | "alto" | "segura" | "ombros" | "aponta";

export type PessoaProps = {
  x: number; y: number; s?: number; camisa?: string; pele?: string; cabelo?: Cabelo; corCabelo?: string;
  olhos?: Olhos; boca?: Boca; choro?: number; braco?: Braco; oculos?: boolean; bigode?: boolean; narizPalhaco?: boolean;
  olhar?: [number, number]; vira?: boolean; saia?: boolean; faixa?: boolean; costas?: boolean; inclina?: number; children?: React.ReactNode;
};

const Olho: React.FC<{ cx: number; tipo: Olhos; olhar: [number, number]; esq: boolean }> = ({ cx, tipo, olhar, esq }) => {
  const cy = -384;
  if (tipo === "fechados" || (tipo === "piscada" && esq)) return <path d={`M ${cx - 30} ${cy + 4} q 30 22 60 0`} fill="none" {...st} />;
  if (tipo === "felizes") return <path d={`M ${cx - 30} ${cy + 10} q 30 -34 60 0`} fill="none" {...st} />;
  const r = tipo === "arregalados" ? 46 : 40, ir = tipo === "arregalados" ? 20 : 25;
  const ox = olhar[0] * 10, oy = olhar[1] * 10;
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="#fff" {...st} strokeWidth={5} />
      <circle cx={cx + ox} cy={cy + oy} r={ir} fill="#4f86e0" stroke={INK} strokeWidth={3} />
      <circle cx={cx + ox} cy={cy + oy} r={ir * 0.48} fill={INK} />
      <circle cx={cx + ox - 9} cy={cy + oy - 10} r={7} fill="#fff" />
      {tipo === "tristes" && <path d={esq ? `M ${cx - 46} ${cy - 22} L ${cx + 40} ${cy - 50} L ${cx + 46} ${cy - 62} L ${cx - 50} ${cy - 62} Z` : `M ${cx + 46} ${cy - 22} L ${cx - 40} ${cy - 50} L ${cx - 46} ${cy - 62} L ${cx + 50} ${cy - 62} Z`} fill="currentColor" stroke={INK} strokeWidth={5} strokeLinejoin="round" />}
    </g>
  );
};

const BocaD: React.FC<{ tipo: Boca }> = ({ tipo }) => {
  const y = -318;
  switch (tipo) {
    case "aberta": case "fala": return <g><path d={`M -34 ${y - 6} q 34 ${tipo === "fala" ? 46 : 62} 68 0 Z`} fill="#8c2f39" {...st} strokeWidth={5} /><path d={`M -16 ${y + 16} q 16 -14 32 0 q -16 14 -32 0`} fill="#f2798a" /></g>;
    case "riso": return <g><path d={`M -46 ${y - 12} q 46 82 92 0 Z`} fill="#8c2f39" {...st} strokeWidth={5} /><path d={`M -38 ${y - 10} h 76 v 10 h -76 Z`} fill="#fff" /><path d={`M -20 ${y + 22} q 20 -16 40 0 q -20 12 -40 0`} fill="#f2798a" /></g>;
    case "o": return <ellipse cx={0} cy={y + 8} rx={16} ry={20} fill="#8c2f39" {...st} strokeWidth={5} />;
    case "triste": return <path d={`M -28 ${y + 16} q 28 -30 56 0`} fill="none" {...st} />;
    case "choro": return <g><path d={`M -38 ${y + 30} q 38 -64 76 0 q -38 16 -76 0 Z`} fill="#8c2f39" {...st} strokeWidth={5} /></g>;
    case "reta": return <path d={`M -24 ${y + 6} h 48`} fill="none" {...st} />;
    default: return <path d={`M -30 ${y - 2} q 30 30 60 0`} fill="none" {...st} />;
  }
};

const CabeloD: React.FC<{ tipo: Cabelo; cor: string }> = ({ tipo, cor }) => {
  switch (tipo) {
    case "bone": return <g><path d="M -112 -446 a 112 84 0 0 1 224 0 Z" fill={cor} {...st} /><path d="M -118 -448 h 270 q 20 0 20 12 q 0 12 -20 12 h -270 Z" fill={cor} {...st} /><circle cx={0} cy={-532} r={11} fill={cor} {...st} strokeWidth={5} /></g>;
    case "quepe": return <g><path d="M -112 -430 q 0 -66 112 -66 q 112 0 112 66 Z" fill={cor} {...st} /><path d="M -124 -430 h 248 v 22 h -248 Z" fill={INK} {...st} /><path d="M -60 -408 q 60 34 120 0" fill={INK} {...st} /></g>;
    case "coque": return <g><circle cx={0} cy={-520} r={44} fill={cor} {...st} /><path d="M -122 -392 a 122 112 0 0 1 244 0 q -60 -70 -122 -66 q -62 -4 -122 66 Z" fill={cor} {...st} /></g>;
    case "vovó": return <g><circle cx={0} cy={-516} r={40} fill={cor} {...st} /><path d="M -124 -380 a 124 114 0 0 1 248 0 q -40 -74 -124 -74 q -84 0 -124 74 Z" fill={cor} {...st} /></g>;
    case "careca": case "vovo": return <g><path d="M -122 -400 q -30 4 -26 44 q 22 6 30 -20 Z" fill={cor} {...st} /><path d="M 122 -400 q 30 4 26 44 q -22 6 -30 -20 Z" fill={cor} {...st} /></g>;
    case "curto": return <path d="M -122 -390 a 122 112 0 0 1 244 0 q -16 -40 -60 -52 q -20 26 -74 22 q -70 -4 -110 30 Z" fill={cor} {...st} />;
    case "cacheado": return <g fill={cor} {...st}>{[[-104, -430], [-70, -476], [-24, -500], [26, -500], [72, -474], [106, -428]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={44} />)}<path d="M -116 -410 a 116 90 0 0 1 232 0 Z" strokeWidth={0} /></g>;
    case "chef": return <g><path d="M -92 -458 q -60 -10 -44 -70 q 14 -54 70 -36 q 24 -50 76 -34 q 62 -22 76 42 q 44 30 0 98 Z" fill="#fff" {...st} /><path d="M -96 -476 h 192 v 50 h -192 Z" fill="#fff" {...st} /></g>;
    case "cartola": return <g><path d="M -84 -468 v -128 h 168 v 128 Z" fill={INK} {...st} /><path d="M -84 -494 h 168 v 26 h -168 Z" fill="#e85a4f" /><path d="M -140 -468 h 280 v 22 h -280 Z" fill={INK} {...st} /></g>;
    case "bebe": return <path d="M -12 -492 q 8 -40 34 -26 q -22 4 -16 28" fill="none" {...st} />;
  }
};

export const Pessoa: React.FC<PessoaProps> = (p) => {
  const s = p.s ?? 1, camisa = p.camisa ?? COR.amarelo, pele = p.pele ?? PELE.clara;
  const olhos = p.olhos ?? "abertos", boca = p.boca ?? "sorriso", braco = p.braco ?? "baixo", olhar = p.olhar ?? [0, 0];
  const corCab = p.corCabelo ?? (p.cabelo === "bone" ? COR.vermelho : "#6b4a3a");
  const choro = p.choro ?? 0;
  const bracoD = (lado: 1 | -1) => {
    const up = braco === "alto" || (braco === "segura" && lado === 1) || (braco === "aponta" && lado === 1);
    if (braco === "ombros") return <g><path d={`M ${lado * 84} -262 q ${lado * 62} 10 ${lado * 78} -44`} fill="none" stroke={INK} strokeWidth={50} strokeLinecap="round" /><path d={`M ${lado * 84} -262 q ${lado * 62} 10 ${lado * 78} -44`} fill="none" stroke={camisa} strokeWidth={36} strokeLinecap="round" /><circle cx={lado * 164} cy={-312} r={22} fill={pele} {...st} strokeWidth={5} /></g>;
    if (up) return <g><path d={`M ${lado * 82} -260 q ${lado * 60} -30 ${lado * 62} -120`} fill="none" stroke={INK} strokeWidth={50} strokeLinecap="round" /><path d={`M ${lado * 82} -260 q ${lado * 60} -30 ${lado * 62} -120`} fill="none" stroke={camisa} strokeWidth={36} strokeLinecap="round" /><circle cx={lado * 146} cy={-392} r={24} fill={pele} {...st} strokeWidth={5} /></g>;
    return <g><path d={`M ${lado * 92} -262 q ${lado * 20} 60 ${lado * 10} 118`} fill="none" stroke={INK} strokeWidth={50} strokeLinecap="round" /><path d={`M ${lado * 92} -262 q ${lado * 20} 60 ${lado * 10} 118`} fill="none" stroke={camisa} strokeWidth={36} strokeLinecap="round" /><circle cx={lado * 104} cy={-134} r={22} fill={pele} {...st} strokeWidth={5} /></g>;
  };
  return (
    <g transform={`translate(${p.x} ${p.y}) scale(${(p.vira ? -1 : 1) * s} ${s}) rotate(${p.inclina ?? 0})`} style={{ color: pele }}>
      <ellipse cx={0} cy={4} rx={110} ry={16} fill="#000" opacity={0.12} />
      {/* pernas */}
      {[-1, 1].map((l) => <g key={l}><rect x={l * 32 - 24} y={-112} width={48} height={104} rx={10} fill={p.cabelo === "bebe" ? camisa : "#3b4668"} {...st} /><ellipse cx={l * 34 + l * 6} cy={-4} rx={36} ry={16} fill={INK} /></g>)}
      {bracoD(-1)}
      {/* tronco */}
      {p.saia && <path d="M -92 -150 h 184 l 22 62 h -228 Z" fill={INK} {...st} />}
      <rect x={-88} y={-296} width={176} height={196} rx={44} fill={camisa} {...st} />
      {p.faixa && <path d="M -86 -270 L 60 -104 h 28 v -30 L -60 -292 Z" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />}
      {!p.costas && !p.faixa && <rect x={-28} y={-196} width={56} height={40} rx={10} fill="none" {...st} strokeWidth={5} />}
      {bracoD(1)}
      {/* cabeca */}
      <ellipse cx={0} cy={-392} rx={120} ry={110} fill={pele} {...st} />
      {(p.cabelo === "curto" || p.cabelo === "cacheado" || p.cabelo === "coque" || p.cabelo === "vovó") && p.costas && <ellipse cx={0} cy={-392} rx={120} ry={110} fill={corCab} {...st} />}
      {!p.costas && <>
        <ellipse cx={-82} cy={-336} rx={24} ry={15} fill="#f2798a" opacity={0.45} />
        <ellipse cx={82} cy={-336} rx={24} ry={15} fill="#f2798a" opacity={0.45} />
        {choro > 0 && [-1, 1].map((l) => <path key={l} d={`M ${l * 48 - 12} -350 q ${l * -4} ${50 * choro} ${l * 6} ${96 * choro} h 22 q ${l * 6} ${-50 * choro} 2 ${-96 * choro} Z`} fill="#7cc4f5" stroke="#3f8fd0" strokeWidth={4} />)}
        <Olho cx={-50} tipo={olhos} olhar={olhar} esq={true} />
        <Olho cx={50} tipo={olhos} olhar={olhar} esq={false} />
        {p.oculos && <g fill="none" stroke={p.cabelo === "vovó" ? "#e85a4f" : INK} strokeWidth={6}><circle cx={-50} cy={-384} r={48} /><circle cx={50} cy={-384} r={48} /><path d="M -2 -384 h 4" /></g>}
        {p.narizPalhaco ? <circle cx={0} cy={-348} r={26} fill="#e8352f" {...st} strokeWidth={5} /> : null}
        {p.bigode && <path d="M -44 -332 q 22 -22 44 -4 q 22 -18 44 4 q -22 16 -44 4 q -22 12 -44 -4 Z" fill={corCab} {...st} strokeWidth={5} />}
        <g transform={p.bigode ? "translate(0 14)" : undefined}><BocaD tipo={boca} /></g>
      </>}
      {p.cabelo && !(p.costas && (p.cabelo === "curto" || p.cabelo === "cacheado")) && <CabeloD tipo={p.cabelo} cor={p.cabelo === "careca" || p.cabelo === "vovo" || p.cabelo === "vovó" ? (p.corCabelo ?? "#e9e9ee") : corCab} />}
      {p.children}
    </g>
  );
};

// ---------------------------------------------------------------- cenario
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const PREDIOS = ["#f2a38c", "#8fd0c0", "#c4a9e8", "#f6c95a", "#f29bb7", "#9fc3ee", "#f0b48a", "#a8dcb0"];

export const Predio: React.FC<{ x: number; base: number; w: number; h: number; cor: string; seed: number; noite?: boolean }> = ({ x, base, w, h, cor, seed, noite }) => {
  const cols = Math.max(2, Math.round(w / 78)), rows = Math.max(2, Math.floor((h - 60) / 96));
  const cw = w / (cols + 0.5), telhado = rnd(seed) > 0.5;
  return (
    <g>
      <rect x={x} y={base - h} width={w} height={h} fill={cor} {...st} strokeWidth={5} />
      {telhado ? <path d={`M ${x - 12} ${base - h} L ${x + w / 2} ${base - h - 70} L ${x + w + 12} ${base - h} Z`} fill="#d9634f" {...st} strokeWidth={5} /> : <rect x={x - 8} y={base - h - 18} width={w + 16} height={22} fill={cor} {...st} strokeWidth={5} />}
      {Array.from({ length: rows * cols }, (_, k) => {
        const c = k % cols, r = Math.floor(k / cols), aceso = rnd(seed * 7 + k) > 0.72;
        const wx = x + cw * 0.5 + c * cw - 4, wy = base - h + 34 + r * 96;
        return <g key={k}><rect x={wx} y={wy} width={cw * 0.62} height={62} rx={4} fill={aceso ? "#ffe27a" : noite ? "#5a6591" : "#eaf3ff"} stroke={INK} strokeWidth={4} /><path d={`M ${wx + cw * 0.31} ${wy} v 62 M ${wx} ${wy + 31} h ${cw * 0.62}`} stroke={INK} strokeWidth={3} /></g>;
      })}
    </g>
  );
};

export const Bandeirinhas: React.FC<{ y: number; x0?: number; x1?: number }> = ({ y, x0 = -40, x1 = 1120 }) => (
  <g>
    <path d={`M ${x0} ${y} Q ${(x0 + x1) / 2} ${y + 70} ${x1} ${y}`} fill="none" stroke={INK} strokeWidth={4} />
    {Array.from({ length: 12 }, (_, i) => { const t = (i + 0.5) / 12, x = x0 + (x1 - x0) * t, yy = y + 70 * 2 * t * (1 - t) * 1; return <path key={i} d={`M ${x - 22} ${yy + 2} h 44 l -22 46 Z`} fill={["#e85a4f", "#f5b72e", "#58b98a", "#5d7fe0", "#f08fb0", "#b99be0"][i % 6]} stroke={INK} strokeWidth={4} strokeLinejoin="round" />; })}
  </g>
);

/** Praca da cidade: ceu, predios, bandeirinhas e chao de lajota. horizonte = y onde o chao comeca. */
export const Cidade: React.FC<{ horizonte?: number; ceu?: [string, string]; seed?: number; seca?: boolean; noite?: boolean; semBandeira?: boolean }> = ({ horizonte = 1080, ceu = ["#8fd3f4", "#fde9c9"], seed = 1, seca, noite, semBandeira }) => {
  let x = -60; const pr: React.ReactNode[] = [];
  for (let i = 0; x < 1140; i++) { const w = 150 + rnd(seed + i) * 110, h = 420 + rnd(seed * 3 + i) * 380; pr.push(<Predio key={i} x={x} base={horizonte} w={w} h={h} cor={PREDIOS[(i + seed) % PREDIOS.length]} seed={seed * 11 + i} noite={noite} />); x += w; }
  const chao = seca ? "#e6c58d" : "#f3dfb6";
  return (
    <g>
      <defs><linearGradient id={`ceu${seed}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={ceu[0]} /><stop offset="1" stopColor={ceu[1]} /></linearGradient></defs>
      <rect x={-200} y={-200} width={1480} height={horizonte + 200} fill={`url(#ceu${seed})`} />
      {pr}
      {!semBandeira && <Bandeirinhas y={horizonte - 470} />}
      <rect x={-200} y={horizonte} width={1480} height={1920 - horizonte + 300} fill={chao} />
      <path d={`M -200 ${horizonte} h 1480`} stroke={INK} strokeWidth={6} />
      {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M -200 ${horizonte + 60 + i * i * 22 + i * 60} h 1480`} stroke="#d9c08e" strokeWidth={4} />)}
      {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M ${540 + (i - 5) * 120} ${horizonte} L ${540 + (i - 5) * 330} 2300`} stroke="#d9c08e" strokeWidth={4} />)}
    </g>
  );
};

/** Interior simples: parede lisa com rodape e piso. */
export const Sala: React.FC<{ parede: string; piso: string; horizonte?: number; listras?: string }> = ({ parede, piso, horizonte = 1250, listras }) => (
  <g>
    <rect x={-200} y={-200} width={1480} height={horizonte + 200} fill={parede} />
    {listras && Array.from({ length: 12 }, (_, i) => <rect key={i} x={-160 + i * 120} y={-200} width={50} height={horizonte + 200} fill={listras} opacity={0.5} />)}
    <rect x={-200} y={horizonte} width={1480} height={1100} fill={piso} />
    <path d={`M -200 ${horizonte} h 1480`} stroke={INK} strokeWidth={6} />
  </g>
);

export const Nuvem: React.FC<{ x: number; y: number; s?: number; cor?: string }> = ({ x, y, s = 1, cor = "#fff" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -150 30 q -60 0 -60 -50 q 0 -50 60 -52 q 10 -70 90 -66 q 50 -50 110 -6 q 80 -10 86 62 q 54 8 50 58 q -4 54 -66 54 Z" fill={cor} {...st} />
  </g>
);

/** Chuva: tracos caindo. f = frame (anima). area em x0..x1, y0..y1. */
export const Chuva: React.FC<{ f: number; x0?: number; x1?: number; y0?: number; y1?: number; n?: number; forca?: number }> = ({ f, x0 = -50, x1 = 1130, y0 = -100, y1 = 1960, n = 70, forca = 1 }) => (
  <g stroke="#6fb7ee" strokeWidth={7} strokeLinecap="round" opacity={0.85 * Math.min(1, forca)}>
    {Array.from({ length: Math.round(n * Math.min(1, forca)) }, (_, i) => {
      const x = x0 + rnd(i * 3.1) * (x1 - x0), v = 46 + rnd(i * 5.7) * 26, h = y1 - y0 + 120;
      const y = y0 + ((rnd(i * 9.3) * h + f * v) % h) - 60;
      return <path key={i} d={`M ${x} ${y} l -8 46`} />;
    })}
  </g>
);

export const GuardaChuva: React.FC<{ x: number; y: number; s?: number; cor?: string; aberto?: number }> = ({ x, y, s = 1, cor = COR.vermelho, aberto = 1 }) => {
  const a = Math.max(0.12, aberto);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M 0 -20 V 230" stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <g transform={`scale(${a} ${0.55 + 0.45 * a})`}>
        <path d="M -210 0 a 210 170 0 0 1 420 0 q -35 -34 -70 0 q -35 -34 -70 0 q -35 -34 -70 0 q -35 -34 -70 0 q -35 -34 -70 0 q -35 -34 -70 0 Z" fill={cor} {...st} />
        <path d="M -70 0 q 10 -120 70 -168 M 70 0 q -10 -120 -70 -168" fill="none" stroke={INK} strokeWidth={4} opacity={0.5} />
      </g>
      <circle cx={0} cy={-172 * (0.55 + 0.45 * a)} r={9} fill={INK} />
    </g>
  );
};

export const Sol: React.FC<{ x: number; y: number; r?: number; f?: number }> = ({ x, y, r = 150, f = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <g transform={`rotate(${f * 0.6})`}>{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M 0 ${-r - 26} L 26 ${-r - 110} L -26 ${-r - 110} Z`} transform={`rotate(${i * 30})`} fill="#ffc93c" {...st} strokeWidth={5} />)}</g>
    <circle r={r} fill="#ffd95a" {...st} />
  </g>
);

export const Balao: React.FC<{ x: number; y: number; w: number; h: number; ponta?: number; children?: React.ReactNode; cor?: string }> = ({ x, y, w, h, ponta = 0, children, cor = "#fff" }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M ${ponta - 26} ${h / 2 - 6} L ${ponta * 1.5} ${h / 2 + 64} L ${ponta + 26} ${h / 2 - 6} Z`} fill={cor} {...st} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={34} fill={cor} {...st} />
    <path d={`M ${ponta - 21} ${h / 2 - 8} h 42 v 10 h -42 Z`} fill={cor} />
    {children}
  </g>
);

export const Texto: React.FC<{ x: number; y: number; size: number; cor?: string; children: React.ReactNode; rot?: number; peso?: number; contorno?: boolean }> = ({ x, y, size, cor = INK, children, rot = 0, peso = 800, contorno }) => (
  <text x={x} y={y} fontSize={size} fill={cor} textAnchor="middle" fontFamily="Poppins, 'Segoe UI', Arial, sans-serif" fontWeight={peso} transform={`rotate(${rot} ${x} ${y})`} stroke={contorno ? INK : "none"} strokeWidth={contorno ? size * 0.16 : 0} paintOrder="stroke" strokeLinejoin="round">{children}</text>
);

export const Quadro: React.FC<{ x: number; y: number; w: number; h: number; children?: React.ReactNode }> = ({ x, y, w, h, children }) => (
  <g transform={`translate(${x} ${y})`}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={10} fill="#2f6b4f" stroke="#a8683c" strokeWidth={18} /><rect x={-w / 2 - 9} y={-h / 2 - 9} width={w + 18} height={h + 18} rx={14} fill="none" {...st} strokeWidth={5} />{children}</g>
);

export const Microfone: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}><rect x={-13} y={0} width={26} height={110} rx={10} fill={INK} /><circle cx={0} cy={-18} r={34} fill="#c9cfdd" {...st} /><path d="M -30 -18 h 60 M -24 -34 h 48 M -24 -2 h 48" stroke={INK} strokeWidth={4} /></g>
);

export const Tomateiro: React.FC<{ x: number; y: number; s?: number; murcho?: number }> = ({ x, y, s = 1, murcho = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={`M 0 0 q ${-10 + murcho * 60} -160 ${murcho * 120} ${-300 + murcho * 120}`} fill="none" stroke={murcho > 0.5 ? "#9a8450" : "#3f9a5a"} strokeWidth={16} strokeLinecap="round" />
    {[[-70, -120, -30], [64, -170, 25], [-60, -230, -20]].map(([a, b, r], i) => <ellipse key={i} cx={a + murcho * 30} cy={b + murcho * 70} rx={56} ry={26} transform={`rotate(${r + murcho * 50} ${a} ${b})`} fill={murcho > 0.5 ? "#b9a56a" : "#58b98a"} {...st} strokeWidth={5} />)}
    {murcho < 0.5 && [[-40, -70], [50, -110], [10, -200]].map(([a, b], i) => <g key={i}><circle cx={a} cy={b} r={34} fill="#e8453c" {...st} strokeWidth={5} /><path d={`M ${a - 12} ${b - 30} l 12 -12 l 12 12`} fill="none" stroke="#3f9a5a" strokeWidth={7} strokeLinecap="round" /><circle cx={a - 10} cy={b - 10} r={7} fill="#fff" opacity={0.7} /></g>)}
  </g>
);
