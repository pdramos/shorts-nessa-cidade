# voz.py — gera a narração de um vídeo com o VoiceStudio (http://localhost:3900) e o tempo de cada PALAVRA.
#
#   python scripts/voz.py <video>            -> so remonta a narracao com as falas que ja existem
#   python scripts/voz.py <video> --refazer  -> gera todas as falas de novo
#   python scripts/voz.py <video> --fala 7 --semente 21   -> gera de novo so a fala 7 (comeca em 0), com outra
#        semente. A MESMA semente devolve o MESMO audio: para consertar uma fala ruim, troque a semente.
#
# <video> e a pasta em src/videos/ (ex.: chuva). Le src/videos/<video>/roteiro.json ({"falas": [...]}) e grava:
#   src/videos/<video>/vo/falaNN.mp3      uma fala por arquivo
#   src/videos/<video>/narracao.json      inicio/fim de cada fala e de cada palavra (a legenda usa isto)
#   public/<video>/narracao.m4a           todas as falas na linha do tempo (o Remotion le daqui)
#
# A voz CLONA voz_ref/referencia.wav (timbre + jeito de falar). O VoiceStudio precisa estar ABERTO.
import subprocess, json, os, sys, uuid, re, urllib.request, urllib.error

API = "http://localhost:3900"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REF_ARQUIVO = os.path.join(ROOT, "voz_ref", "referencia.wav")
REF_TEXT = "Ela amou tanto que amarrou um barbante vermelho no dedo do meu avô, só pra garantir."
SEMENTE = 7
VELOCIDADE = 1.0
ALVO_DB = -19.0      # volume medio de cada fala
GAP = 0.28           # silencio entre duas falas (a referencia respira ~0,3 s entre frases)
CAUDA = 1.0          # silencio depois da ultima fala

def run(cmd, **k): return subprocess.run(cmd, capture_output=True, text=True, **k)
def probe(p): return float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", p]).stdout.strip())
def mean_db(p): return float(run(["ffmpeg", "-hide_banner", "-i", p, "-af", "volumedetect", "-f", "null", "-"]).stderr.split("mean_volume:")[1].split("dB")[0])

def http(req, timeout=300):
    try:
        return urllib.request.urlopen(req, timeout=timeout).read()
    except urllib.error.HTTPError as e:
        sys.exit(f"ERRO do VoiceStudio (HTTP {e.code}): {e.read()[:500].decode('utf-8', 'replace')}\nSe for 429 (fila cheia), espere 10 s e rode de novo.")
    except Exception as e:
        sys.exit(f"ERRO: o VoiceStudio nao respondeu em {API} ({e}).\nAbra o app VoiceStudio, espere carregar e rode de novo.")

def speak(text, path):
    b = "----" + uuid.uuid4().hex
    fields = {"text": text, "language": "pt", "ref_text": REF_TEXT, "seed": str(SEED), "speed": str(VELOCIDADE)}
    parts = [f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode("utf-8") for k, v in fields.items()]
    parts.append(f'--{b}\r\nContent-Disposition: form-data; name="ref_audio"; filename="ref.wav"\r\nContent-Type: audio/wav\r\n\r\n'.encode("utf-8")
                 + open(REF_ARQUIVO, "rb").read() + b"\r\n")
    parts.append(f"--{b}--\r\n".encode("utf-8"))
    wav = http(urllib.request.Request(API + "/generate", b"".join(parts), {"Content-Type": f"multipart/form-data; boundary={b}"}))
    if wav[:4] != b"RIFF": sys.exit(f"ERRO: o VoiceStudio nao devolveu audio: {wav[:300]!r}")
    open(path, "wb").write(wav)

def finish(raw, mp3):
    cut = ("silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,areverse,"
           "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse")
    tmp = raw + ".cut.wav"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", raw, "-af", cut, tmp], check=True)
    gain = ALVO_DB - mean_db(tmp)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", tmp, "-af", f"volume={gain:.2f}dB,alimiter=limit=0.89", "-ar", "44100", "-ac", "1", "-b:a", "160k", mp3], check=True)
    os.remove(tmp)

norm = lambda w: re.sub(r"[^a-z0-9áàâãéêíóôõúüç]", "", w.lower())

_model = None
def word_times(mp3, text, dur):
    """Tempo de cada palavra do TEXTO dentro do clipe. Usa o faster_whisper para ouvir; o que ele nao reconhecer
    e repartido por tamanho da palavra. Devolve tambem o que foi ouvido, para conferir a pronuncia."""
    global _model
    words = text.split()
    prop, t = [], 0.0
    tot = sum(len(norm(w)) + 1.5 for w in words)
    for w in words:
        d = dur * (len(norm(w)) + 1.5) / tot; prop.append([t, t + d]); t += d
    try:
        import soundfile as sf
        from faster_whisper import WhisperModel
        if _model is None: _model = WhisperModel("small", device="cpu", compute_type="int8")
        wav = mp3 + ".16k.wav"
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", mp3, "-ac", "1", "-ar", "16000", wav], check=True)
        audio, _ = sf.read(wav, dtype="float32"); os.remove(wav)
        segs, _ = _model.transcribe(audio, language="pt", word_timestamps=True)  # sem initial_prompt: com ele o whisper inventa texto em falas curtas
        heard = [(norm(w.word), w.start, w.end, w.word.strip()) for s in segs for w in s.words if norm(w.word)]
    except Exception as e:
        return prop, None, f"sem transcricao ({e})"
    # alinha texto x ouvido (maior subsequencia comum)
    a, b = [norm(w) for w in words], [h[0] for h in heard]
    n, m = len(a), len(b)
    L = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(n - 1, -1, -1):
        for j in range(m - 1, -1, -1):
            L[i][j] = L[i + 1][j + 1] + 1 if a[i] == b[j] else max(L[i + 1][j], L[i][j + 1])
    out, i, j = [None] * n, 0, 0
    while i < n and j < m:
        if a[i] == b[j]: out[i] = [heard[j][1], heard[j][2]]; i += 1; j += 1
        elif L[i + 1][j] >= L[i][j + 1]: i += 1
        else: j += 1
    faltou = [words[k] for k in range(n) if out[k] is None]
    if "".join(a) == "".join(b): faltou = []  # so a separacao das palavras difere (ex.: guarda-chuva)
    # preenche as nao reconhecidas entre as vizinhas reconhecidas
    k = 0
    while k < n:
        if out[k] is None:
            e = k
            while e < n and out[e] is None: e += 1
            t0 = out[k - 1][1] if k > 0 else 0.0
            t1 = out[e][0] if e < n else dur
            w = [len(norm(x)) + 1.5 for x in words[k:e]]; s = sum(w); t = t0
            for q in range(k, e):
                d = (t1 - t0) * w[q - k] / s; out[q] = [t, t + d]; t += d
            k = e
        else: k += 1
    for k in range(n):  # sem buracos nem sobreposicao; dentro do clipe
        out[k][0] = max(0.0, min(out[k][0], dur)); out[k][1] = max(out[k][0] + 0.04, min(out[k][1], dur))
        if k and out[k][0] < out[k - 1][0]: out[k][0] = out[k - 1][0]
    return out, " ".join(h[3] for h in heard), ("nao reconhecidas: " + ", ".join(faltou)) if faltou else "ok"

SEED = SEMENTE
def main():
    global SEED
    if "--semente" in sys.argv:
        k = sys.argv.index("--semente"); SEED = int(sys.argv[k + 1]); del sys.argv[k:k + 2]
    if "--fala" in sys.argv:
        k = sys.argv.index("--fala"); FALA = int(sys.argv[k + 1]); del sys.argv[k:k + 2]
    else: FALA = None
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if not args: sys.exit("uso: python scripts/voz.py <video> [--refazer] [--fala N]")
    vid = args[0]
    base = os.path.join(ROOT, "src", "videos", vid); vo = os.path.join(base, "vo")
    falas = json.load(open(os.path.join(base, "roteiro.json"), encoding="utf-8"))["falas"]
    os.makedirs(vo, exist_ok=True)
    refazer = "--refazer" in sys.argv
    so = FALA
    need = [i for i in range(len(falas)) if refazer or i == so or not os.path.exists(os.path.join(vo, f"fala{i:02d}.mp3"))]
    if need:
        st = json.loads(http(urllib.request.Request(API + "/health"), 10))
        if st.get("status") != "ok": sys.exit(f"O VoiceStudio ainda esta iniciando ({st.get('label', st)}). Espere e rode de novo.")
        if not os.path.exists(REF_ARQUIVO): sys.exit(f"ERRO: falta a voz de referencia {REF_ARQUIVO}")
    out, t, avisos = [], 0.0, 0
    for i, text in enumerate(falas):
        mp3 = os.path.join(vo, f"fala{i:02d}.mp3")
        if i in need:
            raw = os.path.join(vo, f"fala{i:02d}.raw.wav"); speak(text, raw); finish(raw, mp3); os.remove(raw)
        d = round(probe(mp3), 3)
        wt, ouvido, status = word_times(mp3, text, d)
        lps = len(norm(text)) / d   # letras por segundo: medido de 12 a 15,5 nas falas boas (palavras/min engana com palavras curtas)
        flag = ""
        if status != "ok": flag = "  <-- CONFIRA: " + status
        if lps > 17.5 or lps < 8: flag += f"  <-- RITMO ESTRANHO ({lps:.1f} letras/s; o normal e 12 a 15,5): gere de novo com --fala {i} --semente 21"
        if flag: avisos += 1
        print(f"{i:02d} {t:6.2f}s +{d:.2f}s  {text}{flag}")
        if ouvido is not None and status != "ok": print(f"            ouvido: {ouvido}")
        out.append({"i": i, "text": text, "a": round(t, 3), "b": round(t + d, 3),
                    "words": [{"w": w, "a": round(t + x[0], 3), "b": round(t + x[1], 3)} for w, x in zip(text.split(), wt)]})
        t += d + GAP
    total = round(out[-1]["b"] + CAUDA, 3)
    json.dump({"total": total, "gap": GAP, "falas": out}, open(os.path.join(base, "narracao.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    inputs, chains = [], []
    for i, f in enumerate(out):
        inputs += ["-i", os.path.join(vo, f"fala{i:02d}.mp3")]
        # cada fala entra no seu inicio ABSOLUTO na linha do tempo
        chains.append(f"[{i}:a]aresample=44100,aformat=sample_fmts=fltp:channel_layouts=mono,adelay={int(round(f['a'] * 1000))}:all=1[a{i}]")
    chains.append("".join(f"[a{i}]" for i in range(len(out))) + f"amix=inputs={len(out)}:normalize=0:dropout_transition=0:duration=longest[mix]")
    chains.append(f"[mix]apad=whole_dur={total:.3f},atrim=0:{total:.3f}[out]")
    pub = os.path.join(ROOT, "public", vid); os.makedirs(pub, exist_ok=True)
    subprocess.run(["ffmpeg", "-y", "-v", "error"] + inputs + ["-filter_complex", ";".join(chains), "-map", "[out]", "-c:a", "aac", "-b:a", "192k", os.path.join(pub, "narracao.m4a")], check=True)
    print(f"\nnarracao: {total:.2f}s, {len(out)} falas, {avisos} com aviso -> public/{vid}/narracao.m4a e src/videos/{vid}/narracao.json")

if __name__ == "__main__":
    main()
