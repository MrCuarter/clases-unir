#!/usr/bin/env python3
"""Graba un guion de «La clase en seis minutos» con dos voces del motor local `voz` (gratis, sin red) y deja el MP3 en public/podcast/.

Uso: python3 podcast/grabar.py podcast/<clave>-<fecha>.guion.txt [--voz-a inventada-a] [--voz-b narrador] [--ritmo 0.97]
Guion: una intervención por línea, «A: …» o «B: …»; las líneas con # se ignoran.
Salida: public/podcast/<clave>-<fecha>.mp3 (mono, 64 kbps, −16 LUFS) y su duración en segundos en <…>.json.
Los trozos se guardan en podcast/_trozos/<nombre>/ y se reutilizan si el texto no cambia (para regrabar una sola línea).
"""
import argparse, difflib, hashlib, json, os, re, subprocess, sys, unicodedata

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOZ = os.path.expanduser("~/Herramientas/utilidades/bin/voz")
WHISPER = os.path.expanduser("~/Claude/reuniones/modelos/ggml-large-v3-turbo.bin")
PRON = json.load(open(os.path.expanduser("~/Herramientas/AI-Lab/refs/es-ES/pronunciacion.json"), encoding="utf-8"))


NUM = {"1": "uno", "2": "dos", "3": "tres", "4": "cuatro", "5": "cinco", "6": "seis", "7": "siete", "8": "ocho", "9": "nueve", "10": "diez",
       "11": "once", "12": "doce", "14": "catorce", "15": "quince", "16": "dieciseis", "20": "veinte", "30": "treinta", "40": "cuarenta", "50": "cincuenta"}


def palabras(t):
    t = re.sub(r"\d+", lambda m: f" {NUM.get(m.group(), m.group())} ", t)   # Whisper escribe «30» donde el guion dice «treinta»
    t = unicodedata.normalize("NFD", t.lower())
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    return re.findall(r"[a-z0-9]+", t)


def fidelidad(texto, wav):
    """Segunda comprobación (14-dic): Whisper sobre la intervención entera; pilla cortes y bucles («poco a poco, poco a poco…»)."""
    tmp = wav + ".16k.wav"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-ar", "16000", "-ac", "1", tmp], check=True)
    oido = subprocess.run(["whisper-cli", "-m", WHISPER, "-l", "es", "-nt", "-f", tmp], capture_output=True, text=True).stdout
    os.remove(tmp)
    esperado = texto
    for k, v in PRON.items():
        if not k.startswith("_"):
            esperado = re.sub(re.escape(v), k, esperado, flags=re.I)
    a, b = palabras(esperado), palabras(oido)
    return difflib.SequenceMatcher(None, a, b).ratio(), len(b) / max(1, len(a))

ap = argparse.ArgumentParser()
ap.add_argument("guion")
ap.add_argument("--voz-a", default="inventada-a")
ap.add_argument("--voz-b", default="narrador")
ap.add_argument("--ritmo", default="0.97")
ap.add_argument("--minimo", type=float, default=0.85, help="Fidelidad mínima con Whisper de cada intervención")
a = ap.parse_args()

nombre = os.path.basename(a.guion).replace(".guion.txt", "")
trozos = os.path.join(RAIZ, "podcast", "_trozos", nombre)
os.makedirs(trozos, exist_ok=True)
lineas = [l.strip() for l in open(a.guion, encoding="utf-8") if l.strip() and not l.startswith("#")]
partes = []
for i, l in enumerate(lineas):
    quien, texto = l.split(":", 1)
    voz = a.voz_a if quien.strip() == "A" else a.voz_b
    texto = texto.strip().replace(":", ".")   # los dos puntos le hacían saltarse texto al motor
    h = hashlib.sha1(f"{voz}|{a.ritmo}|v2|{texto}".encode()).hexdigest()[:10]
    wav = os.path.join(trozos, f"{i:03d}_{h}.wav")
    if not os.path.exists(wav):
        mejor = None
        for intento in range(4):
            tmp = wav.replace(".wav", f".t{intento}.wav")
            subprocess.run([VOZ, texto, "-o", tmp, "--voz", voz, "--ritmo", a.ritmo, "--tomas", "2", "--umbral", "0.93"],
                           check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            fid, largo = fidelidad(texto, tmp)
            ok = fid >= a.minimo and 0.85 <= largo <= 1.15
            print(f"[{i + 1}/{len(lineas)}] {quien.strip()} intento {intento + 1}: fidelidad {fid:.2f}, largo {largo:.2f} {'✓' if ok else '✗'} · {texto[:50]}", flush=True)
            if mejor is None or fid > mejor[0]:
                mejor = (fid, tmp)
            if ok:
                break
        os.replace(mejor[1], wav)
        for f in os.listdir(trozos):
            if f.startswith(os.path.basename(wav).replace(".wav", ".t")):
                os.remove(os.path.join(trozos, f))
        if mejor[0] < a.minimo:
            print(f"   ⚠ se queda con fidelidad {mejor[0]:.2f}: revisar a mano", flush=True)
    partes.append((wav, quien.strip()))

# Une con una pausa corta entre intervenciones (algo más larga al cambiar de voz), normaliza y pasa a MP3
lista = os.path.join(trozos, "_lista.txt")
silencios = {}
for seg in (0.25, 0.45):
    s = os.path.join(trozos, f"_silencio_{seg}.wav")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", str(seg), s], check=True)
    silencios[seg] = s
with open(lista, "w") as f:
    for j, (wav, quien) in enumerate(partes):
        f.write(f"file '{wav}'\n")
        if j < len(partes) - 1:
            f.write(f"file '{silencios[0.45 if partes[j + 1][1] != quien else 0.25]}'\n")
salida = os.path.join(RAIZ, "public", "podcast", f"{nombre}.mp3")
os.makedirs(os.path.dirname(salida), exist_ok=True)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lista,
                "-af", "aresample=24000,loudnorm=I=-16:TP=-1.5:LRA=11", "-ac", "1", "-ar", "24000", "-b:a", "64k", salida], check=True)
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", salida],
                           capture_output=True, text=True).stdout)
json.dump({"segundos": round(dur), "voces": [a.voz_a, a.voz_b]}, open(salida.replace(".mp3", ".json"), "w"))
print(f"✅ {salida} · {int(dur // 60)} min {round(dur % 60)} s · {os.path.getsize(salida) // 1024} KB")
