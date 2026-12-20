// catalogo.mjs — mostra todas as pecas prontas.
//   node scripts/catalogo.mjs          -> reescreve PECAS.md (a lista em texto, para a IA) e out/catalogo/*.jpg (para olhos)
//   node scripts/catalogo.mjs --texto  -> so o PECAS.md (rapido, nao abre o navegador)
import { execFileSync } from "node:child_process";
import fs from "node:fs"; import path from "node:path";
import { root, quadros } from "./_comum.mjs";

const meta = await import(new URL("../src/receita/meta.ts", import.meta.url));
const obj = Object.entries(meta.OBJETOS), cen = Object.entries(meta.CENARIOS);
const md = `# Peças prontas (gerado por \`node scripts/catalogo.mjs\`; não edite à mão)

Use estes nomes exatamente como estão, em minúsculas. Nome que não está aqui não existe: o verificador reprova.

## Cenários (campo \`"cenario"\` da cena) — ${cen.length}

| nome | o que é |
|---|---|
${cen.map(([n, m]) => `| \`${n}\` | ${m.desc} |`).join("\n")}

Climas (campo \`"clima"\`): ${meta.CLIMAS.map((c) => `\`${c}\``).join(", ")}. Em lugar fechado o clima só muda a janela.

## Objetos (campo \`"peca"\` de um item) — ${obj.length}

| nome | o que é | campos extras | cabe na mão (\`"segura"\`) |
|---|---|---|---|
${obj.map(([n, m]) => `| \`${n}\` | ${m.desc} | ${m.params ?? ""} | ${m.mao ? "sim" : ""} |`).join("\n")}

## Pessoas (\`"peca": "pessoa"\`, campo \`"quem"\`) — elenco pronto

${Object.entries(meta.ELENCO).map(([n, d]) => `- \`${n}\`: ${[d.cabelo, "camisa " + d.camisa, "pele " + d.pele, d.bigode && "bigode", d.oculos && "óculos", d.saia && "saia", d.faixa && "faixa", d.narizPalhaco && "nariz de palhaço"].filter(Boolean).join(", ")}`).join("\n")}

Pessoa nova: declare em \`"elenco"\` no topo do \`cenas.json\`, por exemplo
\`"elenco": { "tio": { "cabelo": "careca", "camisa": "verde", "pele": "clara", "bigode": true } }\`.

| campo | valores |
|---|---|
| \`cabelo\` | ${meta.CABELOS.join(", ")} |
| \`camisa\` e \`cor\` | ${Object.keys(meta.CORES).join(", ")} |
| \`pele\` | ${Object.keys(meta.PELES).join(", ")} |
| \`olhos\` | ${meta.OLHOS.join(", ")} |
| \`boca\` | ${meta.BOCAS.join(", ")} |
| \`braco\` | ${meta.BRACOS.join(", ")} |
| \`tamanho\` (pessoa) | ${meta.TAMANHOS_PESSOA.join(", ")} |
| \`tamanho\` (objeto) | ${meta.TAMANHOS.join(", ")} |
| \`lugar\` | ${meta.LUGARES.join(", ")} |
| \`efeito\` (item) | ${meta.EFEITOS.join(", ")} |
| \`efeito\` (cena) | ${meta.EFEITOS_CENA.join(", ")} |
| \`camera\` | ${meta.CAMERAS.join(", ")} |
`;
fs.writeFileSync(path.join(root, "PECAS.md"), md, "utf8");
console.log(`PECAS.md: ${cen.length} cenarios, ${obj.length} objetos, ${Object.keys(meta.ELENCO).length} pessoas`);
if (process.argv.includes("--texto")) process.exit(0);

const out = path.join(root, "out", "catalogo"); fs.rmSync(out, { recursive: true, force: true });
const pag = Math.ceil(obj.length / 12);
await quadros("Catalogo", Array.from({ length: pag }, (_, i) => i), out, { scale: 0.75, nomes: Array.from({ length: pag }, (_, i) => `objetos${i + 1}`) });
for (const [k, nome] of [[0, "dia"], [1, "noite"]]) {
  const p = path.join(out, "_" + nome);
  await quadros("Catalogo", cen.map((_, i) => pag + k * cen.length + i), p, { scale: 0.3 });
  for (const meio of [0, 1]) execFileSync("ffmpeg", ["-y", "-v", "error", "-start_number", String(meio * 8), "-framerate", "1", "-i", path.join(p, "%03d.jpg"), "-vf", "tile=4x2", "-frames:v", "1", path.join(out, `cenarios_${nome}${meio + 1}.jpg`)]);
  fs.rmSync(p, { recursive: true, force: true });
}
console.log(`-> out/catalogo/: ${fs.readdirSync(out).join(", ")}`);
process.exit(0);
