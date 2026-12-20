# shots.py — renderiza stills de frames-chave para revisar a arte de cada beat
import subprocess, json, os, sys

BASE = os.path.dirname(os.path.abspath(__file__))
PROJ = os.path.abspath(os.path.join(BASE, "..", "..", ".."))
OUT = os.path.join(PROJ, "out", "stills")
os.makedirs(OUT, exist_ok=True)

# frames: começo de cada beat + metade do beat (calculados a partir do tts_manifest)
man = json.load(open(os.path.join(BASE, "tts_manifest.json"), encoding="utf-8"))
durs = man["durations"]
GAP = 0.18
T0, t = [], 0.0
for d in durs:
    T0.append(t); t += d + GAP
TOTAL_S = T0[-1] + durs[-1] + 0.6
# beats por índice de linha
BEATS = {0: "witch", 1: "sign", 2: "sign", 3: "boy", 4: "boy", 5: "boy", 6: "boy", 7: "spell", 8: "spell", 9: "spell", 10: "owner", 11: "owner", 12: "payoff", 13: "end"}
starts = {}
for i, b in enumerate(BEATS.values()):
    starts.setdefault(b, int(T0[i] * 30))
frames = [starts[b] + 20 for b in ["witch", "sign", "boy", "spell", "owner", "payoff", "end"]]
frames.append(int((T0[9] + durs[9] / 2) * 30))  # meio do "chumbo"

args = sys.argv[1:] or [str(f) for f in frames]
env = dict(os.environ)
env["REMOTION_TMP"] = os.path.abspath(os.path.join(PROJ, "..", "tmp"))
for fr in args:
    out = os.path.join(OUT, f"f{fr}.png")
    subprocess.run(["npx", "remotion", "still", "Acougue", out, f"--frame={fr}", "--scale=0.4",
                    "--log=error"], cwd=PROJ, env=env, shell=True, check=True)
    print("ok", fr)
print("TOTAL %d frames (%.1fs)" % (round(TOTAL_S * 30), TOTAL_S))
