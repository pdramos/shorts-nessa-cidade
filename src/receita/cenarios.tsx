// cenarios.tsx — os CENARIOS prontos das receitas (fundo da cena inteira, quadro 1080x1920).
// Cada um devolve { fundo, frente? }: "frente" e desenhado por cima das pessoas (ex.: o balcao da loja).
// As pessoas ficam com os pes entre y 1540 e 1780, entao o chao comeca sempre acima disso.
import React from "react";
import { INK, Cidade, Nuvem, Quadro, Texto } from "../videos/chuva/arte";

const S = { stroke: INK, strokeWidth: 7, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const S5 = { ...S, strokeWidth: 5 };
export type Clima = "dia" | "tarde" | "noite" | "nublado";
export type CenarioProps = { clima: Clima; f: number; texto?: string; cor?: string };
type C = (p: CenarioProps) => { fundo: React.ReactNode; frente?: React.ReactNode };
const CEUS: Record<Clima, [string, string]> = { dia: ["#8fd3f4", "#fde9c9"], tarde: ["#ffb35c", "#ffe9a8"], noite: ["#2c2f6b", "#8a6aa8"], nublado: ["#9fb6cf", "#dfe6ee"] };
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const TUDO = { x: -200, y: -200, width: 1480, height: 2320 };

const Ceu: React.FC<{ clima: Clima; ate?: number; f?: number }> = ({ clima, ate = 1200, f = 0 }) => (
  <g>
    <defs><linearGradient id="rceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={CEUS[clima][0]} /><stop offset="1" stopColor={CEUS[clima][1]} /></linearGradient></defs>
    <rect x={-200} y={-200} width={1480} height={ate + 200} fill="url(#rceu)" />
    {clima === "noite" && Array.from({ length: 26 }, (_, i) => <circle key={i} cx={rnd(i) * 1080} cy={rnd(i + 40) * Math.min(ate, 900)} r={3 + rnd(i + 80) * 4} fill="#fff" opacity={0.5 + 0.5 * Math.sin(f / 7 + i)} />)}
    {clima === "nublado" && <g opacity={0.9}><Nuvem x={200} y={260} s={1.3} cor="#c3ccdb" /><Nuvem x={860} y={380} s={1.5} cor="#b3bdcf" /></g>}
    {(clima === "dia" || clima === "tarde") && <g opacity={0.85}><Nuvem x={170} y={250} s={0.8} /><Nuvem x={900} y={400} s={0.65} /></g>}
  </g>
);
/** Escurece o cenario externo a noite (as pessoas, desenhadas depois, continuam claras). */
const Noite: React.FC<{ clima: Clima; y?: number }> = ({ clima, y = -200 }) => (clima === "noite" ? <rect x={-200} y={y} width={1480} height={2320} fill="#1d2260" opacity={0.42} /> : clima === "nublado" ? <rect x={-200} y={y} width={1480} height={2320} fill="#5a6591" opacity={0.14} /> : clima === "tarde" ? <rect x={-200} y={y} width={1480} height={2320} fill="#ff9a3c" opacity={0.1} /> : null);
const Janela: React.FC<{ x: number; y: number; w?: number; h?: number; clima: Clima }> = ({ x, y, w = 300, h = 360, clima }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={14} fill={CEUS[clima][0]} {...S} />
    {clima === "noite" ? <circle cx={w * 0.2} cy={-h * 0.2} r={30} fill="#ffe27a" /> : clima === "nublado" ? <g transform="scale(0.4)"><Nuvem x={0} y={-60} cor="#e7ecf3" /></g> : <circle cx={w * 0.2} cy={-h * 0.2} r={34} fill="#ffd95a" />}
    <path d={`M 0 ${-h / 2} v ${h} M ${-w / 2} 0 h ${w}`} stroke={INK} strokeWidth={7} /><rect x={-w / 2 - 22} y={h / 2 - 6} width={w + 44} height={26} rx={8} fill="#fff" {...S5} />
  </g>
);
const Piso: React.FC<{ y: number; cor: string; tabuas?: boolean }> = ({ y, cor, tabuas }) => (
  <g><rect x={-200} y={y} width={1480} height={1100} fill={cor} /><path d={`M -200 ${y} h 1480`} stroke={INK} strokeWidth={6} />
    {tabuas && Array.from({ length: 9 }, (_, i) => <path key={i} d={`M ${540 + (i - 4) * 150} ${y} L ${540 + (i - 4) * 420} 2200`} stroke={INK} strokeWidth={4} opacity={0.18} />)}</g>
);
const Casinha: React.FC<{ x: number; base: number; w: number; h: number; cor: string; telhado: string }> = ({ x, base, w, h, cor, telhado }) => (
  <g><rect x={x} y={base - h} width={w} height={h} fill={cor} {...S} /><path d={`M ${x - 26} ${base - h} L ${x + w / 2} ${base - h - 150} L ${x + w + 26} ${base - h} Z`} fill={telhado} {...S} />
    <rect x={x + w * 0.38} y={base - 170} width={w * 0.24} height={170} rx={6} fill="#8c5530" {...S5} /><rect x={x + w * 0.1} y={base - h + 60} width={w * 0.22} height={90} rx={6} fill="#eaf3ff" {...S5} /><rect x={x + w * 0.68} y={base - h + 60} width={w * 0.22} height={90} rx={6} fill="#eaf3ff" {...S5} /></g>
);
const Arv: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><rect x={-22} y={-170} width={44} height={170} fill="#a8683c" {...S5} /><circle cx={-70} cy={-220} r={84} fill="#58b98a" {...S} /><circle cx={70} cy={-214} r={80} fill="#58b98a" {...S} /><circle cx={0} cy={-300} r={104} fill="#6cc79a" {...S} /><circle cx={0} cy={-200} r={70} fill="#58b98a" /></g>
);

const praca: C = ({ clima }) => ({ fundo: <Cidade seed={11} ceu={CEUS[clima]} noite={clima === "noite"} seca={clima === "tarde"} /> });

const rua: C = ({ clima, f }) => ({ fundo: (
  <g><Ceu clima={clima} f={f} />
    <Casinha x={-70} base={1080} w={360} h={400} cor="#f6c95a" telhado="#d9634f" /><Casinha x={330} base={1080} w={400} h={470} cor="#9fc3ee" telhado="#7a5ea8" /><Casinha x={770} base={1080} w={370} h={380} cor="#f29bb7" telhado="#d9634f" />
    <rect x={-200} y={1080} width={1480} height={720} fill="#e9e2d4" /><path d="M -200 1080 h 1480" stroke={INK} strokeWidth={6} />
    {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M -200 ${1180 + i * 150} h 1480`} stroke="#cfc6b4" strokeWidth={4} />)}{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M ${540 + (i - 4) * 150} 1080 L ${540 + (i - 4) * 300} 1800`} stroke="#cfc6b4" strokeWidth={4} />)}
    <rect x={-200} y={1790} width={1480} height={30} fill="#b8bfcf" {...S5} /><rect x={-200} y={1816} width={1480} height={300} fill="#6b7391" />{[0, 1, 2, 3].map((i) => <rect key={i} x={60 + i * 300} y={1862} width={150} height={16} rx={6} fill="#fff" opacity={0.8} />)}
    <Noite clima={clima} /></g>) });

const parque: C = ({ clima, f }) => ({ fundo: (
  <g><Ceu clima={clima} f={f} />
    <path d="M -200 1000 q 300 -180 620 -40 t 860 -60 V 1300 H -200 Z" fill="#a8dcb0" {...S5} />
    <Arv x={130} y={1090} s={1.15} /><Arv x={960} y={1070} s={1.0} /><Arv x={640} y={1020} s={0.7} />
    <path d="M -200 1090 q 370 -60 740 0 t 740 0 V 2200 H -200 Z" fill="#8fcf8a" {...S} />
    <path d="M 430 1110 q 240 200 -60 500 q -160 180 -40 500 h 560 q -200 -300 -30 -520 q 200 -260 -150 -484 Z" fill="#f3dfb6" stroke={INK} strokeWidth={5} opacity={0.95} />
    {[[90, 1300], [200, 1700], [940, 1400], [1010, 1760], [120, 1840]].map(([x, y], i) => <g key={i}><path d={`M ${x} ${y} q 8 -30 0 -50 M ${x + 16} ${y} q 12 -24 16 -40 M ${x - 16} ${y} q -12 -24 -16 -40`} fill="none" stroke="#3f9a5a" strokeWidth={6} strokeLinecap="round" /></g>)}
    <Noite clima={clima} /></g>) });

const campo: C = ({ clima, f }) => ({ fundo: (
  <g><Ceu clima={clima} f={f} />
    <path d="M -200 940 q 260 -200 560 -60 q 300 -160 920 20 V 1300 H -200 Z" fill="#a8dcb0" {...S5} />
    <path d="M -200 1060 q 370 -90 740 0 t 740 0 V 2200 H -200 Z" fill="#8fcf8a" {...S} />
    {Array.from({ length: 9 }, (_, i) => <rect key={i} x={-30 + i * 140} y={900} width={44} height={300} rx={14} fill="#fff" {...S5} />)}<rect x={-200} y={970} width={1480} height={34} fill="#fff" {...S5} /><rect x={-200} y={1090} width={1480} height={34} fill="#fff" {...S5} />
    <rect x={-200} y={1600} width={1480} height={600} fill="#a8683c" {...S} />{Array.from({ length: 6 }, (_, i) => <path key={i} d={`M ${-100 + i * 240} 1680 q 60 -30 120 0`} fill="none" stroke="#8c5530" strokeWidth={6} strokeLinecap="round" />)}
    <Noite clima={clima} /></g>) });

const praia: C = ({ clima, f }) => ({ fundo: (
  <g><Ceu clima={clima} f={f} ate={900} />
    <rect x={-200} y={860} width={1480} height={380} fill="#4bbfb4" {...S5} />
    {[0, 1, 2].map((i) => <path key={i} d={`M ${-260 + ((f * (2 + i)) % 240)} ${940 + i * 90} ${"q 60 -26 120 0 t 120 0 ".repeat(7)}`} fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.7} />)}
    <path d="M -200 1200 q 200 -50 420 -10 t 440 -10 t 620 10 V 2200 H -200 Z" fill="#f6dfa4" {...S} />
    {[[150, 1500], [860, 1330], [960, 1790], [330, 1830]].map(([x, y], i) => <g key={i}><path d={`M ${x - 26} ${y} q 26 -44 52 0 Z`} fill={["#f29bb7", "#fff", "#f2a38c", "#fff"][i]} {...S5} /></g>)}
    <Noite clima={clima} /></g>) });

const quintal: C = ({ clima, f }) => ({ fundo: (
  <g><Ceu clima={clima} f={f} /><Arv x={900} y={900} s={1.5} />
    {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M ${-40 + i * 124} 1150 v -420 l 56 -50 l 56 50 v 420 Z`} fill={i % 2 ? "#c98b55" : "#b9703f"} {...S5} />)}<rect x={-200} y={840} width={1480} height={36} fill="#a8683c" {...S5} /><rect x={-200} y={1020} width={1480} height={36} fill="#a8683c" {...S5} />
    <path d="M -200 1140 q 370 -50 740 0 t 740 0 V 2200 H -200 Z" fill="#8fcf8a" {...S} />
    <g transform="translate(160 1170)"><circle cx={-70} cy={0} r={70} fill="#58b98a" {...S} /><circle cx={60} cy={-6} r={76} fill="#58b98a" {...S} /><circle cx={0} cy={-50} r={74} fill="#6cc79a" {...S} /><circle cx={0} cy={10} r={50} fill="#58b98a" /></g>
    {[[420, 1500], [760, 1300], [980, 1720], [80, 1800]].map(([x, y], i) => <path key={i} d={`M ${x} ${y} q 8 -30 0 -50 M ${x + 16} ${y} q 12 -24 16 -40 M ${x - 16} ${y} q -12 -24 -16 -40`} fill="none" stroke="#3f9a5a" strokeWidth={6} strokeLinecap="round" />)}
    <Noite clima={clima} /></g>) });

const ceu: C = ({ clima, f }) => ({ fundo: (
  <g><Ceu clima={clima} ate={2200} f={f} /><Nuvem x={((f * 1.2) % 1700) - 300} y={1180} s={1.2} cor={clima === "nublado" ? "#c3ccdb" : "#fff"} /><Nuvem x={1100 - ((f * 0.8) % 1700)} y={1700} s={1.6} cor={clima === "nublado" ? "#b3bdcf" : "#fff"} /><Nuvem x={760} y={720} s={0.7} cor={clima === "nublado" ? "#c3ccdb" : "#fff"} /></g>) });

const espaco: C = ({ f }) => ({ fundo: (
  <g><rect {...TUDO} fill="#1f2150" />{Array.from({ length: 46 }, (_, i) => <circle key={i} cx={rnd(i + 3) * 1080} cy={rnd(i + 60) * 1400} r={3 + rnd(i + 90) * 5} fill="#fff" opacity={0.45 + 0.55 * Math.sin(f / 6 + i)} />)}
    <g transform="translate(880 330)"><circle r={130} fill="#f29a4a" {...S} /><ellipse rx={210} ry={44} fill="none" stroke="#ffd23f" strokeWidth={16} transform="rotate(-18)" /><path d="M -110 -40 q 110 50 220 -10" fill="none" stroke={INK} strokeWidth={5} opacity={0.4} /></g>
    <path d="M -200 1440 q 370 -110 740 0 t 740 0 V 2200 H -200 Z" fill="#c9cfdd" {...S} />{[[180, 1620, 70], [720, 1560, 50], [900, 1800, 84], [420, 1840, 44]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.36} fill="#aab3c9" {...S5} />)}</g>) });

const sala: C = ({ clima }) => ({ fundo: (
  <g><rect x={-200} y={-200} width={1480} height={1600} fill="#fde6bf" />{Array.from({ length: 12 }, (_, i) => <rect key={i} x={-160 + i * 120} y={-200} width={50} height={1600} fill="#f8d9a6" opacity={0.7} />)}
    <Janela x={290} y={520} clima={clima} />
    <g transform="translate(790 480)"><rect x={-130} y={-110} width={260} height={220} rx={10} fill="#fff" stroke="#a8683c" strokeWidth={18} /><rect x={-139} y={-119} width={278} height={238} rx={14} fill="none" {...S5} /><path d="M -110 90 l 80 -110 l 60 70 l 40 -40 l 40 80 Z" fill="#8fcf8a" /><circle cx={70} cy={-50} r={24} fill="#ffd95a" /></g>
    <rect x={-200} y={1360} width={1480} height={44} fill="#fff" {...S5} /><Piso y={1400} cor="#c98b55" tabuas />
    <ellipse cx={540} cy={1700} rx={440} ry={120} fill="#e85a4f" {...S} /><ellipse cx={540} cy={1700} rx={360} ry={84} fill="none" stroke="#fdebc8" strokeWidth={10} /></g>) });

const quarto: C = ({ clima }) => ({ fundo: (
  <g><rect x={-200} y={-200} width={1480} height={1600} fill="#cdb9ee" />{Array.from({ length: 12 }, (_, i) => <rect key={i} x={-160 + i * 120} y={-200} width={50} height={1600} fill="#c2abea" opacity={0.6} />)}
    <Janela x={780} y={520} clima={clima} />
    <g transform="translate(270 430)"><rect x={-170} y={0} width={340} height={30} rx={8} fill="#a8683c" {...S5} />{[[-120, CORES_L[0], 96], [-70, CORES_L[1], 120], [-20, CORES_L[2], 84], [80, CORES_L[3], 110]].map(([x, c, h], i) => <rect key={i} x={x as number} y={-(h as number)} width={44} height={h as number} rx={5} fill={c as string} {...S5} />)}<circle cx={40} cy={-34} r={34} fill="#ffd23f" {...S5} /></g>
    <rect x={-200} y={1360} width={1480} height={44} fill="#fff" {...S5} /><Piso y={1400} cor="#a98fd0" tabuas /></g>) });
const CORES_L = ["#e85a4f", "#5d7fe0", "#58b98a", "#f5b72e"];

const cozinha: C = ({ clima }) => ({ fundo: (
  <g><rect x={-200} y={-200} width={1480} height={1600} fill="#e4f3f0" />
    {Array.from({ length: 12 }, (_, i) => <path key={"v" + i} d={`M ${-30 + i * 110} 480 V 1000`} stroke="#bfdcd6" strokeWidth={5} />)}{Array.from({ length: 5 }, (_, i) => <path key={"h" + i} d={`M -200 ${560 + i * 110} h 1480`} stroke="#bfdcd6" strokeWidth={5} />)}
    {[-60, 230, 520].map((x, i) => <g key={i}><rect x={x} y={150} width={280} height={330} rx={10} fill="#4bbfb4" {...S} /><circle cx={x + 240} cy={330} r={12} fill="#fff" {...S5} /></g>)}<Janela x={950} y={330} w={230} h={300} clima={clima} />
    <rect x={-200} y={1000} width={1480} height={50} fill="#fff" {...S} /><rect x={-200} y={1050} width={1480} height={360} fill="#4bbfb4" {...S} />
    {[-60, 230, 810].map((x, i) => <g key={i}><rect x={x + 16} y={1076} width={250} height={300} rx={10} fill="none" {...S5} opacity={0.5} /><circle cx={x + 230} cy={1220} r={12} fill="#fff" {...S5} /></g>)}
    <g transform="translate(660 1050)"><rect x={-140} y={0} width={280} height={360} fill="#eef1f6" {...S} /><rect x={-104} y={90} width={208} height={190} rx={14} fill="#3b4668" {...S5} /><rect x={-140} y={-50} width={280} height={50} fill="#3b4668" {...S} />{[-84, -28, 28, 84].map((x) => <circle key={x} cx={x} cy={44} r={15} fill="#e85a4f" {...S5} />)}
      <g transform="translate(-50 -50)"><rect x={-70} y={-80} width={140} height={80} rx={14} fill="#e85a4f" {...S} /><path d="M -70 -60 h -30 M 70 -60 h 30 M -80 -84 h 160" stroke={INK} strokeWidth={9} strokeLinecap="round" /></g></g>
    <rect x={-200} y={1400} width={1480} height={900} fill="#fff" /><path d="M -200 1400 h 1480" stroke={INK} strokeWidth={6} />
    {Array.from({ length: 6 }, (_, r) => Array.from({ length: 9 }, (_, c) => ((r + c) % 2 === 0) && <path key={r * 10 + c} d={`M ${540 + (c - 4.5) * (150 + r * 44)} ${1400 + r * r * 14 + r * 30} L ${540 + (c - 3.5) * (150 + r * 44)} ${1400 + r * r * 14 + r * 30} L ${540 + (c - 3.5) * (150 + (r + 1) * 44)} ${1400 + (r + 1) * (r + 1) * 14 + (r + 1) * 30} L ${540 + (c - 4.5) * (150 + (r + 1) * 44)} ${1400 + (r + 1) * (r + 1) * 14 + (r + 1) * 30} Z`} fill="#c9e6e1" />))}</g>) });

const escola: C = ({ texto }) => ({ fundo: (
  <g><rect x={-200} y={-200} width={1480} height={1640} fill="#cfe9d8" />
    <Quadro x={540} y={470} w={800} h={420}>{texto ? <Texto x={0} y={Math.min(120, 620 / (texto.length * 0.66)) * 0.36} size={Math.min(120, 620 / (texto.length * 0.66))} cor="#f4f4e8">{texto}</Texto> : <g stroke="#f4f4e8" strokeWidth={8} strokeLinecap="round" opacity={0.8} fill="none"><path d="M -300 -100 h 260 M -300 -30 h 420 M -300 40 h 340" /><path d="M 200 -110 l 40 60 l 80 -110" /></g>}</Quadro>
    <rect x={240} y={690} width={600} height={24} rx={8} fill="#a8683c" {...S5} /><rect x={300} y={672} width={70} height={18} rx={6} fill="#fff" {...S5} />
    <rect x={-200} y={1380} width={1480} height={44} fill="#fff" {...S5} /><Piso y={1420} cor="#d7b98a" tabuas /></g>) });

const loja: C = ({ texto = "LOJA" }) => ({ fundo: (
  <g><rect {...TUDO} fill="#fde6bf" />
    <g transform="translate(540 360)"><rect x={-360} y={-100} width={720} height={200} rx={24} fill="#f29bb7" {...S} /><Texto x={0} y={Math.min(110, 620 / (texto.length * 0.7)) * 0.36} size={Math.min(110, 620 / (texto.length * 0.7))} cor="#fff" contorno>{texto}</Texto></g>
    {[700, 940].map((y, r) => <g key={r}><rect x={-200} y={y} width={1480} height={26} fill="#a8683c" {...S5} />{Array.from({ length: 7 }, (_, i) => { const x = 60 + i * 160; return (i + r) % 3 === 0 ? <rect key={i} x={x - 40} y={y - 110} width={80} height={110} rx={10} fill={["#58b98a", "#5d7fe0", "#f5b72e"][(i + r) % 3]} {...S5} /> : (i + r) % 3 === 1 ? <circle key={i} cx={x} cy={y - 50} r={50} fill={["#e85a4f", "#f29a4a"][i % 2]} {...S5} /> : <path key={i} d={`M ${x - 46} ${y} v -80 q 46 -50 92 0 v 80 Z`} fill="#fff" {...S5} />; })}</g>)}</g>),
  frente: (<g><rect x={-200} y={1400} width={1480} height={700} fill="#b9703f" {...S} /><rect x={-200} y={1366} width={1480} height={64} fill="#d99a5b" {...S} />{[0, 1, 2, 3].map((i) => <rect key={i} x={-90 + i * 330} y={1620} width={270} height={400} rx={12} fill="none" {...S5} opacity={0.35} />)}</g>) });

const palco: C = ({ f }) => ({ fundo: (
  <g><rect {...TUDO} fill="#3a2a4a" /><path d="M 540 -100 L 160 1500 H 920 Z" fill="#fff" opacity={0.12 + 0.03 * Math.sin(f / 8)} />
    <rect x={-200} y={1400} width={1480} height={800} fill="#a8683c" {...S} /><rect x={-200} y={1360} width={1480} height={60} fill="#c98b55" {...S} />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M ${540 + (i - 4) * 150} 1420 L ${540 + (i - 4) * 380} 2200`} stroke={INK} strokeWidth={4} opacity={0.25} />)}
    <ellipse cx={540} cy={1540} rx={400} ry={70} fill="#fff" opacity={0.14} />
    {[-1, 1].map((l) => <g key={l} transform={`translate(${540 + l * 540} 0) scale(${l} 1)`}><path d="M 40 -200 V 1400 q -120 -40 -190 20 q 60 -700 -60 -1620 Z" fill="#c9383c" {...S} /><path d="M -60 -100 q 60 700 -20 1440 M -130 -100 q 60 700 30 1470" fill="none" stroke={INK} strokeWidth={5} opacity={0.35} /></g>)}
    <path d={`M -200 -200 h 1480 v 330 ${"q -62 70 -123 0 ".repeat(12)} Z`} fill="#e04a4a" {...S} /><rect x={-200} y={110} width={1480} height={26} fill="#ffd23f" {...S5} /></g>) });

const hospital: C = ({ clima }) => ({ fundo: (
  <g><rect x={-200} y={-200} width={1480} height={1640} fill="#e4f3f0" /><rect x={-200} y={1040} width={1480} height={360} fill="#bfe3dc" /><path d="M -200 1040 h 1480" stroke={INK} strokeWidth={5} opacity={0.4} />
    <g transform="translate(780 480)"><circle r={130} fill="#fff" {...S} /><path d="M -30 -84 h 60 v 54 h 54 v 60 h -54 v 54 h -60 v -54 h -54 v -60 h 54 Z" fill="#e85a4f" {...S5} /></g><Janela x={270} y={520} clima={clima} />
    <rect x={-200} y={1380} width={1480} height={44} fill="#fff" {...S5} /><Piso y={1420} cor="#dfe6ee" />{Array.from({ length: 8 }, (_, i) => <path key={i} d={`M ${540 + (i - 3.5) * 170} 1420 L ${540 + (i - 3.5) * 420} 2200`} stroke="#c3ccdb" strokeWidth={5} />)}{[0, 1, 2].map((i) => <path key={i} d={`M -200 ${1520 + i * 150} h 1480`} stroke="#c3ccdb" strokeWidth={5} />)}</g>) });

const liso: C = ({ cor = "#3a3f7a", f }) => ({ fundo: (
  <g><rect {...TUDO} fill={cor} />{Array.from({ length: 14 }, (_, i) => <path key={i} d="M 540 900 L 440 -1100 L 640 -1100 Z" fill="#fff" opacity={0.07} transform={`rotate(${i * 25.7 + f * 0.5} 540 900)`} />)}<ellipse cx={540} cy={1780} rx={520} ry={70} fill="#000" opacity={0.12} /></g>) });

export const CENARIOS: Record<string, C> = { praca, rua, parque, campo, praia, quintal, ceu, espaco, sala, quarto, cozinha, escola, loja, palco, hospital, liso };
