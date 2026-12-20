# tts_acougue.py — narra as 14 linhas do short "O Menino que Chorou no Açougue" com o VoiceStudio
# (app local, API em http://localhost:3900) e mede as durações.
#
#   python src/videos/acougue/tts_acougue.py              -> so remonta narracao.m4a com as falas que ja existem
#   python src/videos/acougue/tts_acougue.py --refazer    -> gera as 14 falas de novo (mesma voz)
#   python src/videos/acougue/tts_acougue.py --nova-voz   -> recarrega a voz de referencia (REF_ARQUIVO) e gera as 14 falas
#
# O VoiceStudio precisa estar ABERTO. So usa a biblioteca padrao do Python + ffmpeg.
import subprocess, json, os, sys, shutil, uuid, urllib.request, urllib.error

API = "http://localhost:3900"
BASE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(BASE, "vo")

# --- a voz -----------------------------------------------------------------------------------------
# A voz CLONA um audio de referencia: timbre e jeito de falar (entonacao, ritmo) vem dele.
# Referencia atual: 5 s da narracao do video-modelo de @tramasquegrudam (o humano obteve autorizacao do criador
# em 20/12/2026). Para trocar de voz: ponha outro WAV de 3 a 10 s, SEM musica, em REF_ARQUIVO, escreva em
# REF_TEXT exatamente o que e dito nele e rode com --nova-voz. Referencia falada de forma chapada = clone chapado.
REF_ARQUIVO = os.path.join(BASE, "voz_ref", "referencia.wav")
REF_TEXT = "Ela amou tanto que amarrou um barbante vermelho no dedo do meu avô, só pra garantir."
# So vale se REF_ARQUIVO nao existir: voz "desenhada" por descricao (sai sem entonacao; o humano rejeitou).
#   genero: male | female      idade: child | teenager | young adult | middle-aged | elderly
#   tom:    very low pitch | low pitch | moderate pitch | high pitch | very high pitch
VOZ = "male, young adult, moderate pitch"
SEMENTE = 7
VELOCIDADE = 1.0                     # 1.0 = normal; 1.1 = 10% mais rapido
ALVO_DB = -19.0                      # volume medio de cada fala (todas saem iguais)

LINES = [
    "Uma bruxa amaldiçoou o açougue da minha cidade.",
    "A maldição era simples: ninguém podia chorar ali dentro.",
    "Quem chorasse, a carne virava chumbo.",
    "E mais grave: quem não chorasse perdia o gosto da carne para sempre.",
    "O dono do açougue decidiu testar isso num menino de sete anos.",
    "Ele pegou um pano de prato e começou a enrolar uma trolha de linguiça.",
    "O menino segurou o choro. Segurou. Segurou.",
    "Mas o cheiro de linguiça chegou antes.",
    "Foi quando ele soltou o primeiro soluço.",
    "E a linguiça virou chumbo bem na frente dele.",
    "O açougueiro olhou para o menino e disse: foi a bruxa, não fui eu.",
    "Mas quando o telefone tocou, ele largou tudo para atender.",
    "Era a bruxa. Ela queria saber se o teste tinha dado certo.",
    "O menino nunca mais chorou no açougue. Nunca mais comeu linguiça.",
]

def probe(p):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                 "-of", "default=nw=1:nk=1", p], capture_output=True, text=True).stdout.strip())

def mean_db(p):
    err = subprocess.run(["ffmpeg", "-hide_banner", "-i", p, "-af", "volumedetect", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    return float(err.split("mean_volume:")[1].split("dB")[0])

def http(req, timeout=300):
    try:
        return urllib.request.urlopen(req, timeout=timeout).read()
    except urllib.error.HTTPError as e:
        sys.exit(f"ERRO do VoiceStudio (HTTP {e.code}): {e.read()[:500].decode('utf-8', 'replace')}\n"
                 "Se for 429 (fila cheia), espere 10 s e rode de novo.")
    except Exception as e:
        sys.exit(f"ERRO: o VoiceStudio nao respondeu em {API} ({e}).\n"
                 "Abra o app VoiceStudio, espere ele terminar de carregar e rode de novo.")

def check_app():
    st = json.loads(http(urllib.request.Request(API + "/health"), 10))
    if st.get("status") != "ok":
        sys.exit(f"O VoiceStudio ainda esta iniciando ({st.get('label', st)}). Espere e rode de novo.")

def make_ref(path):
    """A referencia de todas as falas: copia REF_ARQUIVO; se nao existir, desenha uma voz por VOZ + SEMENTE."""
    if os.path.exists(REF_ARQUIVO):
        shutil.copyfile(REF_ARQUIVO, path)
        return
    body = json.dumps({"model": "omnivoice", "input": REF_TEXT, "voice": "default", "language": "pt",
                       "response_format": "wav", "instruct": VOZ, "seed": SEMENTE}).encode("utf-8")
    wav = http(urllib.request.Request(API + "/v1/audio/speech", body, {"Content-Type": "application/json"}))
    open(path, "wb").write(wav)

def speak(text, ref, path):
    """Uma fala, clonando a voz de referencia (POST /generate, multipart)."""
    b = "----" + uuid.uuid4().hex
    fields = {"text": text, "language": "pt", "ref_text": REF_TEXT, "seed": str(SEMENTE), "speed": str(VELOCIDADE)}
    parts = []
    for k, v in fields.items():
        parts.append(f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode("utf-8"))
    parts.append(f'--{b}\r\nContent-Disposition: form-data; name="ref_audio"; filename="ref.wav"\r\n'
                 f'Content-Type: audio/wav\r\n\r\n'.encode("utf-8") + open(ref, "rb").read() + b"\r\n")
    parts.append(f"--{b}--\r\n".encode("utf-8"))
    wav = http(urllib.request.Request(API + "/generate", b"".join(parts),
                                      {"Content-Type": f"multipart/form-data; boundary={b}"}))
    if wav[:4] != b"RIFF":
        sys.exit(f"ERRO: o VoiceStudio nao devolveu audio: {wav[:300]!r}")
    open(path, "wb").write(wav)

def finish(raw, mp3):
    """Corta o silencio das pontas, iguala o volume (ALVO_DB) e grava o mp3 que o resto do projeto usa."""
    cut = ("silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,areverse,"
           "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse")
    tmp = raw + ".cut.wav"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", raw, "-af", cut, tmp], check=True)
    gain = ALVO_DB - mean_db(tmp)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", tmp, "-af", f"volume={gain:.2f}dB,alimiter=limit=0.89",
                    "-ar", "44100", "-ac", "1", "-b:a", "160k", mp3], check=True)
    os.remove(tmp)

def main():
    os.makedirs(OUT, exist_ok=True)
    nova = "--nova-voz" in sys.argv
    refazer = nova or "--refazer" in sys.argv
    ref = os.path.join(OUT, "_ref.wav")
    faltam = [i for i in range(len(LINES)) if not os.path.exists(os.path.join(OUT, f"line{i:02d}.mp3"))]
    if refazer or faltam:
        check_app()
        if nova or not os.path.exists(ref):
            make_ref(ref)
            print(f"voz de referencia: {'clone de ' + os.path.basename(REF_ARQUIVO) if os.path.exists(REF_ARQUIVO) else VOZ}, {probe(ref):.1f}s")
    durs = []
    for i, line in enumerate(LINES):
        mp3 = os.path.join(OUT, f"line{i:02d}.mp3")
        if refazer or not os.path.exists(mp3):  # so chama o VoiceStudio se a fala ainda nao existe
            raw = os.path.join(OUT, f"line{i:02d}.raw.wav")
            speak(line, ref, raw)
            finish(raw, mp3)
            os.remove(raw)
        durs.append(round(probe(mp3), 3))
        print(f"{i:02d} {durs[-1]:.2f}s  {line}")
    man = {"voice": "VoiceStudio/omnivoice: " + ("clone de voz_ref/referencia.wav" if os.path.exists(REF_ARQUIVO) else f"{VOZ} (semente {SEMENTE})"), "lines": LINES, "durations": durs}
    with open(os.path.join(BASE, "tts_manifest.json"), "w", encoding="utf-8") as f:
        json.dump(man, f, ensure_ascii=False, indent=1)
    # áudio contínuo: cada fala no seu offset, com um respiro de silêncio entre elas
    GAP = 0.18
    starts, t = [], 0.0
    for d in durs:
        starts.append(t); t += d + GAP
    total = starts[-1] + durs[-1] + 0.6
    inputs, chains = [], []
    for i, s in enumerate(starts):
        inputs += ["-i", os.path.join(OUT, f"line{i:02d}.mp3")]
    # cada fala e atrasada pelo seu inicio ABSOLUTO (starts[i]), nao pelo intervalo ate a fala anterior:
    # com o intervalo (0.18 s) todas as falas tocam empilhadas nos primeiros segundos e o resto fica mudo.
    for i in range(len(durs)):
        ms = int(round(starts[i] * 1000))
        chains.append(f"[{i}:a]aresample=44100,aformat=sample_fmts=fltp:channel_layouts=mono,adelay={ms}:all=1[a{i}]")
    chains.append("".join(f"[a{i}]" for i in range(len(durs))) + f"amix=inputs={len(durs)}:normalize=0:dropout_transition=0:duration=longest[mix]")
    chains.append(f"[mix]apad=whole_dur={total:.3f},atrim=0:{total:.3f}[out]")
    subprocess.run(["ffmpeg", "-y", "-v", "error"] + inputs + ["-filter_complex", ";".join(chains),
                    "-map", "[out]", "-c:a", "aac", "-b:a", "192k", os.path.join(BASE, "narracao.m4a")], check=True)
    pub = os.path.join(BASE, "..", "..", "..", "public", "acougue")
    os.makedirs(pub, exist_ok=True)
    shutil.copyfile(os.path.join(BASE, "narracao.m4a"), os.path.join(pub, "narracao.m4a"))  # o Remotion le de public/
    print(f"narracao.m4a: {total:.2f}s (copiada para public/acougue). Confira com: node scripts/qa-audio.mjs")
    if total > 59.5:
        print(f"AVISO: {total:.1f}s passa do limite de 60 s de um short. Aumente VELOCIDADE ou corte texto e rode com --refazer.")

if __name__ == "__main__":
    main()
