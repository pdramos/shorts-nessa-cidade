// cast.ts — elenco do short "O Menino que Chorou no Acougue".
// Motor IGUAL ao do template da skill (Pool + Actor + Fx + stage). Os personagens sao desenhados com
// `bodyFront` do toon.ts (o desenhista da skill: cabeca-feijao, 14 expressoes, contorno ameixa) — NAO desenhe
// corpos na mao com poly(); so acrescente acessorios (chapeu, telefone, lagrimas) por cima.
import * as THREE from "three";
import { Pen, bodyFront, fxContact, headBlob, INK, type Outfit, type Expr } from "./toon";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";
import { NOINK } from "./ink";
import { SHOTS, T0, lineAt, BOY, OWNER, WITCH, WITCH_SCALE, type V3 } from "./story";

// ---------------- pool de canvas (1 canvas por desenho distinto; so redesenha quando a chave muda) ----------------
type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { cv, tex, w, h };
};
export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  /** k = escala do espaco de desenho para pixels (personagens: largura/600; efeitos: 1) */
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) { const l = want.get(r.key); if (l) l.push(r); else want.set(r.key, [r]); }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h); g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex; // escreve no PROPRIO req (o Actor guarda esse objeto)
    }
    this.reqs = [];
  }
}

// ---------------- cartoes ----------------
const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
/** metros por unidade de desenho: 1000 unidades = 2.16 m. Adulto (777 un.) = 1.68 m; crianca (600 un.) = 1.30 m.
 *  NAO mude para "consertar" enquadramento: mude a camera ou o `scale` do personagem. */
export const SU = 0.00216;
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);

/** personagem: cartao recortado (alphaTest, ESCREVE profundidade — por isso o desfoque e o balcao funcionam com ele),
 *  iluminado pelo cardShade da skill, na camada NOINK (a tinta do mundo nao contorna o retangulo). */
export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false;
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(BODY, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}
/** efeito sem luz: recorte duro, transparente suave, ou mancha de contato no chao (multiplica) */
export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false;
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean) { this.mesh.material = soft ? this.soft : this.mat; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    } else { this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 0; }
  }
}

/** bg: true = figurante/fundo: o verificador (scripts/qa.mjs) nao exige que o rosto dele apareca */
export type Place = { key: string; draw: (p: Pen) => void; x: number; y: number; z: number; scale?: number; mirror?: boolean; yaw?: number; roll?: number; size?: [number, number, number]; bg?: boolean };
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean };
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3 };
export type Stage = { places: Place[]; fx: FxPlace[] };

// ================================================================ ELENCO
const BOY_FIT: Outfit = { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#e2453c", build: "kid" };
const OWNER_FIT: Outfit = { jacket: "#f3efe4", pants: "#3b3f52", boots: "#4a2c18", hat: "hair", hair: "#3a2418", moustache: "#3a2418", buttons: "#c0353a", sash: "#c0353a", build: "stout", skin: "#f5c9a0" };
const WITCH_FIT: Outfit = { jacket: "#5b3fa8", dress: "#3d2a6b", pants: "#2b1d45", boots: "#1d1329", hat: "hair", hair: "#d9d6e8", skin: "#bfe0a0" };
const SEED = { boy: 3, owner: 5, witch: 2 };

/** medidas da cabeca no canvas 600x1000 (mesmas contas do bodyFront, parado em pe) */
const BUILD = { adult: { a: 118, torso: 1.1, legs: 1.4, tw: 0.8 }, stout: { a: 118, torso: 1.15, legs: 1.32, tw: 0.92 }, kid: { a: 112, torso: 0.85, legs: 1.0, tw: 0.72 } };
const anatomy = (o: Outfit, seed: number) => {
  const B = BUILD[o.build ?? "adult"], H = headBlob(seed, B.a, 0), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const chin = 975 - B.legs * HH - B.torso * HH, hc = chin - H.b, crown = hc - H.b;
  const hand: [number, number] = [300 + 1.18 * (((B.tw / 2) * W) / 1.06) + 16 * u, chin + 0.12 * HH - 0.6 * HH];
  return { W, HH, u, chin, hc, crown, hand };
};

type Pose = { expr: Expr; blink?: number; look?: number; tilt?: number; headTilt?: number; phone?: boolean; point?: boolean; tears?: number; light: number };
const poseKey = (who: string, q: Pose) => `${who}|${q.expr}|${q.blink ?? 0}|${q.look ?? 0}|${q.tilt ?? 0}|${q.headTilt ?? 0}|${q.phone ? 1 : 0}|${q.point ? 1 : 0}|${q.tears ?? -1}|${q.light}`;

const phone = (p: Pen, A: ReturnType<typeof anatomy>) => {
  const [hx, hy] = A.hand, u = A.u, x = hx - 13 * u, y = hy - 4 * u;
  p.poly([[x - 6 * u, y - 20 * u], [x + 6 * u, y - 21 * u], [x + 8 * u, y + 17 * u], [x - 4 * u, y + 18 * u]], "#2a2d38", 2.4 * u);
  p.dot(hx - 4 * u, hy + 4 * u, 5.5 * u);
};

const drawBoy = (p: Pen, q: Pose) => {
  bodyFront(p, BOY_FIT, { mode: "stand", expr: q.expr, blink: q.blink, look: q.look, tilt: q.tilt, headTilt: q.headTilt, light: q.light, seed: SEED.boy });
  if (q.tears === undefined) return;
  // lagrimas: dois riscos descendo dos olhos + gotas voando (fase 0..1)
  const A = anatomy(BOY_FIT, SEED.boy), u = A.u, ph = q.tears;
  for (const s of [-1, 1]) {
    const ex = 300 + s * 0.13 * A.W, ey = A.hc + 6 * u;
    p.stroke([[ex, ey + 6 * u], [ex + s * 3 * u, ey + 22 * u], [ex + s * 2 * u, A.chin - 6 * u]], 5 * u, "#8fd8ff");
    for (let i = 0; i < 3; i++) {
      const a = (ph + i / 3) % 1, x = ex + s * (26 + 60 * a) * u, y = ey - 10 * u + (a * a * 110 - a * 40) * u;
      p.ell(x, y, 6 * u * (1 - a * 0.4), 9 * u * (1 - a * 0.4), "#8fd8ff", 2 * u);
    }
  }
};
const drawOwner = (p: Pen, q: Pose) => {
  bodyFront(p, OWNER_FIT, { mode: "stand", expr: q.expr, blink: q.blink, look: q.look, tilt: q.tilt, headTilt: q.headTilt, light: q.light, seed: SEED.owner, wave: q.phone ? 0 : q.point ? 0.6 : undefined });
  if (q.phone) phone(p, anatomy(OWNER_FIT, SEED.owner));
};
const drawWitch = (p: Pen, q: Pose) => {
  bodyFront(p, WITCH_FIT, { mode: "stand", expr: q.expr, blink: q.blink, look: q.look, tilt: q.tilt, headTilt: q.headTilt, light: q.light, seed: SEED.witch, wave: q.phone ? 0 : undefined });
  const A = anatomy(WITCH_FIT, SEED.witch), u = A.u, y0 = A.crown + 0.2 * A.HH, HAT = "#33215c";
  p.ell(300, y0, 0.8 * A.W, 0.09 * A.HH, HAT, 4 * u);
  p.poly([[300 - 0.4 * A.W, y0 - 2 * u], [300 - 0.16 * A.W, y0 - 0.45 * A.HH], [300 + 0.02 * A.W, y0 - 0.72 * A.HH], [300 + 0.2 * A.W, y0 - 0.62 * A.HH],
    [300 + 0.12 * A.W, y0 - 0.5 * A.HH], [300 + 0.24 * A.W, y0 - 0.3 * A.HH], [300 + 0.4 * A.W, y0 - 2 * u]], HAT, 4 * u);
  p.poly([[300 - 0.36 * A.W, y0 - 6 * u], [300 + 0.36 * A.W, y0 - 6 * u], [300 + 0.31 * A.W, y0 - 0.15 * A.HH], [300 - 0.31 * A.W, y0 - 0.15 * A.HH]], "#f2c14e", 2.5 * u);
  p.dot(300 + 0.02 * A.W, A.hc + 0.16 * A.HH, 3 * u, INK); // verruga
  if (q.phone) phone(p, A);
};

/** resolucao do desenho pela distancia: [largura, altura, escala a partir de 600x1000] */
const tier = (d: number): [number, number, number] => (d < 2.6 ? [1500, 2500, 2.5] : d < 5.5 ? [1080, 1800, 1.8] : [720, 1200, 1.2]);
const SUN = new THREE.Vector3(0.55, 1.2, 0.7).normalize();
/** angulo (no canvas) de onde vem a luz, em passos de 45 graus */
const light2D = (cam: CamInfo) => Math.round(Math.atan2(-SUN.y, SUN.dot(cam.right)) / (Math.PI / 4)) * (Math.PI / 4);
/** piscada: 4 frames a cada ~2 s, defasada por personagem */
const blinkAt = (t: number, seed: number) => { const f = Math.round(t * 30) + seed * 23; const k = f % (58 + seed * 3); return k < 2 ? 0.5 : k < 4 ? 1 : 0; };
const q2 = (v: number, n: number) => Math.round(v * n) / n;

/** QUEM aparece ONDE em cada instante. id = plano (SHOTS), t = segundos desde o inicio do VIDEO. */
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const shot = SHOTS[id - 1], line = lineAt(t), tl = t - T0[line]; // tl = segundos desde o inicio da linha
  const light = light2D(cam);
  const add = (who: "boy" | "owner" | "witch", pos: V3, q: Omit<Pose, "light">, opt: { scale?: number; bg?: boolean } = {}) => {
    const scale = opt.scale ?? 1, pose: Pose = { ...q, light, blink: q.blink ?? blinkAt(t, SEED[who]) };
    const d = cam.pos.distanceTo(new THREE.Vector3(pos[0], pos[1] + 1.2 * scale, pos[2])) / scale;
    const draw = who === "boy" ? drawBoy : who === "owner" ? drawOwner : drawWitch;
    out.places.push({ key: poseKey(who, pose), x: pos[0], y: pos[1], z: pos[2], scale, draw: (p) => draw(p, pose), size: tier(d), bg: opt.bg });
    out.fx.push({ key: "blob|contact|#3a2f55", cw: 128, ch: 128, draw: (p) => fxContact(p, "#3a2f55"), x: pos[0], y: pos[1] + 0.022, z: pos[2], w: 0.75 * scale, h: 0.5 * scale, flat: true });
  };
  const shake = (hz: number, amp: number) => q2(Math.sin(t * hz) * amp, 2); // tremor (graus)

  switch (shot.beat) {
    case "witch":
      add("witch", WITCH, { expr: tl > 1.6 ? "laugh" : "grin", headTilt: q2(Math.sin(t * 2) * 3, 2) }, { scale: WITCH_SCALE });
      break;
    case "sign":
      add("owner", OWNER, { expr: line === 2 ? "nervous" : "stern", look: -0.4 }, { bg: line === 2 });
      break;
    case "boy":
      if (line === 3) { add("boy", BOY, { expr: "nervous", look: 0.6 }); add("owner", OWNER, { expr: "stern", look: -0.8 }); }
      else if (line === 4) { add("boy", BOY, { expr: tl > 1.8 ? "shock" : "nervous", look: 0.4 }); add("owner", OWNER, { expr: "smile", look: -0.8 }, { bg: true }); }
      else if (line === 5) { add("owner", OWNER, { expr: "grin", tilt: q2(Math.sin(t * 6) * 2, 2), look: -0.5 }); add("boy", BOY, { expr: "nervous" }, { bg: true }); }
      else add("boy", BOY, { expr: "pained", headTilt: shake(38, tl > 1.2 ? 3 : 1.5), blink: 0 });
      break;
    case "spell":
      if (line === 7) add("boy", BOY, { expr: "whistle", look: 0.8, headTilt: q2(Math.sin(t * 5) * 4, 2) });
      else if (line === 8) add("boy", BOY, tl < 0.9 ? { expr: "shock", blink: 0 } : { expr: "pained", blink: 0, headTilt: shake(30, 3), tears: q2((t * 1.5) % 1, 8) });
      else { add("owner", OWNER, { expr: "shock", blink: 0 }, { bg: true }); add("boy", BOY, { expr: "pained", tears: q2((t * 1.5) % 1, 8) }, { bg: true }); }
      break;
    case "owner":
      if (line === 10) add("owner", OWNER, { expr: "nervous", point: true, look: -0.8, headTilt: q2(Math.sin(t * 7) * 2, 2) });
      else add("owner", OWNER, { expr: tl < 0.8 ? "shock" : "smile", phone: tl >= 0.8, blink: tl < 0.8 ? 0 : undefined });
      add("boy", BOY, { expr: "pained", tears: q2((t * 1.5) % 1, 8) }, { bg: true });
      break;
    case "payoff":
      add("witch", WITCH, { expr: tl > 1.4 ? "laugh" : "grin", phone: true, headTilt: q2(Math.sin(t * 3) * 3, 2) }, { scale: WITCH_SCALE });
      break;
    case "end":
      add("boy", BOY, { expr: "stern", look: tl > 2.2 ? 0.8 : 0 });
      add("owner", OWNER, { expr: "relief", look: -0.6 }, { bg: true });
      break;
  }
  return out;
};
