import { AcougueComposition } from "./videos/acougue/Short";
import { ChuvaComposition } from "./videos/chuva/Video";
import { CatalogoComposition } from "./receita/Catalogo";
import { criaVideo } from "./receita/Motor";

// Videos de receita: toda pasta de src/videos/ que tem cenas.json E narracao.json vira uma composicao com o
// nome da pasta. Nao precisa registrar nada aqui.
type Ctx = { keys: () => string[]; (k: string): unknown };
const req = require as unknown as { context: (dir: string, sub: boolean, re: RegExp) => Ctx };
const cenas = req.context("./videos", true, /^\.\/[^/]+\/cenas\.json$/);
const narracoes = req.context("./videos", true, /^\.\/[^/]+\/narracao\.json$/);
const RECEITAS = cenas.keys().map((k) => k.split("/")[1]).filter((p) => narracoes.keys().includes(`./${p}/narracao.json`));

export const RemotionRoot: React.FC = () => (
  <>
    <AcougueComposition />
    <ChuvaComposition />
    <CatalogoComposition />
    {RECEITAS.map((p) => criaVideo(p, cenas(`./${p}/cenas.json`), narracoes(`./${p}/narracao.json`)))}
  </>
);
