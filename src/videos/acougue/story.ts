// story.ts — "O Menino que Chorou no Açougue" (estreia do canal, PT-BR)
// Regras da SKILL (references/STYLE_BIBLE.md): gancho paradoxal na 1ª frase, cenário em 1-2 linhas,
// escalada 3-6 beats, pivô com "viu só?", payoff irônico na última frase. 1080x1920 / 30 fps.
import manifest from "./tts_manifest.json";

export type V3 = [number, number, number];

export const FPS = 30;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

export type Light = "day" | "golden" | "interior";
export type Beat = "witch" | "sign" | "boy" | "spell" | "owner" | "payoff" | "end";

export const lightKey = (l: Light): "day" | "golden" => (l === "interior" ? "day" : l);

const D = (i: number) => (manifest.durations as number[])[i] ?? 2.6;
const GAP = 0.18;

export const LINES: { text: string; d: number; beat: Beat }[] = [
  { text: "Uma bruxa amaldiçoou o açougue da minha cidade.", d: D(0), beat: "witch" },
  { text: "A maldição era simples: ninguém podia chorar ali dentro.", d: D(1), beat: "sign" },
  { text: "Quem chorasse, a carne virava chumbo.", d: D(2), beat: "sign" },
  { text: "E mais grave: quem não chorasse perdia o gosto da carne para sempre.", d: D(3), beat: "boy" },
  { text: "O dono do açougue decidiu testar isso num menino de sete anos.", d: D(4), beat: "boy" },
  { text: "Ele pegou um pano de prato e começou a enrolar uma trolha de linguiça.", d: D(5), beat: "boy" },
  { text: "O menino segurou o choro. Segurou. Segurou.", d: D(6), beat: "boy" },
  { text: "Mas o cheiro de linguiça chegou antes.", d: D(7), beat: "spell" },
  { text: "Foi quando ele soltou o primeiro soluço.", d: D(8), beat: "spell" },
  { text: "E a linguiça virou chumbo bem na frente dele.", d: D(9), beat: "spell" },
  { text: "O açougueiro olhou para o menino e disse: foi a bruxa, não fui eu.", d: D(10), beat: "owner" },
  { text: "Mas quando o telefone tocou, ele largou tudo para atender.", d: D(11), beat: "owner" },
  { text: "Era a bruxa. Ela queria saber se o teste tinha dado certo.", d: D(12), beat: "payoff" },
  { text: "O menino nunca mais chorou no açougue. Nunca mais comeu linguiça.", d: D(13), beat: "end" },
];

export const T0 = (() => {
  let t = 0.0;
  return LINES.map((l) => { const s = t; t += l.d + GAP; return s; });
})();
export const TOTAL_T = T0[T0.length - 1] + LINES[LINES.length - 1].d + 0.6;
export const TOTAL = Math.round(TOTAL_T * FPS);

export const lineAt = (t: number) => {
  let i = 0;
  while (i + 1 < T0.length && t >= T0[i + 1]) i++;
  return i;
};

export type ShotDef = { id: number; a: number; b: number; light: Light; beat: Beat };

const beatShots = (() => {
  const out: { beat: Beat; a: number; b: number }[] = [];
  let cur: Beat | null = null;
  LINES.forEach((l, i) => {
    if (l.beat !== cur) {
      if (cur) out[out.length - 1].b = Math.floor(T0[i] * FPS);
      out.push({ beat: l.beat, a: Math.floor(T0[i] * FPS), b: TOTAL });
      cur = l.beat;
    }
  });
  return out;
})();

export const BEAT = { witch: 1, sign: 2, boy: 3, spell: 4, owner: 5, payoff: 6, end: 7 } as const;

export const SHOTS: ShotDef[] = beatShots.map((s, i) => ({
  id: i + 1, a: s.a, b: s.b, beat: s.beat, light: lightOf(s.beat),
}));

export const shotIndexAt = (f: number) => {
  let i = 0; while (i + 1 < SHOTS.length && f >= SHOTS[i + 1].a) i++;
  return i;
};

function lightOf(beat: Beat): Light {
  if (beat === "witch" || beat === "payoff") return "golden";
  return "interior";
}

// ------------------------------------------------------------------ camera
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * k, a.pos[1] + (b.pos[1] - a.pos[1]) * k, a.pos[2] + (b.pos[2] - a.pos[2]) * k],
  look: [a.look[0] + (b.look[0] - a.look[0]) * k, a.look[1] + (b.look[1] - a.look[1]) * k, a.look[2] + (b.look[2] - a.look[2]) * k],
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Partial<Cam> & { pos: V3; look: V3 } };
const run = (keys: Key[], f: number): Cam => {
  const full = (c: Partial<Cam> & { pos: V3; look: V3 }): Cam => ({ fov: 40, roll: 0, ...c });
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}) =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k] as V3, look, ...rest });

/** GEOMETRIA DO CENARIO (metros). Balcao em z=0, de z=-0.4 a z=+0.4, tampo em y=0.99.
 *  A camera fica na frente (z>0). ATENCAO as alturas: adulto = 1.68 m, crianca = 1.30 m.
 *  Quem fica ATRAS do balcao (z<0) so aparece do peito para cima; a crianca fica NA FRENTE (z>0),
 *  senao o balcao esconde ela inteira. Rode `node scripts/qa.mjs` depois de mexer aqui. */
export const COUNTER_Y = 0.99;
export const BOY: V3 = [-0.6, 0, 1.0];
export const OWNER: V3 = [0.6, 0, -0.95];
export const WITCH: V3 = [0, 0, -2.7];
export const WITCH_SCALE = 1.4;
export const MEAT: V3 = [0.75, 1.08, -0.05];
/** alturas dos olhos (para apontar a camera) */
const BOY_EYES = 1.07, OWNER_EYES = 1.44, WITCH_EYES = 1.44 * WITCH_SCALE;

/** primeiro frame ABSOLUTO da linha i */
export const lineFrame = (i: number) => Math.floor(T0[i] * FPS);
/** frame LOCAL (dentro do plano) em que a linha i comeca */
const L = (i: number) => lineFrame(i) - SHOTS.find((s) => s.beat === LINES[i].beat)!.a;

// REGRA: dentro de CAMS, `f` e SEMPRE o frame LOCAL do plano (0 = primeiro frame do plano), nunca o frame do video.
// `pushK(f, f0, rate)` aproxima a camera `rate` por frame a partir do frame local f0. Com frame absoluto a camera
// atravessa o cenario (foi esse o bug dos "personagens que somem").
const CAMS: Record<number, Key[]> = {
  // witch: a bruxa enorme atras do balcao, contra-plongee
  [BEAT.witch]: [{ f: 0, s: (f) => dolly([0.3, 1.25, 2.9], [0, 1.7, WITCH[2]], pushK(f, 0, 0.0022), { fov: 46, roll: -0.03 }) }],
  // sign: letreiro + dono; depois close nas linguicas ("a carne virava chumbo")
  [BEAT.sign]: [
    { f: 0, s: (f) => dolly([0.1, 1.7, 3.6], [0.2, 2.3, -3.75], pushK(f, 0, 0.0012), { fov: 44 }) },
    { f: L(2), cut: true, s: (f) => dolly([0.35, 1.55, 1.7], MEAT, pushK(f, L(2), 0.0016), { fov: 38, roll: 0.03 }) },
  ],
  // boy: os dois -> menino -> dono enrolando linguica -> close do menino segurando o choro
  [BEAT.boy]: [
    { f: 0, s: (f) => dolly([0, 1.3, 4.9], [0, 1.05, 0], pushK(f, 0, 0.0012), { fov: 50 }) },
    { f: L(4), cut: true, s: (f) => dolly([-0.3, 1.05, 3.7], [BOY[0], 0.8, BOY[2]], pushK(f, L(4), 0.0015), { fov: 42, roll: 0.03 }) },
    { f: L(5), cut: true, s: (f) => dolly([0.3, 1.5, 2.3], [OWNER[0], 1.3, OWNER[2]], pushK(f, L(5), 0.0014), { fov: 40, roll: -0.03 }) },
    { f: L(6), cut: true, s: (f) => dolly([-0.5, 1.12, 2.6], [BOY[0], BOY_EYES - 0.05, BOY[2]], pushK(f, L(6), 0.0016, 0.004, 30), { fov: 36 }) },
  ],
  // spell: menino fareja -> solta o soluco -> linguica vira chumbo
  [BEAT.spell]: [
    { f: 0, s: (f) => dolly([-1.1, 1.15, 2.8], [BOY[0], 0.98, BOY[2]], pushK(f, 0, 0.0015), { fov: 40, roll: 0.03 }) },
    { f: L(8), cut: true, s: (f) => dolly([-0.6, 1.1, 2.4], [BOY[0], BOY_EYES - 0.04, BOY[2]], pushK(f, L(8), 0.0018, 0.004, 30), { fov: 36 }) },
    { f: L(9), cut: true, s: (f) => dolly([0.45, 1.5, 1.35], MEAT, pushK(f, L(9), 0.0018), { fov: 36, roll: -0.03 }) },
  ],
  // owner: "foi a bruxa" -> telefone
  [BEAT.owner]: [
    { f: 0, s: (f) => dolly([0.2, 1.5, 2.4], [OWNER[0], 1.32, OWNER[2]], pushK(f, 0, 0.0015), { fov: 40, roll: -0.03 }) },
    { f: L(11), cut: true, s: (f) => dolly([0.85, 1.5, 1.5], [OWNER[0], OWNER_EYES - 0.04, OWNER[2]], pushK(f, L(11), 0.0016), { fov: 38, roll: 0.03 }) },
  ],
  // payoff: a bruxa no telefone
  [BEAT.payoff]: [{ f: 0, s: (f) => dolly([-0.25, 1.7, 1.2], [0, WITCH_EYES - 0.1, WITCH[2]], pushK(f, 0, 0.0019), { fov: 38 }) }],
  // end: geral, afastando
  [BEAT.end]: [{ f: 0, s: (f) => ({ pos: [0, 1.3, 4.3 + glide(f / 150) * 0.9] as V3, look: [0, 1.05, 0] as V3, fov: 50, roll: 0 }) }],
};

export const KICKS: [number, number][] = [];
export const kickAt = (t: number) => {
  let a = 0;
  for (const k of KICKS) {
    const n = Math.floor((t - k[0]) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += k[1] * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
/** f = frame ABSOLUTO do video; aqui ele vira frame LOCAL do plano antes de entrar em CAMS */
export const camAt = (id: number, f: number): Cam => {
  const shot = SHOTS[id - 1];
  const c = run(CAMS[BEAT[shot.beat]] ?? CAMS[BEAT.sign], f - shot.a), a = kickAt(f / FPS);
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const Ln = Math.hypot(d[0], d[1], d[2]), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * Ln * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};

// ------------------------------------------------------------------ lens
/** desfoque do fundo por LINHA (px a 1080 de largura; 0 = tudo nitido). Geral = 0, close = 10-13. */
const DOF_LINE = [0, 0, 9, 0, 9, 8, 12, 9, 12, 10, 8, 11, 9, 0];
export const dofAt = (f: number) => ({ cInf: DOF_LINE[lineAt(f / FPS)] ?? 0 });

export const XFADE: Record<number, number> = { [BEAT.witch]: 0, [BEAT.sign]: 8, [BEAT.payoff]: 6, [BEAT.end]: 6 };
export const FLASH_AT = SHOTS[BEAT.witch - 1].b - 2;

export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[BEAT[s.beat]];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) {
      const prev = s.id > 1 ? s.id - 1 : s.id;
      return [{ id: prev, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
    }
  }
  return [{ id: shotIndexAt(f) + 1, alpha: 1 }];
};
