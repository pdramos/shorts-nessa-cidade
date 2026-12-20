# ver.py — os "olhos": manda quadros do video a um modelo de VISAO com um checklist fixo e devolve TEXTO
# (PASSOU/FALHOU por cena + COMO CORRIGIR). Para quem escreve o video sem enxergar.
#
#   python scripts/ver.py <video>                 video de receita: um quadro por cena (roda conferir.mjs e tira os quadros)
#   python scripts/ver.py <video> --cena f3 f5-gato     so essas cenas (ids que o conferir.mjs imprime)
#   python scripts/ver.py --folha Chuva           video feito a mao: usa os quadros de out/folha_Chuva/ (node scripts/folha.mjs Chuva chuva)
#   python scripts/ver.py --quadros a.jpg b.jpg [--contexto "coisa que tem de aparecer; outra coisa"]
#   python scripts/ver.py --teste                 so confere se a chave funciona e se o modelo enxerga imagem
#
# Chave e modelo (nunca escreva a chave no chat nem em arquivo do git):
#   1) variavel de ambiente VISAO_API_KEY ou RIVER_API_KEY   2) arquivo .env na raiz do projeto
#   3) a chave que o opencode ja usa (~/.config/opencode/service.json)
#   VISAO_URL (padrao https://api.river.ai/v1) e VISAO_MODELO (padrao deepseek-ai/DeepSeek-V4.1-Flash) trocam o servico.
#
# O modelo de visao erra as vezes. Por isso: (a) cada item do checklist e uma pergunta separada de sim/nao;
# (b) os textos sao comparados letra por letra aqui; (c) vale a regra das 3 tentativas (ver AGENTS.md).
import base64, json, os, re, subprocess, sys, time, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIMITE = 3
for s in (sys.stdout, sys.stderr):
    try: s.reconfigure(encoding="utf-8")
    except Exception: pass

def env_arquivo():
    out, p = {}, os.path.join(ROOT, ".env")
    if os.path.exists(p):
        for linha in open(p, encoding="utf-8-sig"):
            m = re.match(r"\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$", linha)
            if m and not linha.lstrip().startswith("#"): out[m.group(1)] = m.group(2).strip("\"'")
    return out

def config():
    arq = env_arquivo()
    pega = lambda k: os.environ.get(k) or arq.get(k)
    chave = pega("VISAO_API_KEY") or pega("RIVER_API_KEY")
    if not chave:
        try: chave = json.load(open(os.path.expanduser("~/.config/opencode/service.json"), encoding="utf-8"))["env"]["RIVER_API_KEY"]
        except Exception: chave = None
    if not chave:
        sys.exit("FALHOU: nao achei a chave do modelo de visao.\nCOMO CORRIGIR: peca ao humano para criar o arquivo .env na raiz do projeto com a linha VISAO_API_KEY=<chave> (modelo em .env.example). Nao peca a chave no chat.")
    return chave, (pega("VISAO_URL") or "https://api.river.ai/v1").rstrip("/"), pega("VISAO_MODELO") or "deepseek-ai/DeepSeek-V4.1-Flash"

CHAVE = URL = MODELO = None

def perguntar(texto, imagem, max_tokens=500):
    """Uma pergunta com uma imagem. Devolve o texto da resposta, ou levanta RuntimeError."""
    b64 = base64.b64encode(open(imagem, "rb").read()).decode()
    corpo = {"model": MODELO, "max_tokens": max_tokens, "temperature": 0, "messages": [{"role": "user", "content": [
        {"type": "text", "text": texto}, {"type": "image_url", "image_url": {"url": "data:image/jpeg;base64," + b64}}]}]}
    erro = ""
    for tentativa in range(4):
        req = urllib.request.Request(URL + "/chat/completions", json.dumps(corpo).encode(), {"Authorization": "Bearer " + CHAVE, "Content-Type": "application/json", "User-Agent": "shorts-ver/1.0"})
        try:
            r = json.loads(urllib.request.urlopen(req, timeout=120).read().decode("utf-8", "replace"))
            return r["choices"][0]["message"]["content"] or ""
        except urllib.error.HTTPError as e:
            erro = f"HTTP {e.code}: {e.read()[:300].decode('utf-8', 'replace')}"
            if e.code in (401, 403): break
            if e.code == 404: break
        except Exception as e:
            erro = str(e)
        time.sleep(3 + 4 * tentativa)
    raise RuntimeError(erro)

def so_json(txt):
    m = re.search(r"\{.*\}", txt, re.S)
    if not m: raise ValueError("resposta sem JSON: " + txt[:120])
    return json.loads(m.group(0))

# O modelo erra quando recebe o checklist inteiro numa pergunta so (responde "tudo certo" por preguica; medido em
# 20/12/2026: deixou passar uma placa cortada em cima de um rosto). Por isso cada item e UMA pergunta de sim/nao,
# e os textos da cena sao lidos pelo modelo e comparados aqui, letra por letra, com o que a receita mandou escrever.
LER = """Olhe a imagem: é um quadro de um vídeo vertical de desenho animado 2D com legenda embaixo.
Responda SOMENTE com um JSON neste formato:
{"vejo": "uma frase curta dizendo o que aparece", "textos": ["cada texto escrito na imagem, copiado exatamente como está, um por item"]}"""

PERGUNTA = """Olhe a imagem: é um quadro de um vídeo vertical de desenho animado 2D. A legenda é o texto grande branco e amarelo, com contorno escuro, na parte de baixo.
Pergunta: {pergunta}
Responda SOMENTE com um JSON: {{"resposta": true ou false, "motivo": "uma frase dizendo o que você vê"}}"""

# (chave, pergunta, mensagem, como corrigir numa receita). true = defeito.
ITENS = [
    ("cortado", "Algum personagem ou objeto importante está cortado pela borda da imagem, aparecendo só um pedaço dele (por exemplo: um rosto pela metade na lateral, uma placa que continua para fora da imagem)? NÃO conta: corpo ou pernas saindo por baixo quando a imagem é um close do rosto; pessoas de fundo; prédios, casas, móveis e outras partes do cenário.",
     "CORTADO pela borda", "No item cortado, apague \"x\", \"y\" e \"escala\"; use \"lugar\": \"centro\" e um \"tamanho\" menor (\"medio\" ou \"pequeno\")."),
    ("tapado", "Algum objeto, placa ou balão está na frente do ROSTO de um personagem, escondendo um olho ou a boca dele? NÃO conta: a legenda; um objeto que o personagem segura ao lado da cabeça sem esconder os olhos.",
     "ROSTO TAPADO por um objeto", "Ponha o objeto e a pessoa em \"lugar\" diferentes (um \"esquerda\", outro \"direita\"; ou o objeto no \"alto\"), ou tire o objeto da cena."),
    ("legenda_cortada", "A legenda está cortada pela borda esquerda ou direita da imagem (faltam letras)?",
     "a LEGENDA esta cortada", "Alguma palavra do roteiro e comprida demais para a tela. Troque a palavra por uma mais curta no roteiro.json e gere a fala de novo (python scripts/voz.py <video> --fala N)."),
    ("quebrado", "A imagem está quebrada: toda de uma cor só, toda preta, ou sem nenhum personagem, objeto ou texto?",
     "imagem QUEBRADA ou vazia", "Rode npx tsc --noEmit e node scripts/conferir.mjs <video>. Se os dois passam, troque esta cena pela cena simples."),
]

# A legenda tapando algo e perguntado sobre um RECORTE so da faixa da legenda (y 1380-1560 de 1920): com o quadro
# inteiro o modelo acusava "legenda em cima da boca" em 4 de 24 cenas boas (medido em 20/12/2026).
FAIXA_PERGUNTA = """Esta imagem é uma FAIXA horizontal recortada de um quadro de desenho animado 2D. Nela fica a legenda: letras grandes brancas e amarelas com contorno escuro.
Pergunta: fora as letras da legenda, aparece nesta faixa algum OLHO de personagem (círculo branco com íris azul), ou alguma placa, folha ou balão com texto ou número escrito? NÃO conta: queixo, roupa, braços, mãos, pernas, chão, móveis, prédios.
Responda SOMENTE com um JSON: {"resposta": true ou false, "motivo": "uma frase dizendo o que você vê atrás da legenda"}"""
FAIXA_MSG = ("a LEGENDA esta em cima de um rosto, placa ou numero", "Suba o que esta tapado: use \"lugar\" com \"alto\" ou \"centro\" (nao \"baixo...\") e apague \"y\". Pessoa: use \"tamanho\": \"medio\", \"grande\" ou \"rosto\".")

def faixa(imagem):
    """Recorta a faixa da legenda para um arquivo ao lado e pergunta so sobre ela. Devolve (resposta, motivo)."""
    rec = imagem[:-4] + ".faixa.jpg"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", imagem, "-vf", "crop=iw:ih*0.104:0:ih*0.7135", rec], check=False)
    if not os.path.exists(rec): return None, ""
    try:
        for _ in range(2):
            try:
                r = so_json(perguntar(FAIXA_PERGUNTA, rec, 200)); return bool(r.get("resposta")), str(r.get("motivo", ""))
            except (ValueError, json.JSONDecodeError): continue
            except RuntimeError: return None, ""
        return None, ""
    finally:
        try: os.remove(rec)
        except OSError: pass

def chato(t):
    import unicodedata
    t = unicodedata.normalize("NFD", str(t).lower())
    return re.sub(r"[^a-z0-9]", "", "".join(c for c in t if unicodedata.category(c) != "Mn"))

def sim_nao(pergunta, imagem):
    """Devolve (resposta, motivo). Erro de rede ou resposta sem JSON vira None."""
    for _ in range(2):
        try:
            r = so_json(perguntar(PERGUNTA.format(pergunta=pergunta), imagem, 200))
            return bool(r.get("resposta")), str(r.get("motivo", ""))
        except (ValueError, json.JSONDecodeError): continue
        except RuntimeError: return None, ""
    return None, ""

def revisar(imagem, esperado, textos=(), itens=()):
    """esperado = frase com o que a cena deveria mostrar; textos = textos desenhados que tem de estar inteiros;
    itens = coisas que tem de aparecer. Devolve (vejo, [(msg, corrigir)], erro)."""
    try: r = so_json(perguntar(LER, imagem, 400))
    except RuntimeError as e: return "", [], str(e)
    except (ValueError, json.JSONDecodeError):
        try: r = so_json(perguntar(LER, imagem, 400))
        except Exception: return "", [], "o modelo nao respondeu em JSON"
    lido = [str(t) for t in (r.get("textos") or [])]
    falhas, tudo = [], chato(" ".join(lido))
    trabalhos = [("item", k, f"Aparece na imagem, mesmo que pequeno ou desenhado de forma simples, isto ou algo parecido com isto: {it}? (true = aparece)") for k, it in enumerate(itens[:6])]
    trabalhos += [("chk", k, it[1]) for k, it in enumerate(ITENS)]
    faltam_txt = [t for t in textos if chato(t) and chato(t) not in tudo]
    trabalhos += [("txt", k, f"O texto \"{t}\" está escrito na imagem, inteiro e legível, sem nenhuma letra cortada ou escondida? (true = está inteiro)") for k, t in enumerate(faltam_txt)]
    trabalhos.append(("faixa", 0, ""))
    with ThreadPoolExecutor(6) as ex:
        resp = list(ex.map(lambda j: faixa(imagem) if j[0] == "faixa" else sim_nao(j[2], imagem), trabalhos))
    for (tipo, k, _), (res, motivo) in zip(trabalhos, resp):
        if res is None: continue
        if tipo == "item" and res is False:
            falhas.append((f"FALTA na imagem: {itens[k]} ({motivo})", "Confira se o item esta na cena e se o \"entra\" dele nao e uma palavra do fim da cena. Se esta atras de outro, mude o \"lugar\" ou ponha-o por ultimo na lista \"itens\" (o ultimo fica na frente)."))
        if tipo == "chk" and res is True:
            falhas.append((f"{ITENS[k][2]} ({motivo})", ITENS[k][3]))
        if tipo == "faixa" and res is True:
            falhas.append((f"{FAIXA_MSG[0]} ({motivo})", FAIXA_MSG[1]))
        if tipo == "txt" and res is False:
            falhas.append((f"TEXTO \"{faltam_txt[k]}\" cortado, escondido ou ilegivel (o revisor leu: {', '.join(lido) or 'nada'})", "Encurte o texto, mude o \"lugar\" do item que tem o texto para onde nada fique na frente, e apague \"x\", \"y\", \"escala\" e \"vira\" dele."))
    return str(r.get("vejo", "")), falhas, None

def node(*args):
    p = subprocess.run(["node", *args], cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace")
    return p.returncode, (p.stdout or "") + (p.stderr or "")

def contar(video, cenas, falhas):
    arq = os.path.join(ROOT, "out", video, "tentativas.json")
    t = json.load(open(arq, encoding="utf-8")) if os.path.exists(arq) else {}
    for c in cenas:
        if c["id"] not in falhas: continue
        reg = t.get(c["id"]) or {"n": 0, "vistos": []}
        if c["hash"] not in reg["vistos"]: reg["vistos"].append(c["hash"]); reg["n"] = len(reg["vistos"])
        t[c["id"]] = reg
        if c.get("simples"):
            print(f"\nPARE: a cena \"{c['id']}\" ja e a versao simples e continua reprovada. Nao tente de novo: escreva ao humano o que o revisor disse.")
        elif reg["n"] >= LIMITE:
            print(f"\nLIMITE: a cena \"{c['id']}\" ja foi reprovada em {reg['n']} versoes diferentes. NAO tente consertar de novo.")
            print(f"COMO CORRIGIR: no cenas.json, apague a cena inteira (a {c['idx'] + 1}a da lista \"cenas\") e cole esta no lugar:\n   {json.dumps(c['trocaSimples'], ensure_ascii=False)}")
        else:
            print(f"   (cena \"{c['id']}\": {reg['n']} de {LIMITE} versoes reprovadas; na {LIMITE}a, troque pela cena simples que o verificador vai mostrar)")
    json.dump(t, open(arq, "w", encoding="utf-8"), indent=1)

def rodar(trabalhos):
    """trabalhos = [(rotulo, imagem, esperado, textos, itens)]. Imprime o relatorio e devolve (ids que falharam, nao conferidos)."""
    with ThreadPoolExecutor(3) as ex:
        res = list(ex.map(lambda j: revisar(*j[1:]), trabalhos))
    ruins, cego = [], 0
    for (rotulo, imagem, *_), (vejo, falhas, erro) in zip(trabalhos, res):
        est = "NAO CONFERIDO" if erro else ("FALHOU" if falhas else "PASSOU")
        print(f"\n{rotulo}  {est}")
        print(f"   quadro: {os.path.relpath(imagem, ROOT)}")
        if erro: cego += 1; print(f"   o modelo de visao nao respondeu: {erro}")
        if vejo: print(f"   o revisor ve: {vejo}")
        for msg, corr in falhas: print(f"   FALHOU: {msg}\n      COMO CORRIGIR: {corr}")
        if falhas: ruins.append(rotulo)
    return ruins, cego

def main():
    global CHAVE, URL, MODELO
    a = sys.argv[1:]
    if not a or a[0] in ("-h", "--help"):
        sys.exit("uso: python scripts/ver.py <video> [--cena id ...]  |  --folha <Comp>  |  --quadros a.jpg b.jpg [--contexto \"...\"]  |  --teste")
    CHAVE, URL, MODELO = config()
    if a[0] == "--teste":
        import tempfile
        img = os.path.join(tempfile.gettempdir(), "ver_teste.jpg")
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", "color=c=red:s=320x320", "-frames:v", "1", img], check=True)
        try: r = perguntar("De que cor é esta imagem? Responda com uma palavra.", img, 30)
        except RuntimeError as e: sys.exit(f"FALHOU: o modelo de visao ({MODELO} em {URL}) nao respondeu: {e}\nCOMO CORRIGIR: avise o humano; a chave pode estar errada ou o modelo nao aceita imagem.")
        ok = "vermelh" in r.lower() or "red" in r.lower()
        print(f"modelo {MODELO}: respondeu \"{r.strip()}\" para uma imagem vermelha -> {'PASSOU' if ok else 'FALHOU: o modelo nao enxerga a imagem. Avise o humano.'}")
        sys.exit(0 if ok else 1)
    if a[0] in ("--quadros", "--folha"):
        ctx = ""
        if "--contexto" in a: k = a.index("--contexto"); ctx = a[k + 1]; del a[k:k + 2]
        if a[0] == "--folha":
            pasta = os.path.join(ROOT, "out", "folha_" + a[1])
            if not os.path.isdir(pasta): sys.exit(f"FALHOU: nao existe out/folha_{a[1]}/.\nCOMO CORRIGIR: node scripts/folha.mjs {a[1]} <pasta-do-video>")
            imgs = sorted(os.path.join(pasta, f) for f in os.listdir(pasta) if f.endswith(".jpg"))
        else: imgs = a[1:]
        ruins, cego = rodar([(f"quadro {os.path.basename(p)}", p, ctx, (), [x.strip() for x in ctx.split(";") if x.strip()]) for p in imgs])
        print(f"\nRESULTADO DA VISAO: {len(ruins)} FALHOU, {cego} NAO CONFERIDO em {len(imgs)} quadros (modelo {MODELO})")
        sys.exit(1 if ruins or cego else 0)

    video = a[0]
    so = a[a.index("--cena") + 1:] if "--cena" in a else []
    cod, saida = node("scripts/conferir.mjs", video)
    if cod != 0:
        print(saida.strip()); sys.exit(f"\nFALHOU: o verificador de cenas (texto) reprovou. Corrija o que ele disse antes de usar a visao: node scripts/conferir.mjs {video}")
    cod, saida = node("scripts/quadros.mjs", video, *so)
    if cod != 0: print(saida.strip()); sys.exit(1)
    plano = json.load(open(os.path.join(ROOT, "out", video, "plano.json"), encoding="utf-8"))
    lista = json.load(open(os.path.join(ROOT, "out", video, "ver", "lista.json"), encoding="utf-8"))
    por_id = {c["id"]: c for c in plano["cenas"]}
    trab = []
    for q in lista:
        c = por_id[q["id"]]
        trab.append((f"cena \"{c['id']}\" ({c['t0']:.1f}-{c['t1']:.1f} s; fala {c['fala']}: {c['falaTexto']})", q["arquivo"], c["descricao"], c.get("textos", []), c.get("itens", [])))
    ruins, cego = rodar(trab)
    ids = {q["id"] for q, t in zip(lista, trab) if t[0] in ruins}
    contar(video, plano["cenas"], ids)
    print(f"\nRESULTADO DA VISAO: {len(ruins)} FALHOU, {cego} NAO CONFERIDO em {len(trab)} cenas (modelo {MODELO})")
    if not ruins and not cego: print(f"Proximo passo: node scripts/render.mjs {video}")
    sys.exit(1 if ruins or cego else 0)

if __name__ == "__main__":
    main()
