// cenas.tsx — as cenas do video "Nessa cidade, toda vez que alguem chora, chove".
// Cada cena comeca numa fala ou numa palavra (tempo.ts) e vai ate a proxima cena comecar.
// draw(lf, k): lf = frame contado do inicio DA CENA; k(segundo) = frame local em que aquele instante acontece.
import React from "react";
import { FPS, fala, palavra, TOTAL_S } from "./tempo";
import { Pessoa, PessoaProps, Cidade, Sala, Nuvem, Chuva, GuardaChuva, Sol, Balao, Texto, Quadro, Microfone, Tomateiro, Bandeirinhas, INK, COR, PELE, Olhos } from "./arte";

const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (x: number) => 1 - (1 - cl(x)) ** 3;
/** 0 antes de `start`; cresce ate 1 com um pulinho (para coisas que "aparecem"). */
const pop = (lf: number, start: number, dur = 9) => { const x = cl((lf - start) / dur); return x <= 0 ? 0 : 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2; };
const bob = (lf: number, ph = 0, amp = 6) => Math.sin(lf / 9 + ph) * amp;
const pisca = (lf: number, ph = 0): Olhos => ((lf + ph * 17) % 78 < 4 ? "fechados" : "abertos");
const st = { stroke: INK, strokeWidth: 7, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

// ---- elenco (sempre os mesmos, para a familia ser reconhecivel)
const MENINO: Partial<PessoaProps> = { cabelo: "bone", camisa: COR.amarelo, pele: PELE.media };
const VO: Partial<PessoaProps> = { cabelo: "vovo", camisa: COR.azul, pele: PELE.media, bigode: true, corCabelo: "#eeeef2" };
const VOVO: Partial<PessoaProps> = { cabelo: "vovó", camisa: COR.lilas, pele: PELE.media, oculos: true, saia: true };
const POVO: Partial<PessoaProps>[] = [
  { cabelo: "coque", camisa: COR.coral, pele: PELE.clara, saia: true }, { cabelo: "curto", camisa: COR.turquesa, pele: PELE.clara },
  { cabelo: "cacheado", camisa: COR.verde, pele: PELE.escura, corCabelo: "#2e2430" }, { cabelo: "careca", camisa: COR.lilas, pele: PELE.clara, oculos: true },
  { cabelo: "coque", camisa: COR.rosa, pele: PELE.media, corCabelo: "#8a4b2a" }, { cabelo: "curto", camisa: COR.azul, pele: PELE.escura, corCabelo: "#2e2430" },
  { cabelo: "cacheado", camisa: COR.vermelho, pele: PELE.media, corCabelo: "#5a3524" }, { cabelo: "vovó", camisa: COR.verde, pele: PELE.clara, oculos: true },
];
/** Pessoa enquadrada pelo rosto: (cx, cy) = centro da cabeca. */
const Rosto: React.FC<Partial<PessoaProps> & { cx: number; cy: number; s: number }> = ({ cx, cy, s, ...p }) => <Pessoa {...p} x={cx} y={cy + 392 * s} s={s} />;
/** Fileiras de gente na praca. extra(i) muda a expressao de cada um. */
const Multidao: React.FC<{ lf: number; y: number; n?: number; s?: number; filas?: number; extra?: (i: number) => Partial<PessoaProps>; passo?: number }> = ({ lf, y, n = 5, s = 0.8, filas = 2, extra, passo }) => (
  <g>{Array.from({ length: filas }, (_, r) => filas - 1 - r).map((r) => Array.from({ length: n + (r % 2) }, (_, c) => {
    const i = r * 7 + c, sc = s * (1 - r * 0.16), dx = passo ?? 1080 / n;
    return <Pessoa key={i} {...POVO[(i * 3 + r) % POVO.length]} x={dx * (c + 0.5) - (r % 2) * dx / 2} y={y - r * 150 * s + bob(lf, i, 3)} s={sc} olhos={pisca(lf, i)} {...(extra ? extra(i) : {})} />;
  }))}</g>
);
const Gota: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => <path d={`M ${x} ${y - 46 * s} q ${34 * s} ${44 * s} 0 ${62 * s} q ${-34 * s} ${-18 * s} 0 ${-62 * s} Z`} fill="#7cc4f5" stroke="#3f8fd0" strokeWidth={5} />;

export type Cena = { id: string; t: number; cam?: (lf: number, n: number) => [number, number, number]; draw: (lf: number, k: (seg: number) => number, n: number) => React.ReactNode };

const P = palavra, F = fala;

const LISTA: Cena[] = [
  { id: "titulo", t: 0, cam: () => [540, 960, 1], draw: (lf) => (
    <g>
      <rect x={-200} y={-200} width={1480} height={2320} fill="#2c2f6b" />
      {Array.from({ length: 9 }, (_, i) => <g key={i}><rect x={-40 + i * 130} y={1180 + ((i * 53) % 5) * 60} width={118} height={900} fill={i % 2 ? "#3a3d86" : "#34377a"} />
        {Array.from({ length: 5 }, (_, j) => ((i * 7 + j * 3) % 4 < 2) && <rect key={j} x={-14 + i * 130 + (j % 2) * 52} y={1240 + ((i * 53) % 5) * 60 + j * 74} width={26} height={30} fill={(lf + i * 5 + j * 9) % 40 < 30 ? "#ffd23f" : "#6b6fa8"} />)}</g>)}
      <g transform={`translate(540 760) scale(${0.9 + 0.1 * pop(lf, 0, 10)})`}>
        <Texto x={0} y={0} size={170} cor="#fff">Nessa</Texto>
        <Texto x={0} y={175} size={170} cor="#ffd23f">cidade{".".repeat(1 + Math.min(2, Math.floor(lf / 6)))}</Texto>
      </g>
    </g>) },

  { id: "praca-chove", t: P(0, "toda"), cam: (lf) => { const z = 1.9 - 0.9 * ease(lf / 16); return [540, 960 + (z - 1) * 330, z]; }, draw: (lf, k) => {
    const chora = cl((lf - k(P(0, "chora")) + 4) / 10), chove = cl((lf - k(P(0, "chove"))) / 8);
    return (
      <g>
        <Cidade seed={1} ceu={chove > 0 ? ["#9fb6cf", "#dfe6ee"] : ["#8fd3f4", "#fde9c9"]} />
        <Pessoa {...POVO[1]} x={880} y={1330} s={0.72} olhos="arregalados" boca="o" olhar={[-1, 0]} />
        <Pessoa {...POVO[3]} x={150} y={1320} s={0.72} olhos="arregalados" boca="o" olhar={[1, 0]} />
        <Pessoa {...POVO[4]} x={300} y={1560 + bob(lf, 1, 3)} s={0.95} olhos={chora > 0 ? "tristes" : "abertos"} boca={chora > 0 ? "choro" : "triste"} choro={chora} />
        <g transform={`translate(0 ${-520 + 520 * ease((lf - k(P(0, "chora"))) / 12)})`}><Nuvem x={320} y={760} s={1.25} cor="#dfe5ee" /></g>
        {chove > 0 && <Chuva f={lf} x0={120} x1={540} y0={830} y1={1640} n={26} forca={chove} />}
        <Pessoa {...MENINO} x={700} y={1740 + bob(lf, 0, 4)} s={1.3} olhos={pisca(lf)} boca="fala" braco="aponta" olhar={[-0.6, 0]} vira />
      </g>);
  } },

  { id: "menino-serio", t: F(1), draw: (lf) => (
    <g><g transform="translate(-300 -420) scale(1.6)"><Cidade seed={2} /></g>
      <Rosto {...MENINO} cx={540} cy={860 + bob(lf, 0, 5)} s={2.5} olhos={pisca(lf, 2)} boca={lf % 8 < 4 ? "fala" : "reta"} braco="baixo" /></g>) },

  { id: "chorou-choveu", t: P(1, "chorou"), draw: (lf, k) => {
    const cai = cl((lf - k(P(1, "choveu"))) / 7);
    return (
      <g><g transform="translate(-200 -300) scale(1.4)"><Cidade seed={3} ceu={["#9fb6cf", "#dfe6ee"]} /></g>
        <Rosto {...POVO[1]} cx={540} cy={1060} s={2.2} olhos="tristes" boca="choro" choro={cl((lf + 4) / 8)} />
        <g transform={`translate(0 ${-760 + 760 * ease(cai)})`}><Nuvem x={540} y={470} s={2.1} cor="#d5dce8" /></g>
        {cai > 0.6 && <Chuva f={lf} x0={150} x1={930} y0={560} y1={1960} n={40} forca={cai} />}
      </g>);
  } },

  { id: "bebe", t: F(2), draw: (lf) => (
    <g><Sala parede="#cdb9ee" piso="#a98fd0" horizonte={1380} listras="#c2abea" />
      <g transform="translate(250 520)"><rect x={-150} y={-190} width={300} height={380} rx={16} fill="#9fb6cf" {...st} /><path d="M 0 -190 v 380 M -150 0 h 300" stroke={INK} strokeWidth={7} /><g transform="scale(0.42)"><Nuvem x={0} y={-80} cor="#e7ecf3" /></g></g>
      <g transform={`translate(600 1360) rotate(${Math.sin(lf / 3) * 2})`}>
        <Pessoa cabelo="bebe" camisa={COR.turquesa} pele={PELE.clara} x={0} y={-60} s={1.15} olhos="fechados" boca="choro" choro={1} braco="alto" />
        <rect x={-290} y={-330} width={580} height={330} rx={26} fill="none" {...st} strokeWidth={12} stroke="#fff" />
        {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-262 + i * 70} y={-330} width={30} height={330} rx={12} fill="#fff" {...st} strokeWidth={5} />)}
        <rect x={-310} y={-350} width={620} height={46} rx={20} fill="#fff" {...st} /><rect x={-310} y={-30} width={620} height={46} rx={20} fill="#fff" {...st} />
      </g>
      {[0, 1, 2].map((i) => <g key={i} opacity={cl(1 - ((lf + i * 9) % 27) / 27)}><Texto x={860 + i * 30} y={760 - ((lf + i * 9) % 27) * 7} size={90} cor="#fff" contorno rot={12}>BUÁ!</Texto></g>)}
    </g>) },

  { id: "guarda-chuvas", t: P(2, "rua"), draw: (lf, k) => {
    const a = k(P(2, "abre"));
    return (
      <g><Cidade seed={4} ceu={["#9fb6cf", "#dfe6ee"]} horizonte={1120} />
        {[0, 1, 2, 3, 4].map((i) => { const ab = pop(lf, a + i * 2, 7), x = 120 + i * 210, y = 1540 + (i % 2) * 70;
          return <g key={i}><Pessoa {...POVO[(i * 2 + 1) % POVO.length]} x={x} y={y} s={0.82} olhos="abertos" olhar={[0, -1]} boca="reta" braco="segura" />
            <GuardaChuva x={x + 118} y={y - 520} s={0.86} cor={[COR.vermelho, COR.amarelo, COR.azul, COR.rosa, COR.verde][i]} aberto={ab} /></g>; })}
        {lf > a + 8 && <Chuva f={lf} n={60} forca={cl((lf - a - 8) / 8)} />}
      </g>);
  } },

  { id: "fazer-rir", t: F(3), draw: (lf, k) => {
    const r = k(P(3, "rirem"));
    return (
      <g><Cidade seed={5} />
        {[[150, 1350, 0], [930, 1350, 3], [250, 1640, 4], [860, 1650, 6]].map(([x, y, i], j) => <Pessoa key={j} {...POVO[i]} x={x} y={y + (lf > r - 12 ? Math.abs(Math.sin(lf / 2.5 + j)) * -14 : 0)} s={0.8} olhos={lf > r - 12 ? "felizes" : "abertos"} boca={lf > r - 12 ? "riso" : "sorriso"} olhar={[x < 540 ? 1 : -1, 0]} vira={x > 540} />)}
        <Pessoa {...POVO[5]} x={540} y={1560 + Math.abs(Math.sin(lf / 4)) * -40} s={1.05} olhos="arregalados" boca="riso" braco="alto" narizPalhaco inclina={Math.sin(lf / 4) * 8} />
        {[0, 1, 2].map((i) => <circle key={i} cx={540 + Math.cos(lf / 5 + i * 2.1) * 150} cy={900 + Math.sin(lf / 5 + i * 2.1) * 90} r={34} fill={[COR.vermelho, COR.amarelo, COR.azul][i]} {...st} />)}
        {lf > r - 12 && [[170, 930, -10], [900, 950, 10], [330, 1230, 6]].map(([x, y, rot], i) => <g key={i} transform={`translate(${x} ${y}) scale(${pop(lf, r - 12 + i * 4)}) translate(${-x} ${-y})`}><Texto x={x} y={y} size={110} cor="#fff" contorno rot={rot}>HA HA</Texto></g>)}
      </g>);
  } },

  { id: "padeiro", t: F(4), draw: (lf, k) => {
    const pi = k(P(4, "piada"));
    return (
      <g><Sala parede="#fde6bf" piso="#c98b55" horizonte={1500} />
        <g transform="translate(540 430)"><rect x={-330} y={-90} width={660} height={180} rx={24} fill="#f29bb7" {...st} /><Texto x={0} y={34} size={104} cor="#fff" contorno>PADARIA</Texto></g>
        <Pessoa cabelo="chef" camisa="#fff" pele={PELE.clara} bigode corCabelo="#6b4a3a" x={600} y={1560 + bob(lf, 0, 4)} s={1.5} olhos={lf > pi ? "felizes" : "abertos"} boca={lf > pi ? "riso" : "fala"} braco="aponta" />
        <rect x={-200} y={1380} width={1480} height={700} fill="#b9703f" {...st} /><rect x={-200} y={1350} width={1480} height={60} fill="#d99a5b" {...st} />
        {[150, 330, 890].map((x, i) => <g key={i} transform={`translate(${x} 1320)`}><ellipse rx={84} ry={40} fill="#e6a85c" {...st} /><path d="M -40 -14 l 16 24 M -4 -18 l 16 26 M 32 -14 l 14 22" stroke={INK} strokeWidth={5} /></g>)}
        <g transform={`translate(250 760) scale(${pop(lf, 4)})`}><Balao x={0} y={0} w={400} h={190} ponta={110}><Texto x={0} y={-10} size={54}>sabe a do</Texto><Texto x={0} y={54} size={54}>pão de queijo?</Texto></Balao></g>
        {lf > pi && <g transform={`translate(880 800) scale(${pop(lf, pi)})`}><Texto x={0} y={0} size={120} cor="#fff" contorno rot={10}>KKKK</Texto></g>}
      </g>);
  } },

  { id: "motorista", t: P(4, "motorista") - 0.3, draw: (lf, k) => {
    const nz = pop(lf, k(P(4, "nariz")), 8);
    return (
      <g><rect x={-200} y={-200} width={1480} height={2320} fill="#e8eef7" />
        {[0, 1, 2].map((i) => <g key={i}><rect x={-60 + i * 400 - (lf * 9) % 400} y={250} width={1700} height={0} /><rect x={-40 + i * 390} y={240} width={340} height={470} rx={30} fill="#aee0f5" {...st} /></g>)}
        <g transform={`translate(${-(lf * 14) % 520} 0)`}>{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={i * 520 - 200} y={430} width={170} height={280} fill={["#f2a38c", "#8fd0c0", "#c4a9e8", "#f6c95a", "#f29bb7"][i]} opacity={0.55} />)}</g>
        {[0, 1, 2].map((i) => <rect key={i} x={-40 + i * 390} y={240} width={340} height={470} rx={30} fill="none" {...st} />)}
        <rect x={-200} y={1240} width={1480} height={900} fill="#5a6591" {...st} />
        <Pessoa cabelo="quepe" corCabelo={COR.azul} camisa={COR.azul} pele={PELE.escura} x={540} y={1760 + bob(lf, 0, 6)} s={1.75} olhos="felizes" boca="riso" braco="baixo" />
        <g transform={`translate(540 ${1760 + bob(lf, 0, 6) - 348 * 1.75}) scale(${nz * (1 + 0.12 * Math.sin(lf / 2))})`}><circle r={52} fill="#e8352f" {...st} /><circle cx={-16} cy={-18} r={12} fill="#fff" opacity={0.8} /></g>
        <g transform="translate(540 1500)"><circle r={210} fill="none" stroke={INK} strokeWidth={54} /><circle r={210} fill="none" stroke="#3b4668" strokeWidth={36} /><circle r={48} fill="#3b4668" {...st} /><path d="M -200 0 h 400 M 0 0 v 200" stroke={INK} strokeWidth={30} /></g>
        {nz > 0 && <g transform={`translate(880 900) scale(${nz})`}><Texto x={0} y={0} size={110} cor="#fff" contorno rot={-8}>FON!</Texto></g>}
      </g>);
  } },

  { id: "professora", t: F(5), draw: (lf, k) => {
    const dez = pop(lf, k(P(5, "dez")), 9), prova = k(P(5, "prova"));
    return (
      <g><Sala parede="#cfe9d8" piso="#d7b98a" horizonte={1420} />
        <Quadro x={540} y={470} w={760} h={420}><Texto x={0} y={-60} size={120} cor="#f4f4e8">PROVA</Texto><Texto x={0} y={70} size={56} cor="#bfe3c9" peso={600}>proibido chorar :)</Texto></Quadro>
        <Pessoa cabelo="coque" camisa={COR.verde} pele={PELE.clara} corCabelo="#8a4b2a" saia oculos x={300} y={1560 + bob(lf, 0, 4)} s={1.25} olhos={pisca(lf)} boca="sorriso" braco="segura" />
        <g transform={`translate(${300 + 180} 880) rotate(8) scale(${dez})`}><rect x={-120} y={-150} width={240} height={300} rx={12} fill="#fff" {...st} /><Texto x={0} y={50} size={170} cor="#e8352f">10</Texto><path d="M -70 96 h 140" stroke="#e8352f" strokeWidth={8} /></g>
        <rect x={610} y={1420} width={420} height={40} rx={10} fill="#b9703f" {...st} /><rect x={640} y={1460} width={30} height={330} fill="#8c5530" {...st} /><rect x={970} y={1460} width={30} height={330} fill="#8c5530" {...st} />
        <Pessoa {...MENINO} x={820} y={1560} s={1.0} olhos="arregalados" boca={lf > prova ? "reta" : "triste"} choro={lf > prova ? 0.12 + 0.05 * Math.sin(lf / 2) : 0} inclina={Math.sin(lf * 1.4) * (lf > prova ? 1.6 : 0)} />
      </g>);
  } },

  { id: "seca", t: F(6), cam: (lf) => [540, 960 - 60 * ease(lf / 30), 1.02 + lf * 0.0012], draw: (lf, k) => {
    const n = Math.round(365 * ease((lf - k(P(6, "não")) + 6) / 26));
    return (
      <g><Cidade seed={6} ceu={["#ffb35c", "#ffe9a8"]} seca semBandeira />
        <Sol x={540} y={330} r={190} f={lf} />
        {[0, 1, 2].map((i) => <path key={i} d={`M ${180 + i * 330} ${1000 - ((lf * 3 + i * 40) % 160)} q 26 -40 0 -80 q -26 -40 0 -80`} fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.6 - ((lf * 3 + i * 40) % 160) / 320} />)}
        <g transform={`translate(540 1010) scale(${pop(lf, 2)})`}><rect x={-20} y={150} width={40} height={700} fill="#8c5530" {...st} /><rect x={-340} y={-190} width={680} height={380} rx={24} fill="#fff" {...st} /><Texto x={0} y={-80} size={64}>DIAS SEM CHUVA</Texto><Texto x={0} y={120} size={220} cor="#e8352f">{n}</Texto></g>
      </g>);
  } },

  { id: "represa", t: F(7), draw: (lf) => (
    <g><rect x={-200} y={-200} width={1480} height={1400} fill="#ffd9a0" />
      <path d="M -200 600 L 300 600 L 380 1150 L -200 1150 Z" fill="#b8bfcf" {...st} /><path d="M 1280 600 L 780 600 L 700 1150 L 1280 1150 Z" fill="#b8bfcf" {...st} />
      <rect x={-200} y={1100} width={1480} height={1000} fill="#c9925a" {...st} />
      {[[100, 1250, 260, 1420, 180, 1600], [420, 1180, 520, 1400, 760, 1500], [700, 1300, 900, 1250, 980, 1480], [300, 1560, 560, 1640, 520, 1860], [820, 1600, 700, 1760, 940, 1880]].map((p, i) => <path key={i} d={`M ${p[0]} ${p[1]} L ${p[2]} ${p[3]} L ${p[4]} ${p[5]}`} fill="none" stroke="#8c5a2e" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />)}
      <g transform={`translate(560 1700) rotate(${-12 + Math.sin(lf / 6) * 2})`}><path d="M -150 0 h 230" stroke="#fff" strokeWidth={12} strokeLinecap="round" />{[-110, -70, -30, 10, 50].map((x) => <path key={x} d={`M ${x} -40 v 80`} stroke="#fff" strokeWidth={10} strokeLinecap="round" />)}<path d="M 80 0 l 60 -44 v 88 Z" fill="#fff" /><circle cx={-170} cy={0} r={36} fill="#fff" /><circle cx={-178} cy={-6} r={8} fill={INK} /></g>
      <g transform={`translate(830 880) scale(${pop(lf, 3)})`}><rect x={-14} y={0} width={28} height={260} fill="#8c5530" {...st} /><rect x={-210} y={-120} width={420} height={150} rx={18} fill="#fff" {...st} /><Texto x={0} y={-22} size={76}>REPRESA</Texto></g>
    </g>) },

  { id: "planta", t: P(7, "as"), draw: (lf) => (
    <g><Sala parede="#bfe3ee" piso="#d7b98a" horizonte={1500} />
      <g transform="translate(540 1300)"><Tomateiro x={0} y={-230} s={2.6} murcho={ease(lf / 22)} /><path d="M -220 -240 h 440 l -50 300 h -340 Z" fill="#d9634f" {...st} /><rect x={-250} y={-290} width={500} height={70} rx={16} fill="#e87e68" {...st} /></g>
      {lf > 14 && [0, 1].map((i) => <ellipse key={i} cx={420 + i * 260} cy={1560 + i * 30} rx={50} ry={20} fill="#b9a56a" stroke={INK} strokeWidth={5} transform={`rotate(${i ? 20 : -15} ${420 + i * 260} 1560)`} />)}
    </g>) },

  { id: "rio-seco", t: P(7, "e"), draw: (lf) => (
    <g><rect x={-200} y={-200} width={1480} height={1300} fill="#ffd9a0" /><Sol x={860} y={320} r={120} f={lf} />
      <path d="M -200 900 q 300 -120 560 0 t 920 -40 V 1100 H -200 Z" fill="#a8cf8e" {...st} />
      <path d="M 300 1000 q 200 300 -200 1100 h 1000 q 300 -700 -300 -1100 Z" fill="#e0b47a" {...st} />
      <g transform={`translate(${520 + Math.sin(lf / 30) * 6} 1420) rotate(-9)`}><path d="M -200 0 h 400 l -60 110 h -280 Z" fill="#e85a4f" {...st} /><path d="M 0 0 v -300" stroke={INK} strokeWidth={10} /><path d="M 10 -290 l 160 250 h -160 Z" fill="#fff" {...st} /></g>
      <g transform={`translate(${-100 + lf * 16} ${1720 - Math.abs(Math.sin(lf / 4)) * 60}) rotate(${lf * 12})`}><circle r={60} fill="none" stroke="#a8683c" strokeWidth={9} /><path d="M -50 -30 q 50 60 100 0 M -40 40 q 40 -70 80 -10 M 0 -58 v 116" fill="none" stroke="#a8683c" strokeWidth={7} /></g>
      {[0, 1, 2].map((i) => <ellipse key={i} cx={-160 + lf * 16 - i * 70} cy={1790} rx={40 - i * 8} ry={18 - i * 3} fill="#f1d7a6" opacity={0.8 - i * 0.2} />)}
    </g>) },

  { id: "prefeito", t: F(8), draw: (lf, k) => {
    const idea = pop(lf, k(P(8, "ideia")) - 3, 9);
    return (
      <g><g transform="translate(-200 -260) scale(1.4)"><Cidade seed={7} ceu={["#ffb35c", "#ffe9a8"]} seca /></g>
        <Rosto cabelo="cartola" camisa="#3b4668" pele={PELE.clara} bigode corCabelo="#3a2c2c" faixa cx={540} cy={1120 + bob(lf, 0, 5)} s={2.0} olhos={idea > 0.5 ? "arregalados" : pisca(lf)} boca={idea > 0.5 ? "riso" : "fala"} olhar={[0, idea > 0.5 ? -1 : 0]} braco={idea > 0.5 ? "aponta" : "baixo"} />
        <g transform={`translate(860 400) scale(${idea})`}><path d="M 0 -150 a 110 110 0 0 1 60 200 v 50 h -120 v -50 a 110 110 0 0 1 60 -200 Z" fill="#ffe27a" {...st} /><rect x={-50} y={100} width={100} height={56} rx={12} fill="#c9cfdd" {...st} />{[-150, -60, 60, 150].map((a) => <path key={a} d="M 0 -190 v -60" stroke="#ffc93c" strokeWidth={12} strokeLinecap="round" transform={`rotate(${a * 0.6})`} />)}</g>
      </g>);
  } },

  { id: "cinema", t: P(8, "juntou"), cam: (lf) => [540, 960 - 40 * ease(lf / 40), 1 + lf * 0.0009], draw: (lf, k) => {
    const liga = cl((lf - k(P(8, "filme")) + 4) / 6);
    return (
      <g><Cidade seed={8} ceu={["#3a3f7a", "#8a6aa8"]} noite seca />
        <g transform="translate(540 640)"><rect x={-24} y={300} width={48} height={260} fill="#3b4668" {...st} /><rect x={-400} y={-300} width={800} height={620} rx={26} fill={INK} {...st} />
          <rect x={-370} y={-270} width={740} height={560} rx={12} fill={liga > 0 ? "#7c8fc7" : "#1c2238"} />
          {liga > 0 && <g opacity={liga}><Chuva f={lf} x0={-370} x1={370} y0={-270} y1={200} n={22} />
            <g transform="translate(-90 210)"><ellipse cx={0} cy={-70} rx={120} ry={90} fill="#c98b55" {...st} /><ellipse cx={-110} cy={-90} rx={34} ry={70} fill="#8c5530" {...st} /><ellipse cx={110} cy={-90} rx={34} ry={70} fill="#8c5530" {...st} /><circle cx={-40} cy={-90} r={26} fill="#fff" {...st} strokeWidth={4} /><circle cx={40} cy={-90} r={26} fill="#fff" {...st} strokeWidth={4} /><circle cx={-40} cy={-84} r={13} fill={INK} /><circle cx={40} cy={-84} r={13} fill={INK} /><ellipse cx={0} cy={-46} rx={18} ry={12} fill={INK} /><path d="M -24 -14 q 24 -22 48 0" fill="none" stroke={INK} strokeWidth={6} /><Gota x={-64} y={-20} s={0.7} /></g>
            <g transform="translate(210 -90)"><path d="M 0 60 C -150 -40 -60 -150 0 -70 C 60 -150 150 -40 0 60 Z" fill="#e8453c" {...st} /><path d="M 6 -66 l -26 40 l 34 16 l -22 44" fill="none" stroke={INK} strokeWidth={7} /></g></g>}
        </g>
        {[1, 0].map((r) => Array.from({ length: 5 + r }, (_, c) => <Pessoa key={r * 9 + c} {...POVO[(c * 3 + r * 5) % POVO.length]} costas x={(1080 / 5) * (c + 0.5) - r * 108} y={1840 - r * 190 + bob(lf, c + r, 3)} s={1.05 - r * 0.2} />))}
      </g>);
  } },

  { id: "ninguem-chorou", t: F(9), draw: (lf) => (
    <g><Cidade seed={8} ceu={["#3a3f7a", "#8a6aa8"]} noite seca />
      <rect x={-200} y={-200} width={1480} height={2320} fill="#9db0ff" opacity={0.10 + 0.05 * Math.sin(lf / 3)} />
      <Multidao lf={lf} y={1400} n={4} s={1.02} filas={2} extra={(i) => ({ olhos: (lf + i * 23) % 70 < 4 ? "fechados" : "abertos", boca: i === 1 ? "o" : "reta" })} />
      <g transform={`translate(${200 + lf * 5} ${1700 - Math.abs(Math.sin(lf / 3)) * 50})`}><ellipse rx={30} ry={18} fill="#58b98a" {...st} strokeWidth={5} /><path d="M 20 -8 l 30 -26 M -10 14 l -24 20 M 10 14 l 20 22" stroke={INK} strokeWidth={5} strokeLinecap="round" /></g>
      <Texto x={Math.max(240, 200 + lf * 5)} y={1620} size={64} cor="#fff" contorno>cri... cri...</Texto>
    </g>) },

  { id: "desaprendido", t: P(9, "gente") - 0.12, draw: (lf) => (
    <g><g transform="translate(-300 -420) scale(1.6)"><Cidade seed={8} ceu={["#3a3f7a", "#8a6aa8"]} noite seca /></g>
      <Rosto {...MENINO} cx={540} cy={900 + bob(lf, 0, 5)} s={2.3} olhos={pisca(lf, 3)} boca="triste" braco="ombros" olhar={[0, 0.4]} /></g>) },

  { id: "vo-microfone", t: F(10), cam: (lf) => [540, 960, 1.25 - 0.25 * ease(lf / 14)], draw: (lf, k) => {
    const chega = ease((lf - 2) / 18);
    return (
      <g><Cidade seed={8} ceu={["#3a3f7a", "#8a6aa8"]} noite seca horizonte={1000} />
        <rect x={-200} y={1380} width={1480} height={800} fill="#a8683c" {...st} /><rect x={-200} y={1340} width={1480} height={70} fill="#c98b55" {...st} />
        <Bandeirinhas y={500} />
        <g transform={`translate(${-420 + 420 * chega} 0)`}><Pessoa {...VO} x={520} y={1400 + Math.abs(Math.sin(lf / 3)) * -10 * (1 - chega)} s={1.5} olhos={pisca(lf)} boca={lf > k(P(10, "falou")) ? "fala" : "reta"} braco="segura" />
          <Microfone x={520 + 215} y={1400 - 640} s={1.3} rot={-12} /></g>
        <ellipse cx={540} cy={1420} rx={420} ry={50} fill="#fff" opacity={0.12} />
      </g>);
  } },

  { id: "vou-embora", t: P(10, "eu") - 0.1, draw: (lf) => (
    <g><rect x={-200} y={-200} width={1480} height={2320} fill="#3a3f7a" />
      {Array.from({ length: 14 }, (_, i) => <path key={i} d="M 540 960 L 480 -900 L 600 -900 Z" fill="#fff" opacity={0.06} transform={`rotate(${i * 25.7 + lf * 0.5} 540 960)`} />)}
      <Rosto {...VO} cx={470} cy={1120 + bob(lf, 0, 4)} s={2.35} olhos="tristes" boca={lf % 7 < 4 ? "aberta" : "fala"} braco="segura" />
      <Microfone x={470 + 340} y={1120 + 392 * 2.35 - 1010} s={2.0} rot={-12} />
      <g transform={`translate(650 430) scale(${pop(lf, 5, 9)}) rotate(${Math.sin(lf / 5) * 1.5})`}><Balao x={0} y={0} w={700} h={330} ponta={-140}><Texto x={0} y={-22} size={100}>EU VOU</Texto><Texto x={0} y={92} size={100} cor="#e8352f">EMBORA!</Texto></Balao></g>
    </g>) },

  { id: "oitenta-anos", t: F(11), cam: (lf) => [540, 960, 1.0 + lf * 0.0018], draw: (lf, k) => {
    const oit = pop(lf, k(P(11, "oitenta")) - 2, 9);
    return (
      <g><Cidade seed={9} ceu={["#3a3f7a", "#8a6aa8"]} noite seca horizonte={1250} semBandeira />
        <g transform="translate(400 1250)"><rect x={-330} y={-640} width={660} height={640} fill="#f6c95a" {...st} /><path d="M -380 -640 L 0 -900 L 380 -640 Z" fill="#d9634f" {...st} /><rect x={-90} y={-330} width={180} height={330} rx={12} fill="#8c5530" {...st} /><circle cx={56} cy={-160} r={12} fill="#ffd23f" {...st} strokeWidth={4} /><rect x={-270} y={-540} width={150} height={150} rx={8} fill="#ffe27a" {...st} /><rect x={120} y={-540} width={150} height={150} rx={8} fill="#ffe27a" {...st} />
          <g transform={`translate(0 -745) scale(${pop(lf, 3)})`}><rect x={-200} y={-52} width={400} height={104} rx={16} fill="#fff" {...st} /><Texto x={0} y={24} size={62}>DESDE 1946</Texto></g></g>
        <Pessoa {...VO} x={800} y={1640 + bob(lf, 0, 3)} s={1.15} olhos="tristes" boca="triste" />
        <g transform="translate(990 1560)"><rect x={-90} y={-130} width={180} height={150} rx={18} fill="#a8683c" {...st} /><path d="M -34 -130 v -34 h 68 v 34" fill="none" {...st} /><path d="M -90 -70 h 180" stroke={INK} strokeWidth={6} /></g>
        <g transform={`translate(800 760) scale(${oit}) rotate(${Math.sin(lf / 4) * 4})`}><circle r={150} fill="#e8352f" {...st} /><Texto x={0} y={30} size={150} cor="#fff">80</Texto><Texto x={0} y={90} size={44} cor="#fff">anos</Texto></g>
      </g>);
  } },

  { id: "vo-chora", t: F(12), draw: (lf) => (
    <g><g transform="translate(-300 -420) scale(1.6)"><Cidade seed={8} ceu={["#3a3f7a", "#8a6aa8"]} noite seca /></g>
      <Rosto {...VOVO} cx={540} cy={920 + Math.sin(lf * 1.2) * 4} s={2.4} olhos="tristes" boca="choro" choro={ease((lf - 6) / 22)} /></g>) },

  { id: "menino-chora", t: P(12, "depois", 0), draw: (lf) => (
    <g><g transform="translate(-520 -420) scale(1.6)"><Cidade seed={8} ceu={["#3a3f7a", "#8a6aa8"]} noite seca /></g>
      <Rosto {...MENINO} cx={540} cy={920 + Math.sin(lf * 1.2) * 4} s={2.5} olhos="fechados" boca="choro" choro={ease(lf / 10)} /></g>) },

  { id: "praca-chora", t: P(12, "depois", 1), cam: (lf) => [540, 960, 1.12 - 0.12 * ease(lf / 30)], draw: (lf) => {
    const nuv = ease(lf / 26);
    return (
      <g><Cidade seed={8} ceu={["#3a3f7a", "#6f7aa8"]} noite seca />
        <Multidao lf={lf} y={1400} n={5} s={0.86} filas={3} extra={(i) => ({ olhos: i % 3 === 0 ? "fechados" : "tristes", boca: "choro", choro: ease((lf - (i % 5) * 2) / 10) })} />
        <Nuvem x={-320 + 560 * nuv} y={300} s={1.7} cor="#aab3c9" /><Nuvem x={1400 - 560 * nuv} y={380} s={1.8} cor="#97a1ba" /><Nuvem x={540} y={-260 + 400 * nuv} s={1.5} cor="#b9c1d4" />
        {lf > 24 && <Chuva f={lf} n={50} forca={cl((lf - 24) / 12)} />}
      </g>);
  } },

  { id: "tres-dias", t: F(13), cam: (lf) => [540, 960, 1.0 + lf * 0.001], draw: (lf, k) => {
    const dia = lf >= k(P(13, "sem")) ? 3 : lf >= k(P(13, "dias")) ? 2 : 1, troca = lf - (dia === 3 ? k(P(13, "sem")) : dia === 2 ? k(P(13, "dias")) : 0);
    return (
      <g><Cidade seed={10} ceu={["#6f7f9c", "#b9c6d6"]} horizonte={1180} semBandeira />
        <path d={`M -200 ${1500 - dia * 70} q 200 -30 400 0 t 400 0 t 400 0 t 400 0 V 2200 H -200 Z`} fill="#6fb7ee" stroke="#3f8fd0" strokeWidth={7} transform={`translate(${-(lf * 6) % 400} 0)`} />
        <Nuvem x={220} y={230} s={1.6} cor="#97a1ba" /><Nuvem x={860} y={300} s={1.7} cor="#aab3c9" />
        <Chuva f={lf} n={90} />
        <g transform={`translate(540 820) scale(${0.85 + 0.15 * pop(troca, 0, 7)})`}><rect x={-250} y={-210} width={500} height={420} rx={30} fill="#fff" {...st} /><rect x={-250} y={-210} width={500} height={110} rx={30} fill="#e8352f" {...st} /><Texto x={0} y={-128} size={70} cor="#fff">DIA</Texto><Texto x={0} y={150} size={240}>{dia}</Texto></g>
      </g>);
  } },

  { id: "e-o-vo", t: F(14), draw: (lf) => (
    <g><g transform="translate(-300 -420) scale(1.6)"><Cidade seed={10} ceu={["#6f7f9c", "#b9c6d6"]} semBandeira /></g>
      <GuardaChuva x={540 + 330} y={900 - 330} s={1.9} cor={COR.vermelho} />
      <Rosto {...MENINO} cx={540} cy={1000 + bob(lf, 0, 5)} s={2.2} olhos={pisca(lf, 1)} boca="fala" braco="segura" olhar={[0.5, -0.3]} />
      <Chuva f={lf} n={60} />
      <g transform={`translate(190 500) scale(${pop(lf, 4)}) rotate(-10)`}><Texto x={0} y={0} size={260} cor="#ffd23f" contorno>?</Texto></g>
    </g>) },

  { id: "tomates", t: P(14, "não"), cam: (lf, n) => [540, 960, 1.14 - 0.14 * ease(lf / 20) + Math.max(0, lf - n + 50) * 0.0012], draw: (lf, k) => {
    const fim = lf >= k(P(14, "tomates")) - 2;
    return (
      <g><rect x={-200} y={-200} width={1480} height={1500} fill="#b9c6d6" />
        <Nuvem x={240} y={240} s={1.5} cor="#aab3c9" /><Nuvem x={880} y={330} s={1.6} cor="#97a1ba" />
        <path d="M -200 1060 q 370 -90 740 0 t 740 0 V 2200 H -200 Z" fill="#8fcf8a" {...st} />
        <rect x={-200} y={1560} width={1480} height={600} fill="#8c5a2e" {...st} />
        {Array.from({ length: 9 }, (_, i) => <g key={i}><rect x={-30 + i * 140} y={880} width={44} height={330} rx={14} fill="#fff" {...st} strokeWidth={5} /></g>)}
        <rect x={-200} y={960} width={1480} height={36} fill="#fff" {...st} strokeWidth={5} />
        {[130, 330, 930].map((x, i) => <Tomateiro key={i} x={x} y={1640 + (i % 2) * 40} s={1.15 + 0.05 * Math.sin(lf / 6 + i)} />)}
        <Pessoa {...VO} x={630} y={1700 + bob(lf, 0, 4)} s={1.45} olhos={fim ? "piscada" : "felizes"} boca={fim ? "riso" : "sorriso"} braco={fim ? "alto" : "baixo"} />
        <g transform="translate(900 1750)"><path d="M -80 -120 h 160 l 20 120 h -200 Z" fill="#58b98a" {...st} /><path d="M 90 -90 l 110 -60" stroke={INK} strokeWidth={20} strokeLinecap="round" /><path d="M -80 -90 q -80 30 -10 80" fill="none" {...st} strokeWidth={10} /></g>
        <Chuva f={lf} n={70} />
      </g>);
  } },
];
export const CENAS: Cena[] = LISTA.sort((a, b) => a.t - b.t);

/** Qual cena esta no ar no segundo t, e ha quantos frames. */
export const cenaEm = (frame: number) => {
  const t = frame / FPS; let i = 0;
  while (i + 1 < CENAS.length && t >= CENAS[i + 1].t) i++;
  const ini = Math.round(CENAS[i].t * FPS), fim = Math.round((i + 1 < CENAS.length ? CENAS[i + 1].t : TOTAL_S) * FPS);
  return { cena: CENAS[i], i, lf: frame - ini, n: fim - ini, ini };
};
