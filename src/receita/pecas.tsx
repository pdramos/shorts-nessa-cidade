// pecas.tsx — os OBJETOS prontos das receitas. Cada um e desenhado centrado em (0,0), dentro da caixa w x h
// declarada em meta.ts (OBJETOS). Mesmo traco do arte.tsx: contorno azul-marinho grosso, cor chapada.
// Para conferir todos de uma vez: node scripts/catalogo.mjs  -> out/catalogo/*.jpg (a caixa aparece tracejada).
import React from "react";
import { INK, Texto } from "../videos/chuva/arte";
import { CORES } from "./meta";

const S = { stroke: INK, strokeWidth: 7, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const S5 = { ...S, strokeWidth: 5 };
const L = { fill: "none", ...S };
export type PecaProps = { f: number; cor?: string; texto?: string; titulo?: string; de?: number; ate?: number; n?: number };
type P = React.FC<PecaProps>;
const brilho = (x: number, y: number, r = 9) => <circle cx={x} cy={y} r={r} fill="#fff" opacity={0.75} />;
const olho = (x: number, y: number, r = 20) => <g><circle cx={x} cy={y} r={r} fill="#fff" {...S5} /><circle cx={x} cy={y + 2} r={r * 0.55} fill={INK} /><circle cx={x - r * 0.2} cy={y - r * 0.2} r={r * 0.2} fill="#fff" /></g>;

const sol: P = ({ f }) => (
  <g><g transform={`rotate(${f * 0.6})`}>{Array.from({ length: 12 }, (_, i) => <path key={i} d="M 0 -122 L 20 -174 L -20 -174 Z" transform={`rotate(${i * 30})`} fill="#ffc93c" {...S5} />)}</g>
    <circle r={106} fill="#ffd95a" {...S} />{brilho(-40, -44, 16)}</g>
);
const lua: P = () => (
  <g transform="translate(55 0)"><path d="M 40 -145 A 150 150 0 1 0 40 145 A 165 165 0 0 1 40 -145 Z" fill="#ffe27a" {...S} /><circle cx={-84} cy={40} r={16} fill="#f2c94c" /><circle cx={-52} cy={-70} r={10} fill="#f2c94c" /></g>
);
const nuvem: P = ({ cor = "#fff" }) => (
  <g transform="translate(10 68)"><path d="M -150 30 q -60 0 -60 -50 q 0 -50 60 -52 q 10 -70 90 -66 q 50 -50 110 -6 q 80 -10 86 62 q 54 8 50 58 q -4 54 -66 54 Z" fill={cor === CORES.cinza ? "#aab3c9" : cor} {...S} /></g>
);
const estrela: P = () => {
  const pts = Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 62 : 146, a = (i * 36 - 90) * Math.PI / 180; return `${Math.cos(a) * r},${Math.sin(a) * r + 8}`; }).join(" ");
  return <g><polygon points={pts} fill="#ffd23f" {...S} />{brilho(-22, -28, 12)}</g>;
};
const arvore: P = () => (
  <g><path d="M -34 280 L -26 60 h 52 L 34 280 Z" fill="#a8683c" {...S} /><path d="M -20 150 q 20 20 40 0" {...L} strokeWidth={5} />
    <circle cx={-90} cy={-60} r={96} fill="#58b98a" {...S} /><circle cx={92} cy={-50} r={94} fill="#58b98a" {...S} /><circle cx={0} cy={-150} r={124} fill="#6cc79a" {...S} />
    <path d="M -100 -40 q 100 80 196 4" fill="#58b98a" stroke="none" /><circle cx={0} cy={-20} r={90} fill="#58b98a" />
    <path d="M -50 -170 q 20 -30 50 -30 M 40 -60 q 24 -6 36 -30 M -110 -70 q 10 -22 34 -26" {...L} strokeWidth={5} opacity={0.5} /></g>
);
const flor: P = ({ cor = CORES.rosa }) => (
  <g><path d="M 0 190 Q -10 60 0 -60" fill="none" stroke="#3f9a5a" strokeWidth={14} strokeLinecap="round" />
    <path d="M -4 110 q -80 -10 -92 -70 q 70 0 92 70 Z" fill="#58b98a" {...S5} /><path d="M 2 70 q 80 -10 92 -70 q -70 0 -92 70 Z" fill="#58b98a" {...S5} />
    {Array.from({ length: 6 }, (_, i) => <ellipse key={i} cx={0} cy={-158} rx={30} ry={44} transform={`rotate(${i * 60} 0 -100)`} fill={cor} {...S5} />)}
    <circle cx={0} cy={-100} r={34} fill="#ffd23f" {...S5} /></g>
);
const vaso: P = () => (
  <g><path d="M 0 60 q -20 -120 -110 -190 q 100 20 110 190 Z" fill="#58b98a" {...S} /><path d="M 0 60 q 20 -120 110 -190 q -100 20 -110 190 Z" fill="#58b98a" {...S} />
    <path d="M 0 70 q -40 -160 0 -280 q 40 120 0 280 Z" fill="#6cc79a" {...S} />
    <path d="M -110 70 h 220 l -30 140 h -160 Z" fill="#d9634f" {...S} /><rect x={-130} y={30} width={260} height={56} rx={14} fill="#e87e68" {...S} /></g>
);
const fogo: P = ({ f }) => (
  <g transform={`scale(${1 + 0.04 * Math.sin(f / 2)} ${1 + 0.06 * Math.sin(f / 2 + 1)})`}>
    <path d="M 0 -165 q 70 80 96 150 q 40 110 -30 160 q -40 28 -66 25 q -70 0 -104 -60 q -36 -70 14 -150 q 14 50 44 60 q -20 -100 46 -185 Z" fill="#f2793a" {...S} />
    <path d="M 4 -30 q 50 60 46 120 q -4 60 -50 66 q -50 -4 -54 -60 q -2 -40 24 -70 q 6 30 20 34 q -10 -40 14 -90 Z" fill="#ffd23f" {...S5} /></g>
);
const gota: P = () => <g><path d="M 0 -125 q 120 150 82 220 q -30 34 -82 34 q -52 0 -82 -34 q -38 -70 82 -220 Z" fill="#7cc4f5" stroke="#3f8fd0" strokeWidth={7} strokeLinejoin="round" />{brilho(-30, 50, 14)}</g>;

const cachorro: P = ({ f }) => (
  <g><path d={`M 110 120 q 70 -10 60 -80`} fill="none" stroke={INK} strokeWidth={34} strokeLinecap="round" transform={`rotate(${Math.sin(f / 2) * 8} 110 120)`} /><path d={`M 110 120 q 70 -10 60 -80`} fill="none" stroke="#c98b55" strokeWidth={20} strokeLinecap="round" transform={`rotate(${Math.sin(f / 2) * 8} 110 120)`} />
    <path d="M -100 185 q -30 -190 100 -190 q 130 0 100 190 Z" fill="#c98b55" {...S} /><ellipse cx={0} cy={120} rx={56} ry={66} fill="#f3dfb6" />
    <ellipse cx={-62} cy={178} rx={40} ry={18} fill="#f3dfb6" {...S5} /><ellipse cx={62} cy={178} rx={40} ry={18} fill="#f3dfb6" {...S5} />
    <ellipse cx={0} cy={-70} rx={118} ry={104} fill="#c98b55" {...S} />
    <path d="M -108 -120 q -70 20 -50 130 q 50 -10 62 -100 Z" fill="#8c5530" {...S} /><path d="M 108 -120 q 70 20 50 130 q -50 -10 -62 -100 Z" fill="#8c5530" {...S} />
    <ellipse cx={0} cy={-34} rx={58} ry={46} fill="#f3dfb6" />{olho(-46, -92, 22)}{olho(46, -92, 22)}
    <ellipse cx={0} cy={-52} rx={20} ry={14} fill={INK} /><path d="M 0 -38 v 16 M -26 -14 q 26 22 52 0" {...L} strokeWidth={5} /><path d="M -10 -6 q 10 44 22 0 Z" fill="#f2798a" {...S5} /></g>
);
const gato: P = ({ cor = "#f2a15a", f }) => (
  <g><path d="M 96 150 q 90 0 70 -110" fill="none" stroke={INK} strokeWidth={34} strokeLinecap="round" transform={`rotate(${Math.sin(f / 5) * 6} 96 150)`} /><path d="M 96 150 q 90 0 70 -110" fill="none" stroke={cor} strokeWidth={20} strokeLinecap="round" transform={`rotate(${Math.sin(f / 5) * 6} 96 150)`} />
    <path d="M -96 185 q -20 -200 96 -200 q 116 0 96 200 Z" fill={cor} {...S} /><ellipse cx={0} cy={126} rx={48} ry={58} fill="#fff" opacity={0.75} />
    <ellipse cx={-50} cy={180} rx={34} ry={16} fill="#fff" {...S5} /><ellipse cx={50} cy={180} rx={34} ry={16} fill="#fff" {...S5} />
    <path d="M -104 -96 L -96 -186 L -30 -150 Z" fill={cor} {...S} /><path d="M 104 -96 L 96 -186 L 30 -150 Z" fill={cor} {...S} />
    <ellipse cx={0} cy={-76} rx={116} ry={96} fill={cor} {...S} />
    <path d="M -84 -138 L -82 -160 L -62 -150 Z M 84 -138 L 82 -160 L 62 -150 Z" fill="#f2798a" />
    {olho(-46, -86, 24)}{olho(46, -86, 24)}<path d="M -12 -52 h 24 l -12 14 Z" fill="#f2798a" {...S5} /><path d="M 0 -38 q -14 22 -30 8 M 0 -38 q 14 22 30 8" {...L} strokeWidth={5} />
    <path d="M -70 -44 l -66 -10 M -70 -30 l -64 12 M 70 -44 l 66 -10 M 70 -30 l 64 12" {...L} strokeWidth={4} /></g>
);
const passaro: P = ({ cor = CORES.azul, f }) => (
  <g><path d="M -30 96 v 40 M 24 96 v 40 M -48 136 h 34 M 6 136 h 34" {...L} strokeWidth={6} />
    <path d="M -70 30 l -74 -30 l 20 60 Z" fill={cor} {...S} /><ellipse cx={0} cy={10} rx={108} ry={96} fill={cor} {...S} /><ellipse cx={14} cy={44} rx={62} ry={46} fill="#fff" opacity={0.7} />
    <path d="M -50 0 q 40 -40 90 0 q -40 60 -90 0 Z" fill={INK} opacity={0.18} transform={`rotate(${Math.sin(f / 2) * 10} -50 0)`} />
    <path d="M 96 -30 l 52 18 l -52 22 Z" fill="#ffb02e" {...S5} />{olho(48, -40, 22)}<path d="M -10 -84 q 6 -34 30 -40 M 10 -86 q 14 -24 36 -22" {...L} strokeWidth={5} /></g>
);

const casa: P = ({ cor = "#f6c95a" }) => (
  <g><rect x={-180} y={-50} width={360} height={296} fill={cor} {...S} /><path d="M -226 -46 L 0 -246 L 226 -46 Z" fill="#d9634f" {...S} /><rect x={90} y={-214} width={50} height={90} fill="#b8bfcf" {...S} />
    <path d="M -226 -46 L 0 -246 L 226 -46 Z" fill="#d9634f" {...S} />
    <rect x={-46} y={70} width={92} height={176} rx={8} fill="#8c5530" {...S} /><circle cx={24} cy={160} r={8} fill="#ffd23f" {...S5} strokeWidth={3} />
    {[-128, 84].map((x) => <g key={x}><rect x={x} y={-6} width={84} height={84} rx={6} fill="#aee0f5" {...S} /><path d={`M ${x + 42} -6 v 84 M ${x} 36 h 84`} stroke={INK} strokeWidth={5} /></g>)}</g>
);
const porta: P = ({ cor = "#a8683c" }) => (
  <g><rect x={-124} y={-230} width={248} height={462} rx={10} fill="#fdebc8" {...S} /><rect x={-98} y={-204} width={196} height={436} rx={6} fill={cor} {...S} />
    <rect x={-70} y={-176} width={140} height={150} rx={6} fill="none" {...S5} opacity={0.6} /><rect x={-70} y={10} width={140} height={180} rx={6} fill="none" {...S5} opacity={0.6} /><circle cx={66} cy={-4} r={14} fill="#ffd23f" {...S5} /></g>
);
const cama: P = ({ cor = CORES.azul }) => (
  <g><rect x={-262} y={-150} width={50} height={300} rx={14} fill="#a8683c" {...S} /><rect x={212} y={-40} width={50} height={190} rx={14} fill="#a8683c" {...S} />
    <rect x={-222} y={-20} width={444} height={110} rx={20} fill="#fff" {...S} /><rect x={-200} y={-70} width={150} height={74} rx={30} fill="#fdebc8" {...S} />
    <path d="M -40 -30 h 262 v 120 h -300 q 0 -80 38 -120 Z" fill={cor} {...S} /><path d="M -24 20 h 230 M -50 56 h 256" stroke={INK} strokeWidth={4} opacity={0.3} /></g>
);
const sofa: P = ({ cor = CORES.coral }) => (
  <g><rect x={-200} y={116} width={30} height={40} fill={INK} /><rect x={170} y={116} width={30} height={40} fill={INK} />
    <rect x={-206} y={-146} width={412} height={190} rx={40} fill={cor} {...S} /><path d="M -70 -140 v 150 M 70 -140 v 150" stroke={INK} strokeWidth={5} opacity={0.35} />
    <rect x={-206} y={10} width={412} height={90} rx={24} fill={cor} {...S} /><path d="M -70 14 v 82 M 70 14 v 82" stroke={INK} strokeWidth={5} opacity={0.35} />
    <rect x={-264} y={-60} width={84} height={184} rx={36} fill={cor} {...S} /><rect x={180} y={-60} width={84} height={184} rx={36} fill={cor} {...S} /></g>
);
const mesa: P = () => (
  <g><rect x={-196} y={-100} width={36} height={246} fill="#8c5530" {...S} /><rect x={160} y={-100} width={36} height={246} fill="#8c5530" {...S} />
    <rect x={-234} y={-146} width={468} height={56} rx={14} fill="#c98b55" {...S} /><path d="M -190 -118 h 120 M 20 -118 h 170" stroke={INK} strokeWidth={4} opacity={0.3} /></g>
);
const tv: P = ({ f }) => (
  <g><path d="M -70 186 h 140 M 0 140 v 46" stroke={INK} strokeWidth={16} strokeLinecap="round" /><path d="M -40 -150 L -90 -188 M 40 -150 L 90 -188" stroke={INK} strokeWidth={8} strokeLinecap="round" />
    <rect x={-224} y={-150} width={448} height={296} rx={30} fill="#3b4668" {...S} /><rect x={-194} y={-122} width={388} height={240} rx={14} fill="#8fd3f4" {...S5} />
    <path d="M -194 60 q 90 -70 180 0 t 208 -20 V 118 H -194 Z" fill="#58b98a" /><circle cx={110} cy={-50} r={36} fill="#ffd95a" />
    <rect x={-194} y={-122 + ((f * 5) % 240)} width={388} height={10} fill="#fff" opacity={0.25} /><rect x={-194} y={-122} width={388} height={240} rx={14} fill="none" {...S5} /></g>
);
const relogio: P = ({ f }) => (
  <g><circle r={142} fill="#fff" {...S} /><circle r={142} fill="none" stroke={CORES.vermelho} strokeWidth={16} /><circle r={150} fill="none" {...S5} />
    {Array.from({ length: 12 }, (_, i) => <path key={i} d="M 0 -116 v 20" transform={`rotate(${i * 30})`} stroke={INK} strokeWidth={i % 3 ? 5 : 9} strokeLinecap="round" />)}
    <path d="M 0 0 v -62" stroke={INK} strokeWidth={12} strokeLinecap="round" transform={`rotate(${60 + f * 0.5})`} /><path d="M 0 0 v -100" stroke={INK} strokeWidth={8} strokeLinecap="round" transform={`rotate(${f * 6})`} /><circle r={12} fill={CORES.vermelho} {...S5} /></g>
);
const lampada: P = ({ f }) => (
  <g>{[-70, -35, 0, 35, 70].map((a) => <path key={a} d="M 0 -150 v -26" stroke="#ffc93c" strokeWidth={11} strokeLinecap="round" transform={`rotate(${a} 0 -30)`} opacity={0.6 + 0.4 * Math.sin(f / 3 + a)} />)}
    <path d="M 0 -134 a 104 104 0 0 1 58 190 v 40 h -116 v -40 a 104 104 0 0 1 58 -190 Z" fill="#ffe27a" {...S} /><path d="M -26 60 l 12 -70 l 14 30 l 14 -30 l 12 70" {...L} strokeWidth={5} />
    <rect x={-52} y={92} width={104} height={56} rx={12} fill="#c9cfdd" {...S} /><path d="M -52 120 h 104" stroke={INK} strokeWidth={5} />{brilho(-44, -50, 14)}</g>
);

const bolo: P = ({ f }) => (
  <g><ellipse cx={0} cy={150} rx={172} ry={24} fill="#fff" {...S} /><rect x={-140} y={10} width={280} height={136} rx={16} fill="#f6d7a8" {...S} />
    <path d="M -140 40 q 24 40 46 0 q 24 40 46 0 q 24 40 48 0 q 24 40 46 0 q 24 40 46 0 q 24 40 48 0 V 26 q 0 -16 -16 -16 h -248 q -16 0 -16 16 Z" fill="#f08fb0" {...S} />
    <rect x={-96} y={-90} width={192} height={104} rx={14} fill="#f6d7a8" {...S} /><path d="M -96 -66 q 24 36 48 0 q 24 36 48 0 q 24 36 48 0 q 24 36 48 0 v -10 q 0 -14 -14 -14 h -164 q -14 0 -14 14 Z" fill="#fff" {...S} />
    <rect x={-10} y={-146} width={20} height={60} rx={5} fill={CORES.azul} {...S5} /><path d={`M 0 -180 q ${16 + Math.sin(f / 2) * 4} 20 0 34 q -16 -14 0 -34 Z`} fill="#ffb02e" {...S5} />
    {[-90, -30, 40, 96].map((x, i) => <circle key={i} cx={x} cy={96 + (i % 2) * 20} r={10} fill={[CORES.vermelho, CORES.amarelo, CORES.azul, CORES.verde][i]} />)}</g>
);
const pao: P = () => (
  <g><path d="M -160 30 q -10 -110 160 -116 q 170 6 160 116 q 0 50 -40 56 h -240 q -40 -6 -40 -56 Z" fill="#e6a85c" {...S} /><path d="M -86 -58 q 24 30 14 66 M -8 -76 q 24 34 14 74 M 72 -62 q 22 30 12 64" {...L} strokeWidth={6} opacity={0.7} /></g>
);
const pizza: P = () => (
  <g><circle r={160} fill="#e6a85c" {...S} /><circle r={130} fill="#ffd23f" {...S5} />{[0, 60, 120].map((a) => <path key={a} d="M -130 0 h 260" transform={`rotate(${a})`} stroke={INK} strokeWidth={4} opacity={0.45} />)}
    {[[-60, -70], [50, -60], [84, 30], [-10, 76], [-84, 20], [10, -10]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={24} fill={CORES.vermelho} {...S5} />)}
    {[[-20, -100], [100, -20], [40, 100], [-80, 80]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={12} ry={6} fill="#58b98a" transform={`rotate(${i * 50} ${x} ${y})`} />)}</g>
);
const sorvete: P = () => (
  <g><path d="M -76 0 L 0 186 L 76 0 Z" fill="#e6a85c" {...S} /><path d="M -50 20 l 80 90 M 0 4 l 56 60 M 50 20 l -80 90 M 0 4 l -56 60" stroke={INK} strokeWidth={4} opacity={0.4} />
    <circle cx={0} cy={-40} r={84} fill="#f08fb0" {...S} /><circle cx={0} cy={-120} r={60} fill="#fdebc8" {...S} /><circle cx={0} cy={-178} r={16} fill={CORES.vermelho} {...S5} />
    <path d="M -84 -34 q 20 40 42 4 q 20 40 42 0 q 20 40 42 0 q 20 30 42 -10" {...L} />{brilho(-34, -70, 10)}</g>
);

const celular: P = ({ f }) => (
  <g><rect x={-104} y={-194} width={208} height={388} rx={34} fill="#3b4668" {...S} /><rect x={-82} y={-160} width={164} height={300} rx={12} fill="#aee0f5" {...S5} />
    <rect x={-58} y={-130} width={116} height={50} rx={22} fill="#fff" {...S5} /><rect x={-58} y={-56} width={86} height={50} rx={22} fill="#58b98a" {...S5} /><rect x={-28} y={18} width={86} height={50} rx={22} fill="#fff" {...S5} opacity={f % 30 < 20 ? 1 : 0.4} />
    <circle cx={0} cy={166} r={12} fill="#c9cfdd" /></g>
);
const livro: P = ({ cor = CORES.vermelho }) => (
  <g transform="rotate(-6)"><rect x={-150} y={-110} width={300} height={220} rx={10} fill={cor} {...S} /><rect x={-150} y={-110} width={44} height={220} rx={8} fill={INK} opacity={0.25} />
    <path d="M -140 110 q 0 18 20 18 h 266 v -22" fill="#fff" {...S} /><rect x={-70} y={-66} width={170} height={64} rx={8} fill="#fff" {...S5} /><path d="M -46 -34 h 120" stroke={INK} strokeWidth={8} strokeLinecap="round" /></g>
);
const papel: P = ({ texto = "10" }) => (
  <g transform="rotate(5)"><rect x={-128} y={-168} width={256} height={336} rx={12} fill="#fff" {...S} /><path d="M -88 -116 h 120 M -88 -84 h 170" stroke={INK} strokeWidth={6} opacity={0.3} strokeLinecap="round" />
    <Texto x={0} y={80} size={Math.min(170, 400 / Math.max(2, String(texto).length))} cor="#e8352f">{texto}</Texto><path d="M -70 118 h 140" stroke="#e8352f" strokeWidth={8} strokeLinecap="round" /></g>
);
const bola: P = ({ cor = "#fff" }) => (
  <g><circle r={120} fill={cor} {...S} /><polygon points="0,-42 40,-13 25,34 -25,34 -40,-13" fill={INK} /><path d="M 0 -42 V -116 M 40 -13 L 108 -40 M 25 34 L 70 96 M -25 34 L -70 96 M -40 -13 L -108 -40" stroke={INK} strokeWidth={6} />{brilho(-58, -62, 14)}</g>
);
const presente: P = ({ cor = CORES.azul }) => (
  <g><rect x={-136} y={-50} width={272} height={214} rx={10} fill={cor} {...S} /><rect x={-154} y={-96} width={308} height={66} rx={12} fill={cor} {...S} />
    <rect x={-26} y={-96} width={52} height={260} fill="#ffd23f" {...S5} /><path d="M 0 -96 q -90 -90 -110 -30 q -6 40 110 30 Z" fill="#ffd23f" {...S} /><path d="M 0 -96 q 90 -90 110 -30 q 6 40 -110 30 Z" fill="#ffd23f" {...S} /><circle cx={0} cy={-98} r={18} fill="#ffd23f" {...S5} /></g>
);
const baloes: P = ({ f }) => (
  <g>{[[-84, -90, CORES.vermelho, 0], [84, -110, CORES.azul, 2], [0, -150, CORES.amarelo, 4]].map(([x, y, c, ph], i) => { const dx = Math.sin(f / 10 + (ph as number)) * 6; return <g key={i}><path d={`M ${(x as number) + dx} ${(y as number) + 86} Q ${(x as number) / 2} 120 0 236`} fill="none" stroke={INK} strokeWidth={4} /><ellipse cx={(x as number) + dx} cy={y as number} rx={72} ry={86} fill={c as string} {...S} /><path d={`M ${(x as number) + dx - 12} ${(y as number) + 86} l 12 16 l 12 -16 Z`} fill={c as string} {...S5} />{brilho((x as number) + dx - 26, (y as number) - 34, 12)}</g>; })}</g>
);
const trofeu: P = () => (
  <g><path d="M -96 -150 q -80 0 -60 70 q 14 50 80 50" {...L} strokeWidth={14} /><path d="M 96 -150 q 80 0 60 70 q -14 50 -80 50" {...L} strokeWidth={14} />
    <path d="M -104 -180 h 208 q 0 190 -104 220 q -104 -30 -104 -220 Z" fill="#ffd23f" {...S} /><rect x={-22} y={36} width={44} height={70} fill="#f2b530" {...S} /><rect x={-96} y={100} width={192} height={80} rx={12} fill="#a8683c" {...S} />
    <polygon points="0,-130 14,-98 48,-96 22,-74 30,-40 0,-58 -30,-40 -22,-74 -48,-96 -14,-98" fill="#fff" opacity={0.85} /></g>
);
const dinheiro: P = () => (
  <g transform="translate(-6 8)"><g transform="rotate(-7)"><rect x={-180} y={-100} width={320} height={170} rx={12} fill="#8fd6a4" {...S} /><rect x={-158} y={-78} width={276} height={126} rx={8} fill="none" {...S5} opacity={0.5} /><circle cx={-20} cy={-15} r={48} fill="#58b98a" {...S5} /><Texto x={-20} y={8} size={66} cor="#fff">$</Texto></g>
    {[[112, 62], [156, 30]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={42} fill="#ffd23f" {...S} /><circle cx={x} cy={y} r={26} fill="none" stroke={INK} strokeWidth={4} opacity={0.5} /></g>)}</g>
);
const mala: P = () => (
  <g><path d="M -56 -70 v -56 q 0 -26 26 -26 h 60 q 26 0 26 26 v 56" {...L} strokeWidth={14} /><rect x={-162} y={-76} width={324} height={230} rx={26} fill="#a8683c" {...S} />
    <path d="M -162 10 h 324" stroke={INK} strokeWidth={7} /><rect x={-110} y={-76} width={34} height={230} fill="#8c5530" {...S5} /><rect x={76} y={-76} width={34} height={230} fill="#8c5530" {...S5} /><rect x={-24} y={-12} width={48} height={44} rx={8} fill="#ffd23f" {...S5} /></g>
);
const microfone: P = () => (
  <g><rect x={-16} y={-20} width={32} height={148} rx={12} fill={INK} /><circle cx={0} cy={-76} r={48} fill="#c9cfdd" {...S} /><path d="M -42 -76 h 84 M -34 -100 h 68 M -34 -52 h 68" stroke={INK} strokeWidth={5} /><rect x={-22} y={-26} width={44} height={22} rx={6} fill="#5d7fe0" {...S5} /></g>
);
const guardaChuva: P = ({ cor = CORES.vermelho }) => (
  <g transform="translate(0 -30)"><path d="M 0 -20 V 200 q 0 34 -30 34 q -28 0 -28 -26" fill="none" stroke={INK} strokeWidth={11} strokeLinecap="round" />
    <path d="M -210 0 a 210 170 0 0 1 420 0 q -35 -34 -70 0 q -35 -34 -70 0 q -35 -34 -70 0 q -35 -34 -70 0 q -35 -34 -70 0 q -35 -34 -70 0 Z" fill={cor} {...S} />
    <path d="M -70 0 q 10 -120 70 -168 M 70 0 q -10 -120 -70 -168" fill="none" stroke={INK} strokeWidth={4} opacity={0.5} /><circle cx={0} cy={-172} r={9} fill={INK} /></g>
);

const roda = (x: number, y: number, r: number, f: number) => <g transform={`translate(${x} ${y})`}><circle r={r} fill="#3b4668" {...S} /><circle r={r * 0.45} fill="#c9cfdd" {...S5} /><path d={`M ${-r * 0.45} 0 h ${r * 0.9} M 0 ${-r * 0.45} v ${r * 0.9}`} stroke={INK} strokeWidth={4} transform={`rotate(${f * 14})`} /></g>;
const carro: P = ({ cor = CORES.vermelho, f }) => (
  <g transform={`translate(0 ${Math.sin(f / 2) * 2})`}><path d="M -150 -30 q 30 -100 110 -104 h 90 q 80 4 116 104 Z" fill={cor} {...S} /><path d="M -112 -34 q 22 -66 76 -70 h 30 v 70 Z" fill="#aee0f5" {...S5} /><path d="M 24 -34 v -70 h 26 q 50 4 76 70 Z" fill="#aee0f5" {...S5} />
    <rect x={-256} y={-34} width={512} height={116} rx={40} fill={cor} {...S} /><path d="M 0 -34 v 110" stroke={INK} strokeWidth={5} opacity={0.4} /><rect x={206} y={-6} width={44} height={30} rx={10} fill="#ffe27a" {...S5} /><rect x={-256} y={-4} width={30} height={26} rx={8} fill="#e85a4f" {...S5} />
    {roda(-150, 84, 54, f)}{roda(150, 84, 54, f)}</g>
);
const onibus: P = ({ cor = CORES.amarelo, f }) => (
  <g transform={`translate(0 ${Math.sin(f / 2) * 2})`}><rect x={-306} y={-158} width={612} height={270} rx={40} fill={cor} {...S} /><rect x={-306} y={30} width={612} height={30} fill={INK} opacity={0.2} />
    {[-270, -150, -30, 90].map((x) => <rect key={x} x={x} y={-120} width={100} height={96} rx={12} fill="#aee0f5" {...S5} />)}<rect x={212} y={-120} width={70} height={212} rx={12} fill="#aee0f5" {...S5} /><path d="M 247 -120 v 212" stroke={INK} strokeWidth={5} />
    <rect x={292} y={40} width={20} height={34} rx={6} fill="#ffe27a" {...S5} />{roda(-180, 118, 50, f)}{roda(150, 118, 50, f)}</g>
);
const bicicleta: P = ({ f }) => (
  <g>{[-140, 140].map((x) => <g key={x} transform={`translate(${x} 60)`}><circle r={84} fill="none" stroke={INK} strokeWidth={16} /><circle r={84} fill="none" stroke="#c9cfdd" strokeWidth={5} />{[0, 45, 90, 135].map((a) => <path key={a} d="M -80 0 h 160" stroke={INK} strokeWidth={3} transform={`rotate(${a + f * 10})`} />)}<circle r={12} fill={INK} /></g>)}
    <path d="M -140 60 L -50 -70 L 80 -70 L 0 60 Z M -50 -70 L 0 60 M 80 -70 L 140 60 M 80 -70 L 66 -116" fill="none" stroke={CORES.vermelho} strokeWidth={15} strokeLinejoin="round" strokeLinecap="round" />
    <path d="M 40 -122 h 60" stroke={INK} strokeWidth={14} strokeLinecap="round" /><path d="M -78 -84 h 60" stroke={INK} strokeWidth={18} strokeLinecap="round" /><path d="M -50 -70 v -12" stroke={INK} strokeWidth={10} /><circle cx={0} cy={60} r={18} fill="#ffd23f" {...S5} /></g>
);
const placa: P = ({ texto, titulo, de, ate, f, n = 60 }) => {
  const conta = ate !== undefined;
  const k = Math.min(1, Math.max(0, f / Math.max(12, Math.min(n * 0.55, 40)))), num = conta ? Math.round((de ?? 0) + ((ate as number) - (de ?? 0)) * (1 - (1 - k) ** 3)) : 0;
  const t = conta ? String(num) : String(texto ?? "");
  const size = Math.min(titulo ? 150 : 170, 440 / Math.max(2.2, t.length * 0.66));
  return (
    <g><rect x={-18} y={60} width={36} height={170} fill="#8c5530" {...S} /><rect x={-256} y={-226} width={512} height={300} rx={24} fill="#fff" {...S} />
      {titulo && <Texto x={0} y={-150} size={Math.min(56, 440 / (String(titulo).length * 0.66))}>{titulo}</Texto>}
      <Texto x={0} y={(titulo ? -20 : -76) + size * 0.36} size={size} cor={conta || titulo ? "#e8352f" : INK}>{t}</Texto></g>
  );
};
const calendario: P = ({ texto = "1", titulo = "DIA" }) => (
  <g><rect x={-180} y={-180} width={360} height={370} rx={28} fill="#fff" {...S} /><path d="M -180 -80 v -72 q 0 -28 28 -28 h 304 q 28 0 28 28 v 72 Z" fill="#e8352f" {...S} />
    {[-90, 90].map((x) => <rect key={x} x={x - 12} y={-206} width={24} height={56} rx={10} fill="#c9cfdd" {...S5} />)}
    <Texto x={0} y={-102} size={Math.min(62, 300 / (String(titulo).length * 0.66))} cor="#fff">{titulo}</Texto><Texto x={0} y={130} size={Math.min(210, 300 / Math.max(1.4, String(texto).length * 0.66))}>{texto}</Texto></g>
);

const CORACAO = "M 0 130 C -230 -20 -130 -190 0 -70 C 130 -190 230 -20 0 130 Z";
const coracao: P = ({ f }) => <g transform={`scale(${1 + 0.05 * Math.sin(f / 3)})`}><path d={CORACAO} fill="#e8453c" {...S} />{brilho(-72, -66, 16)}</g>;
const coracaoPartido: P = () => (
  <g><path d={CORACAO} fill="#e8453c" {...S} /><path d="M 6 -66 l -34 54 l 44 22 l -34 50 l 22 30" fill="none" stroke={INK} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" /><path d="M 6 -66 l -34 54 l 44 22 l -34 50 l 22 30" fill="none" stroke="#fff" strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" /></g>
);
const interrogacao: P = ({ f }) => <g transform={`rotate(${Math.sin(f / 6) * 5})`}><Texto x={0} y={120} size={340} cor="#ffd23f" contorno>?</Texto></g>;
const zzz: P = ({ f }) => (
  <g transform="translate(-14 44)">{[[-90, 100, 80], [0, 20, 110], [84, -60, 140]].map(([x, y, s], i) => <g key={i} opacity={0.55 + 0.45 * Math.sin(f / 6 - i)} transform={`translate(0 ${Math.sin(f / 8 + i) * 6})`}><Texto x={x} y={y} size={s} cor="#fff" contorno rot={-10}>Z</Texto></g>)}</g>
);

export const PECAS: Record<string, P> = {
  sol, lua, nuvem, estrela, arvore, flor, vaso, fogo, gota, cachorro, gato, passaro, casa, porta, cama, sofa, mesa, tv, relogio, lampada,
  bolo, pao, pizza, sorvete, celular, livro, papel, bola, presente, baloes, trofeu, dinheiro, mala, microfone, "guarda-chuva": guardaChuva,
  carro, onibus, bicicleta, placa, calendario, coracao, "coracao-partido": coracaoPartido, interrogacao, zzz,
};
