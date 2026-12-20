// Catalogo.tsx — composicao "Catalogo": mostra todas as pecas para conferencia por imagem (node scripts/catalogo.mjs).
// Quadros 0..P-1: objetos, 12 por pagina, cada um com a sua caixa declarada (tracejado vermelho) e o nome.
// Depois: um quadro por cenario de dia e um por cenario a noite, com uma pessoa e a faixa da legenda marcada.
import React from "react";
import { AbsoluteFill, Composition, useCurrentFrame } from "remotion";
import { Pessoa, Texto } from "../videos/chuva/arte";
import * as META from "./meta";
import { PECAS } from "./pecas";
import { CENARIOS } from "./cenarios";

const OBJ = Object.keys(META.OBJETOS), CEN = Object.keys(META.CENARIOS), POR = 12;
export const PAGINAS = Math.ceil(OBJ.length / POR);
const DEMO: Record<string, { texto?: string; titulo?: string; de?: number; ate?: number }> = { placa: { titulo: "DIAS SEM CHUVA", texto: "365" }, calendario: { texto: "3" }, papel: { texto: "10" } };

const Pagina: React.FC = () => {
  const f = useCurrentFrame();
  if (f < PAGINAS) return (
    <AbsoluteFill style={{ background: "#8fd3f4" }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      {OBJ.slice(f * POR, f * POR + POR).map((nome, i) => {
        const m = META.OBJETOS[nome], cx = 180 + (i % 3) * 360, cy = 215 + Math.floor(i / 3) * 480, s = Math.min(320 / m.w, 340 / m.h), P = PECAS[nome];
        return (
          <g key={nome}><rect x={cx - 172} y={cy - 205} width={344} height={460} rx={18} fill="#fde9c9" />
            <g transform={`translate(${cx} ${cy - 10}) scale(${s})`}>{P ? <P f={20} n={60} {...(DEMO[nome] ?? {})} /> : null}<rect x={-m.w / 2} y={-m.h / 2} width={m.w} height={m.h} fill="none" stroke="#e8352f" strokeWidth={3 / s} strokeDasharray={`${10 / s} ${8 / s}`} /></g>
            <Texto x={cx} y={cy + 232} size={40}>{nome}</Texto></g>
        );
      })}
    </svg></AbsoluteFill>
  );
  const k = f - PAGINAS, nome = CEN[k % CEN.length], noite = k >= CEN.length, cen = CENARIOS[nome]({ clima: noite ? "noite" : "dia", f: 20 });
  return (
    <AbsoluteFill style={{ background: "#27304f" }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      {cen.fundo}
      <Pessoa x={300} y={1325 + 290} s={1} cabelo="bone" camisa="#f5b72e" pele="#d99a6c" /><Pessoa x={800} y={1325 + 290 * 1.35} s={1.35} cabelo="coque" camisa="#f2957c" pele="#f6c9a4" saia />
      {cen.frente}
      <rect x={0} y={META.FAIXA[0]} width={1080} height={META.FAIXA[1] - META.FAIXA[0]} fill="none" stroke="#e8352f" strokeWidth={5} strokeDasharray="18 12" />
      <Texto x={540} y={130} size={90} cor="#fff" contorno>{nome}</Texto>
    </svg></AbsoluteFill>
  );
};

export const CatalogoComposition: React.FC = () => <Composition id="Catalogo" component={Pagina} durationInFrames={PAGINAS + CEN.length * 2} fps={30} width={1080} height={1920} />;
