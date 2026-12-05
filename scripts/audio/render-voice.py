"""Create four synthetic voices, then render dialogue with reusable Qwen references."""
import argparse
import gc
import json
import os
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[2]
os.environ.setdefault("HF_HOME", str(ROOT / ".audio-models/cache"))
os.environ.setdefault("HF_HUB_OFFLINE", "1")

import lameenc
import mlx.core as mx
import numpy as np
import soundfile as sf
from mlx_audio.tts.utils import load_model

REFERENCES = ROOT / "scripts/audio/voices"
OUTPUT = ROOT / "public/audio/voice"
REFERENCE_TEXT = "你来得正好，我一直在这里等你。先坐一会儿吧，等天亮了，我们就一起出发。"
PERSONAS = {
    "male": "年轻男子，清润的中低男声，温和克制，字音清楚，慢而自然，像在近处向一个熟悉的人说话，声音有温度。",
    "heroine": "十八岁的年轻女子，清亮自然，充满好奇心，声音明亮但不尖锐，轻快真诚，像跟身边的朋友聊天。",
    "queen": "温柔从容的中年母亲，温厚圆润的中低女声，关怀备至，语气亲昵自然，沉稳清晰。",
    "maid": "活泼亲切的年轻少女，明快甜润，发音清晰，带温柔笑意，说话轻巧利落，有朝气。",
}
VOICE_FOR = {
    "general": "male", "prince": "male", "princess": "heroine",
    "student": "heroine", "queen": "queen", "maid": "maid",
}


def normalize(audio, rate):
    audio = np.asarray(audio, dtype=np.float32).flatten()
    if not len(audio) or not np.isfinite(audio).all():
        raise ValueError("Invalid generated audio")
    active = np.flatnonzero(np.abs(audio) > .008)
    if not len(active):
        raise ValueError("Silent generated audio")
    start = max(0, active[0] - int(rate * .08))
    end = min(len(audio), active[-1] + int(rate * .14))
    audio = audio[start:end]
    rms = np.sqrt(np.mean(audio**2))
    audio *= min(.84 / max(np.abs(audio).max(), .001), .13 / max(rms, .001))
    edge = min(int(rate * .008), len(audio) // 2)
    audio[:edge] *= np.linspace(0, 1, edge)
    audio[-edge:] *= np.linspace(1, 0, edge)
    return audio


def save_mp3(path, audio, rate):
    pcm = (np.clip(audio, -1, 1) * 32767).astype("<i2")
    encoder = lameenc.Encoder()
    encoder.set_in_sample_rate(rate)
    encoder.set_channels(1)
    encoder.set_bit_rate(96)
    encoder.set_quality(2)
    part = path.with_suffix(".part")
    part.write_bytes(encoder.encode(pcm.tobytes()) + encoder.flush())
    part.replace(path)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--design-model", default=str(ROOT / ".audio-models/VoiceDesign"))
    parser.add_argument("--base-model", default=str(ROOT / ".audio-models/Base"))
    parser.add_argument("--references-only", action="store_true")
    parser.add_argument("--key", action="append", help="Regenerate this clip (repeatable)")
    parser.add_argument("--limit", type=int)
    parser.add_argument("--batch", type=int, default=3)
    parser.add_argument("--seed", type=int, default=2605)
    args = parser.parse_args()
    REFERENCES.mkdir(parents=True, exist_ok=True)
    OUTPUT.mkdir(parents=True, exist_ok=True)
    missing = [name for name in PERSONAS if not (REFERENCES / (name + ".wav")).exists()]
    if missing:
        design = load_model(args.design_model)
        for name in missing:
            mx.random.seed(args.seed + list(PERSONAS).index(name))
            result = next(design.generate(
                text=REFERENCE_TEXT, instruct="使用标准普通话，" + PERSONAS[name],
                lang_code="Chinese", temperature=.65, max_tokens=500,
            ))
            audio = normalize(result.audio, result.sample_rate)
            sf.write(REFERENCES / (name + ".wav"), audio, result.sample_rate)
            print("Reference ready", name, round(len(audio) / result.sample_rate, 2), flush=True)
        del design
        gc.collect()
        mx.clear_cache()
    if args.references_only:
        return
    lines = json.loads(subprocess.check_output(
        ["node", "--experimental-strip-types", str(ROOT / "scripts/audio/voice-lines.mjs")],
        cwd=ROOT,
    ))
    if args.key and set(args.key) - {line["key"] for line in lines}:
        parser.error("Unknown voice key")
    pending = [line for line in lines if line["key"] in args.key] if args.key else [
        line for line in lines if not (OUTPUT / (line["key"] + ".mp3")).exists()
    ]
    if args.limit:
        pending = pending[:args.limit]
    print(f"{len(pending)} clips pending", flush=True)
    if not pending:
        return
    model = load_model(args.base_model)
    complete = 0
    for persona in PERSONAS:
        group = sorted([line for line in pending if VOICE_FOR[line["actor"]] == persona],
                       key=lambda line: len(line["text"]))
        for start in range(0, len(group), args.batch):
            batch = group[start:start + args.batch]
            mx.random.seed(args.seed + start)
            for result in model.batch_generate(
                texts=[line["text"] for line in batch],
                ref_audio=str(REFERENCES / (persona + ".wav")),
                ref_text=REFERENCE_TEXT, lang_code="Chinese",
                temperature=.65, max_tokens=160 + max(len(line["text"]) for line in batch) * 8,
            ):
                line = batch[result.sequence_idx]
                audio = normalize(result.audio, result.sample_rate)
                save_mp3(OUTPUT / (line["key"] + ".mp3"), audio, result.sample_rate)
                complete += 1
                print(f"{complete}/{len(pending)} {line['key']} {line['actor']} "
                      f"{len(audio) / result.sample_rate:.2f}s {line['text']}", flush=True)
            mx.clear_cache()


if __name__ == "__main__":
    main()
