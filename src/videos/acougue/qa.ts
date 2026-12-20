// qa.ts — diagnostico EM TEXTO de um frame: onde esta a camera, e quanto de cada personagem aparece de verdade.
// Serve para quem nao consegue olhar a imagem (modelos sem visao): em vez de adivinhar "bug de render",
// leia os numeros. E usado por scripts/qa.mjs (nao roda no render normal).
import * as THREE from "three";

type ActorLike = { mesh: THREE.Mesh; r: { tex?: THREE.Texture } | null };
type PlaceLike = { key: string; bg?: boolean };

const GW = 24, GH = 40; // grade de amostragem sobre o cartao 600x1000
const tiny = typeof document !== "undefined" ? document.createElement("canvas") : null;
if (tiny) { tiny.width = GW; tiny.height = GH; }

const r2 = (x: number) => Math.round(x * 100) / 100;

export type QaActor = {
  key: string; bg: boolean;
  /** altura do desenho no mundo, em metros */ heightM: number;
  /** distancia camera -> cabeca, em metros */ distM: number;
  /** fracao do desenho dentro do quadro e sem nada na frente (0..1) */ visible: number;
  /** idem, so para o terco de cima (cabeca/rosto) */ headVisible: number;
  /** altura do desenho na tela, em "alturas de quadro" (1 = ocupa o quadro inteiro) */ screenH: number;
  /** centro do desenho na tela: x,y de -1 a 1 (0,0 = meio; y positivo = em cima) */ screenX: number; screenY: number;
  /** o que esconde o personagem: nome do objeto -> fracao do desenho */ hiddenBy: Record<string, number>;
  /** retangulo do desenho na tela, 0..1 (x0,y0 = canto de cima a esquerda) */ box: [number, number, number, number];
  texture: boolean;
};
export type QaFrame = {
  id: number; f: number; beat: string;
  cam: { pos: number[]; fov: number; insideOf: string | null; lensBlockedBy: string | null; aheadM: number | null; aheadName: string | null };
  actors: QaActor[];
};

export function qaReport(cam: THREE.PerspectiveCamera, world: THREE.Object3D, used: ActorLike[], places: PlaceLike[], SU: number,
  meta: { id: number; f: number; beat: string }): QaFrame {
  world.updateMatrixWorld(true); cam.updateMatrixWorld(true);
  const solids: THREE.Object3D[] = [];
  world.traverse((o) => { if ((o as THREE.Mesh).isMesh && o.visible) solids.push(o); });
  const rc = new THREE.Raycaster(); rc.layers.enableAll();
  const fwd = cam.getWorldDirection(new THREE.Vector3());
  // camera dentro de um objeto?
  let insideOf: string | null = null;
  const box = new THREE.Box3();
  for (const o of solids) { box.setFromObject(o); if (box.containsPoint(cam.position)) { insideOf = o.name || "?"; break; } }
  // algo colado na lente? (centro e 4 cantos do quadro, ate 0.6 m)
  let lensBlockedBy: string | null = null;
  for (const [x, y] of [[0, 0], [-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) {
    rc.setFromCamera(new THREE.Vector2(x, y), cam); rc.near = 0; rc.far = 0.6;
    const h = rc.intersectObjects(solids, false)[0];
    if (h) { lensBlockedBy = h.object.name || "?"; break; }
  }
  rc.set(cam.position, fwd); rc.near = 0; rc.far = 100;
  const ahead = rc.intersectObjects(solids, false)[0];

  const actors: QaActor[] = used.map((a, idx) => {
    const key = places[idx]?.key ?? "?", bg = !!places[idx]?.bg;
    const img = a.r?.tex?.image as HTMLCanvasElement | undefined;
    const cells: [number, number][] = [];
    if (img && tiny) {
      const g = tiny.getContext("2d", { willReadFrequently: true })!;
      g.clearRect(0, 0, GW, GH); g.drawImage(img, 0, 0, GW, GH);
      const d = g.getImageData(0, 0, GW, GH).data;
      for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) if (d[(j * GW + i) * 4 + 3] > 100) cells.push([i, j]);
    }
    const out: QaActor = { key, bg, heightM: 0, distM: 0, visible: 0, headVisible: 0, screenH: 0, screenX: 0, screenY: 0, hiddenBy: {}, box: [0, 0, 0, 0], texture: cells.length > 0 };
    if (!cells.length) return out;
    a.mesh.updateMatrixWorld(true);
    const j0 = Math.min(...cells.map((c) => c[1])), j1 = Math.max(...cells.map((c) => c[1]));
    const headRow = j0 + (j1 - j0) * 0.33;
    const sy = a.mesh.getWorldScale(new THREE.Vector3()).y;
    out.heightM = r2(((j1 - j0 + 1) / GH) * 1000 * SU * sy);
    let vis = 0, head = 0, headVis = 0, minX = 9, maxX = -9, minY = 9, maxY = -9;
    const p = new THREE.Vector3(), n = new THREE.Vector3(), dir = new THREE.Vector3();
    const hide = (name: string) => { out.hiddenBy[name] = (out.hiddenBy[name] ?? 0) + 1; };
    for (const [i, j] of cells) {
      p.set((((i + 0.5) / GW) * 600 - 300) * SU, (975 - ((j + 0.5) / GH) * 1000) * SU, 0);
      a.mesh.localToWorld(p);
      const isHead = j <= headRow; if (isHead) head++;
      dir.copy(p).sub(cam.position); const dist = dir.length(); dir.normalize();
      if (j === j0 && !out.distM) out.distM = r2(dist);
      const depth = dir.dot(fwd) * dist;
      n.copy(p).project(cam);
      if (depth > 0) { minX = Math.min(minX, n.x); maxX = Math.max(maxX, n.x); minY = Math.min(minY, n.y); maxY = Math.max(maxY, n.y); }
      if (depth <= cam.near) { hide(depth <= 0 ? "ATRAS_DA_CAMERA" : "PERTO_DEMAIS_DA_LENTE"); continue; }
      if (Math.abs(n.x) > 1 || Math.abs(n.y) > 1) { hide("FORA_DO_QUADRO"); continue; }
      rc.set(cam.position, dir); rc.near = 0; rc.far = dist - 0.03;
      const h = rc.intersectObjects(solids, false)[0];
      if (h) { hide(h.object.name || "?"); continue; }
      vis++; if (isHead) headVis++;
    }
    out.visible = r2(vis / cells.length); out.headVisible = r2(head ? headVis / head : 0);
    for (const k of Object.keys(out.hiddenBy)) out.hiddenBy[k] = r2(out.hiddenBy[k] / cells.length);
    if (maxX >= minX) {
      out.screenH = r2((maxY - minY) / 2); out.screenX = r2((minX + maxX) / 2); out.screenY = r2((minY + maxY) / 2);
      const c = (v: number) => Math.max(0, Math.min(1, v));
      out.box = [r2(c((minX + 1) / 2)), r2(c((1 - maxY) / 2)), r2(c((maxX + 1) / 2)), r2(c((1 - minY) / 2))];
    }
    return out;
  });
  return {
    ...meta,
    cam: { pos: cam.position.toArray().map(r2), fov: r2(cam.fov), insideOf, lensBlockedBy, aheadM: ahead ? r2(ahead.distance) : null, aheadName: ahead ? ahead.object.name || "?" : null },
    actors,
  };
}
