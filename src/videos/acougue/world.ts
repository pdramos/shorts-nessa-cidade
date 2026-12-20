// world.ts — a cena do short: acougue por dentro (piso, parede, balcao, linguicas, letreiro).
// Todo mesh do cenario tem `name`: o verificador (scripts/qa.mjs) usa o nome para dizer o que esconde quem.
import * as THREE from "three";
import { V } from "./build_model";
import { ctex } from "./paint";
import { LIGHTS, LOOK } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage, SU } from "./cast";
import { qaReport } from "./qa";
import { FPS, SHOTS, T0, MEAT, camAt, dofAt, lightKey } from "./story";

type Mats = Record<string, THREE.Material>;

const textTex = (text: string, w = 1024, h = 256, bg = "#f6efe0", fg = "#241726") =>
  ctex(`t:${text}:${w}:${h}`, w, h, (g: CanvasRenderingContext2D, r: () => number) => {
    void r;
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = "#c0353a"; g.fillRect(0, 0, w, 26); g.fillRect(0, h - 26, w, 26);
    g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
    const rows = text.split("|"), longest = Math.max(...rows.map((x) => x.length));
    const size = Math.min(((h - 70) / rows.length) * 0.8, ((w * 0.9) / Math.max(6, longest)) * 1.5);
    g.font = `bold ${size}px Georgia, serif`;
    rows.forEach((row, i) => g.fillText(row, w / 2, h / 2 + (i - (rows.length - 1) / 2) * size * 1.08 + 4));
  });

const meatTex = () => ctex("meat2", 512, 512, (g: CanvasRenderingContext2D, r: () => number) => {
  g.fillStyle = "#c44b58"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(255,225,225,${0.06 + r() * 0.15})`; g.beginPath(); g.arc(r() * 512, r() * 512, 8 + r() * 22, 0, 7); g.fill(); }
  for (let i = 0; i < 40; i++) { g.strokeStyle = "rgba(255,245,230,0.35)"; g.lineWidth = 3 + r() * 4; g.beginPath(); g.moveTo(0, r() * 512); g.bezierCurveTo(150, r() * 512, 350, r() * 512, 512, r() * 512); g.stroke(); }
});
const tileTex = () => ctex("tile2", 512, 512, (g: CanvasRenderingContext2D, r: () => number) => {
  g.fillStyle = "#e7e1d4"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    g.fillStyle = (x + y) % 2 ? "#d9d2c3" : "#eee8dc"; g.fillRect(x * 64 + 2, y * 64 + 2, 60, 60);
    g.fillStyle = `rgba(160,150,130,${r() * 0.12})`; g.fillRect(x * 64 + 2, y * 64 + 2, 60, 60);
  }
});

export class World {
  root = new THREE.Group();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private pool: Pool;
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#cbd8e8", 25, 400);
  private interior = new THREE.Group();
  private interiorSign = new THREE.Group();
  private meats: THREE.Mesh[] = [];
  private meatMat!: THREE.Material; private leadMat!: THREE.Material;
  /** diagnostico em texto do ultimo frame posado (ver qa.ts) */
  lastQa: (() => unknown) | null = null;
  /** QA: esconde o elenco (para comparar o frame com e sem personagens) */
  hideCast = false;

  constructor(pool: Pool) {
    this.pool = pool;
    const R = this.root;
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    R.add(this.sky);
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.0);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048);
    R.add(this.hemi, this.sun, this.sun.target);
    R.add(this.interior);

    const M: Mats = {};
    M.floor = twoTone(new THREE.MeshLambertMaterial({ map: tileTex() }));
    M.counter = twoTone(new THREE.MeshLambertMaterial({ color: "#8a6242" }));
    M.top = twoTone(new THREE.MeshLambertMaterial({ color: "#d8d2c6" }));
    M.meat = twoTone(new THREE.MeshLambertMaterial({ map: meatTex() }));
    M.board = twoTone(new THREE.MeshLambertMaterial({ color: "#e9dfc9" }));
    this.meatMat = M.meat; this.leadMat = twoTone(new THREE.MeshLambertMaterial({ color: "#7b808c" }));

    const mk = (name: string, geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, parent: THREE.Object3D) => {
      const m = new THREE.Mesh(geo, mat); m.name = name; m.position.set(x, y, z); m.receiveShadow = true; m.castShadow = true; parent.add(m); return m;
    };
    // INTERIOR: piso, parede de fundo, balcao (tampo em y=0.99: adulto atras dele aparece do peito para cima) e linguicas
    mk("piso", new THREE.BoxGeometry(24, 0.2, 30), M.floor, 0, -0.1, -4, this.interior);
    mk("parede", new THREE.BoxGeometry(24, 9, 0.3), M.floor, 0, 4.5, -3.9, this.interior);
    mk("balcao", new THREE.BoxGeometry(5.4, 0.9, 0.8), M.counter, 0, 0.45, 0.0, this.interior);
    mk("tampo", new THREE.BoxGeometry(5.6, 0.09, 0.9), M.top, 0, 0.945, 0.0, this.interior);
    mk("tabua", new THREE.BoxGeometry(1.4, 0.05, 0.55), M.board, MEAT[0], 1.015, MEAT[2], this.interior);
    for (let i = 0; i < 4; i++) {
      const m = mk("linguica", new THREE.CapsuleGeometry(0.05, 0.36, 6, 10), M.meat, MEAT[0] + (i - 1.5) * 0.13, MEAT[1], MEAT[2] - 0.05 + (i % 2) * 0.12, this.interior);
      m.rotation.z = Math.PI / 2; this.meats.push(m);
    }
    // letreiro interno "PROIBIDO CHORAR" na parede de fundo
    const signIn = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.5), twoTone(new THREE.MeshLambertMaterial({ map: textTex("PROIBIDO|CHORAR", 1024, 590) })));
    signIn.position.set(0.2, 3.15, -3.74); signIn.name = "letreiro";
    this.interiorSign.add(signIn);
    this.interior.add(this.interiorSign);
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, shot = SHOTS[id - 1];
    const L = LIGHTS[lightKey(shot.light)];
    const K = LOOK[lightKey(shot.light)];
    // camera
    const c = camAt(id, f);
    cam.position.set(c.pos[0], c.pos[1], c.pos[2]); cam.up.set(0, 1, 0); cam.lookAt(c.look[0], c.look[1], c.look[2]); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1200; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    cam.layers.enable(NOINK);
    const focus = V(c.look[0], c.look[1], c.look[2]), dist = cam.position.distanceTo(focus);
    // luz
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 6, 10, 80);
    const sdir = shot.light === "interior" ? [0.55, 1.2, 0.7] : [0.4, 1.0, 0.6];
    this.sun.position.copy(focus).add(V(sdir[0], sdir[1], sdir[2]).multiplyScalar(120));
    this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 1; sc.far = 400; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(L.lit[0], L.lit[1], L.lit[2]);
    TONE.uShadeCol.value.set(L.shade[0], L.shade[1], L.shade[2]);
    TONE.uShadeLift.value.set(L.lift[0], L.lift[1], L.lift[2]);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term;
    TONE.uBounce.value.set(K.bounce[0], K.bounce[1], K.bounce[2]); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(L.charTint[0], L.charTint[1], L.charTint[2]);
    CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad;
    CHAR.uSideTint.value.set(L.sideTint[0], L.sideTint[1], L.sideTint[2]);
    // ceu + fog
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h: string, i: number) => untone(h, su["c" + i].value as THREE.Color));
    const e = K.sky.e.map((deg: number) => THREE.MathUtils.degToRad(deg));
    (su.e.value as THREE.Vector4).set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    this.interior.visible = true;
    this.interiorSign.visible = true;
    // idle: as linguicas balancam
    // linguicas balancam; na linha 9 ("virou chumbo") ficam cinza, pesadas e paradas
    const lead = t >= T0[9] + 1.3, drop = lead ? Math.min(1, (t - T0[9] - 1.3) * 6) : 0;
    this.meats.forEach((m, i) => { m.material = lead ? this.leadMat : this.meatMat; m.rotation.x = lead ? 0 : Math.sin(t * 1.3 + i) * 0.12; m.position.y = MEAT[1] + (lead ? -0.012 * drop : Math.sin(t * 2 + i) * 0.006); });
    // elenco
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, t, { pos: cam.position, right });
    const used: Actor[] = [];
    let ai = 0;
    for (const p of st.places) {
      const s2 = p.scale ?? 1;
      const a = this.actor(ai++);
      const size = p.size ?? [600, 1000, 1];
      a.r = this.pool.req(p.key, size[0], size[1], size[2], p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -s2 : s2, s2, s2);
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    // efeitos (cartoes 2D)
    let fi = 0;
    for (const e2 of st.fx) {
      const fx = this.fx(fi++);
      fx.r = this.pool.req(e2.key, e2.cw, e2.ch, 1, e2.draw);
      fx.mesh.visible = true;
      fx.use(!!e2.soft);
      fx.mesh.position.set(e2.x, e2.y, e2.z);
      fx.mesh.scale.set(e2.w, e2.h, 1);
      if (e2.flat) fx.mesh.rotation.set(-Math.PI / 2, 0, e2.rot ?? 0);
      else fx.mesh.rotation.set(0, Math.atan2(cam.position.x - e2.x, cam.position.z - e2.z) + (e2.rot ?? 0), 0);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    // o flush desenha os canvas novos; so depois os cartoes recebem a textura
    this.pool.flush();
    used.forEach((a) => a.bind());
    for (const fx of this.fxs) fx.bind();
    if (this.hideCast) { for (const x of this.actors) x.mesh.visible = false; for (const x of this.fxs) x.mesh.visible = false; }
    this.lastQa = () => qaReport(cam, this.interior, used, st.places, SU, { id, f, beat: shot.beat });
    return { focus, cInf: dofAt(f).cInf };
  }

  private actor(i: number) {
    while (this.actors.length <= i) this.actors.push(new Actor(this.root));
    return this.actors[i];
  }
}
