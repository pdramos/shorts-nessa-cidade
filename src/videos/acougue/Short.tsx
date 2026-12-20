// Short.tsx — composição: um mundo three.js (world.ts) posado por FRAME no useLayoutEffect,
// com a cadeia de post da SKILL: InkPass (tinta) -> lens blur (DOF) -> bloom -> NEUTRAL tone map -> grade.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Composition, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { World } from "./world";
import { Pool } from "./cast";
import { InkPass, noInkFallback } from "./ink";
import { LensBlur } from "./lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { TOTAL, FLASH_AT, SHOTS, LINES, T0, FPS, layersAt, lightKey, lineAt } from "./story";

/** modo QA (scripts/qa.mjs): { qa: true } imprime o diagnostico do frame; { hideCast: true } esconde o elenco */
const QA = getInputProps() as { qa?: boolean; hideCast?: boolean };
if (QA.qa) console.log("QAINFO|" + JSON.stringify({ total: TOTAL, shots: SHOTS.map((s) => ({ id: s.id, a: s.a, b: s.b, beat: s.beat })), lines: T0.map((t) => Math.floor(t * FPS)) }));

const W = 1080;
const H = 1920;

const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.45, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

const Inner: React.FC<{ id: number }> = ({ id }) => {
  const state = useThree();
  const scene = state.scene;
  const frame = useCurrentFrame();
  const world = useMemo(() => new World(new Pool()), []);
  const camRef = useRef<THREE.PerspectiveCamera | null>(null);
  if (!camRef.current) camRef.current = state.camera as THREE.PerspectiveCamera;
  const cam = camRef.current;
  const fx = useMemo(() => ({
    ink: new InkPass(scene, cam),
    lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
  }), [scene, cam]);
  useLayoutEffect(() => {
    world.hideCast = !!QA.hideCast;
    const res = world.update(id, frame, cam, scene);
    if (QA.qa && world.lastQa) console.log("QA|" + JSON.stringify(world.lastQa()));
    noInkFallback(world.root);
    const fwd = cam.getWorldDirection(new THREE.Vector3());
    fx.lens.focus = Math.max(0.3, res.focus.clone().sub(cam.position).dot(fwd));
    fx.lens.cInf = res.cInf;
    gradeFor(fx.grade, lightKey(SHOTS[id - 1].light));
  }, [frame, id, cam, scene, world, fx]);
  return (
    <>
      <primitive object={world.root} dispose={null} />
      <EffectComposer multisampling={4}>
        <primitive object={fx.ink} dispose={null} />
        <primitive object={fx.lens.pre} dispose={null} />
        <primitive object={fx.lens.main} dispose={null} />
        <primitive object={fx.bloom} dispose={null} />
        <primitive object={fx.tone} dispose={null} />
        <primitive object={fx.grade} dispose={null} />
      </EffectComposer>
    </>
  );
};

const ShotView: React.FC<{ id: number; alpha: number }> = ({ id, alpha }) => (
  <AbsoluteFill style={{ opacity: alpha }}>
    <ThreeCanvas width={W} height={H} shadows
      gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
      camera={{ fov: 40, near: 0.2, far: 1200 }}>
      <Inner id={id} />
    </ThreeCanvas>
  </AbsoluteFill>
);

/** legenda estilo TikTok: 2-3 palavras por vez, repartidas pelo tempo da linha (proporcional ao tamanho das palavras) */
const CHUNKS = LINES.map((l, i) => {
  const words = l.text.split(" "), groups: string[][] = [];
  for (const w of words) {
    const g = groups[groups.length - 1];
    if (g && g.length < 3 && g.join(" ").length + w.length < 16 && !/[.:,?!]$/.test(g[g.length - 1])) g.push(w); else groups.push([w]);
  }
  const total = groups.reduce((n, g) => n + g.join(" ").length + 2, 0);
  let acc = 0;
  return groups.map((g) => { const a = T0[i] + (acc / total) * l.d; acc += g.join(" ").length + 2; return { a, text: g.join(" ").replace(/[.,:]$/, "") }; });
});
const Caption: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS, li = lineAt(t);
  if (t > T0[li] + LINES[li].d + 0.12) return null;
  const list = CHUNKS[li];
  let k = 0; while (k + 1 < list.length && t >= list[k + 1].a) k++;
  const pop = Math.min(1, (t - list[k].a) * FPS / 3), scale = 0.86 + 0.14 * (1 - (1 - pop) ** 3);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 430 }}>
      <div style={{ fontFamily: "'Arial Black', Impact, Arial, sans-serif", fontWeight: 900, fontSize: 84, lineHeight: 1.05, color: "#ffffff", textAlign: "center",
        textTransform: "uppercase", maxWidth: 940, transform: `scale(${scale})`, WebkitTextStroke: "14px #1b1220", paintOrder: "stroke fill", letterSpacing: 1 }}>
        {list[k].text}
      </div>
    </AbsoluteFill>
  );
};

const Clip: React.FC = () => {
  const f = useCurrentFrame();
  const flash = f >= FLASH_AT && f < FLASH_AT + 4 ? [1, 0.75, 0.45, 0.2][f - FLASH_AT] : 0;
  return (
    <AbsoluteFill style={{ background: "#cfe3f2" }}>
      {layersAt(f).map((l, i) => <ShotView key={l.id + (i ? "-over" : "-base")} id={l.id} alpha={l.alpha} />)}
      {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
      {!QA.qa && <Caption />}
      <Audio src={staticFile("acougue/narracao.m4a")} />
    </AbsoluteFill>
  );
};

export const AcougueComposition: React.FC = () => (
  <Composition id="Acougue" component={Clip} durationInFrames={TOTAL} fps={30} width={W} height={H} />
);
