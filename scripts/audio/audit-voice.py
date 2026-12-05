"""Optional local speech/signal audit; output stays in ignored .audio-work/."""
import argparse
import difflib
import json
import os
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[2]
os.environ.setdefault("HF_HOME", str(ROOT / ".audio-models/cache"))
os.environ.setdefault("HF_HUB_OFFLINE", "1")

import mlx.core as mx
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly
from mlx_audio.stt import load


def letters(text):
    return re.sub(r"[^\u4e00-\u9fff0-9a-z]", "", text.lower())


lines = json.loads(subprocess.check_output(
    ["node", "--experimental-strip-types", str(ROOT / "scripts/audio/voice-lines.mjs")], cwd=ROOT,
))
current_keys = {line["key"] for line in lines}
parser = argparse.ArgumentParser()
parser.add_argument("--key", action="append", help="Audit this clip (repeatable)")
args = parser.parse_args()
if args.key:
    lines = [line for line in lines if line["key"] in args.key]
model = load(str(ROOT / ".audio-models/ASR"))
output = ROOT / ".audio-work/voice-audit.json"
output.parent.mkdir(exist_ok=True)
report = json.loads(output.read_text()) if args.key and output.exists() else []
report = [item for item in report if item["key"] in current_keys]
for i, line in enumerate(lines):
    audio, rate = sf.read(ROOT / "public/audio/voice" / (line["key"] + ".mp3"), dtype="float32")
    samples = resample_poly(audio, model.sample_rate, rate).astype(np.float32)
    result = model.generate(samples, language="Chinese", max_tokens=200)
    ratio = difflib.SequenceMatcher(None, letters(line["text"]), letters(result.text)).ratio()
    item = {**line, "transcript": result.text, "similarity": round(ratio, 3),
            "duration": round(len(audio) / rate, 2), "peak": round(float(np.max(np.abs(audio))), 3),
            "rms": round(float(np.sqrt(np.mean(audio ** 2))), 3)}
    report = [old for old in report if old["key"] != line["key"]] + [item]
    output.write_text(json.dumps(report, ensure_ascii=False, indent=2))
    print(f"{i + 1}/{len(lines)} {line['key']} {ratio:.2f} {result.text}", flush=True)
    mx.clear_cache()

print("Review transcription differences in", output, flush=True)
