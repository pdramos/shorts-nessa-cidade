# qa-som.py — confere o SOM de um video feito com scripts/voz.py, em texto (para quem nao ouve).
#
#   python scripts/qa-som.py chuva                  -> confere public/chuva/narracao.m4a e out/chuva.mp4
#   python scripts/qa-som.py chuva out/outro.mp4    -> confere esse arquivo
#
# Para cada fala: mede o volume no trecho em que ela deveria tocar e compara com o clipe vo/falaNN.mp3.
# Acusa fala muda, fala fora do lugar, duracao errada e musica alta demais (mede o fundo nos silencios).
import subprocess, json, os, sys, struct, math

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def pcm(path, a=None, b=None):
    cmd = ["ffmpeg", "-v", "error"] + (["-ss", f"{a:.3f}", "-to", f"{b:.3f}"] if a is not None else []) + ["-i", path, "-vn", "-ac", "1", "-ar", "8000", "-f", "s16le", "-"]
    raw = subprocess.run(cmd, capture_output=True).stdout
    return struct.unpack(f"<{len(raw) // 2}h", raw[: len(raw) // 2 * 2])

def db(x):
    if not x: return -99.0
    return 20 * math.log10(max(1e-6, math.sqrt(sum(v * v for v in x) / len(x)) / 32768))

def dur(path):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", path], capture_output=True, text=True).stdout.strip())

def main():
    if len(sys.argv) < 2: sys.exit("uso: python scripts/qa-som.py <video> [arquivo]")
    vid = sys.argv[1]
    base = os.path.join(ROOT, "src", "videos", vid)
    nar = json.load(open(os.path.join(base, "narracao.json"), encoding="utf-8"))
    alvos = sys.argv[2:] or [p for p in (os.path.join(ROOT, "public", vid, "narracao.m4a"), os.path.join(ROOT, "out", vid + ".mp4")) if os.path.exists(p)]
    falhas = 0
    for arq in alvos:
        d = dur(arq)
        print(f"\n{os.path.relpath(arq, ROOT)}  ({d:.2f} s; esperado {nar['total']:.2f} s)")
        if abs(d - nar["total"]) > 0.4:
            falhas += 1; print("   FALHOU: duracao diferente da narracao. Regerou a voz e nao renderizou de novo?")
        fundo = []
        for i, f in enumerate(nar["falas"]):
            clipe = db(pcm(os.path.join(base, "vo", f"fala{i:02d}.mp3")))
            aqui = db(pcm(arq, f["a"], f["b"]))
            dif = aqui - clipe
            est = "PASSOU"
            if aqui < -45: est = "FALHOU: fala MUDA neste trecho"
            elif dif > 3.5: est = "FALHOU: ALTO demais (outra fala ou a musica por cima?)"
            elif dif < -3: est = "FALHOU: BAIXO demais (a fala nao esta inteira neste trecho)"
            if est != "PASSOU": falhas += 1
            print(f"   fala {i:02d}  {f['a']:6.2f}-{f['b']:6.2f} s  volume {aqui:6.1f} dB (clipe {clipe:6.1f} dB)  {est}")
            if i + 1 < len(nar["falas"]) and nar["falas"][i + 1]["a"] - f["b"] > 0.15:
                fundo.append(db(pcm(arq, f["b"] + 0.04, nar["falas"][i + 1]["a"] - 0.04)))
        if fundo:
            m = sum(fundo) / len(fundo)
            est = "PASSOU"
            if m > -27: est = "FALHOU: fundo (musica) alto demais; a voz fica a menos de 8 dB acima. Baixe o volume da musica."; falhas += 1
            print(f"   fundo entre as falas: {m:.1f} dB (a voz esta em ~-19 dB; a referencia deixa a musica ~15 dB abaixo)  {est}")
    print(f"\nRESULTADO DO SOM: {falhas} FALHOU em {len(alvos)} arquivo(s)")
    sys.exit(1 if falhas else 0)

if __name__ == "__main__":
    main()
