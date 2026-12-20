// build_model.ts — utilitário mínimo de geometria (substitui o build.ts do template, que depende do kit Kenney GLB
// que não vem no repositório de skills). Mantém a API V() usada pelo world.ts.
import * as THREE from "three";

export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export type Kit = Record<string, THREE.Object3D>;
export type Ray = { o: THREE.Vector3; d: THREE.Vector3; len: number; core?: boolean };
