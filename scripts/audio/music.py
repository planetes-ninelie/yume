"""Render the six original instrumental pieces. Requires NumPy and SciPy.

Melody tokens are pentatonic degree/duration in beats, with optional ornaments:
s slides, g grace note, h harmonic, t tremolo. An r leaves a written rest.
Sample credits ship with the music in public/audio/music/CREDITS.txt.
"""
from pathlib import Path
import re
import wave

import numpy as np
from scipy.signal import butter, sosfilt

RATE = 32000
SAMPLES = Path(__file__).resolve().parent / "instruments"
OUTPUT = SAMPLES.parents[2] / "public/audio/music"
SCALE = (0, 2, 4, 7, 9)

# Title, tonic MIDI pitch, pulse, lead, secondary voice, and eight composed phrases.
SCORES = {
    "dream": ("梦亦妄生", 50, 60, "qin", "xiao", [
        "r/1 0/2 2/1h 3/2s r/2", "2/1 1/1 0/3h r/3",
        "r/1 2/1 3/2 5/1h 4/1 r/2", "3/2s 2/1 0/2 r/3",
        "0/1 2/1 3/2 4/1 5/1h r/2", "4/2 3/1 2/2s r/3",
        "2/1 1/1 0/2 -2/2 r/2", "0/3h 2/1 0/1 r/3"]),
    "siege": ("扬枝烽烟", 43, 64, "qin", "drum", [
        "-2/1 r/1 0/1 -2/1 r/2", "0/1 1/.5 0/.5 -3/1 r/3",
        "-2/.5 0/.5 2/1 1/1 0/1 r/2", "-3/2 -2/1 0/1 r/2",
        "0/1 2/1 3/.5 2/.5 1/1 r/2", "2/1 0/1 -2/2 r/2",
        "-3/1 r/1 -1/1 0/1 r/2", "-2/2 -5/1 -2/1 r/2"]),
    "campus": ("晚修之后", 60, 76, "piano", "zheng", [
        "0/1 2/.5 3/.5 2/1 1/1 0/2 r/2", "2/1 4/1 5/2 3/1 2/1 r/2",
        "3/1 2/1 1/.5 2/.5 0/2 -2/1 r/2", "0/2 1/1 2/2 0/1 r/2",
        "2/.5 3/.5 5/2 4/1 3/1 2/2 r/1", "3/1 1/1 2/2 0/2 r/2",
        "-2/1 0/1 2/1 1/1 0/2 r/2", "0/3 2/1 0/2 r/2"]),
    "palace": ("掌心玉露", 55, 68, "zheng", "xiao", [
        "0/2 2/1 3/1s 2/2 r/2", "1/1 0/2 -2/1 0/2 r/2",
        "2/1 3/1 4/2s 3/1 2/1 r/2", "1/2 2/1 0/3 r/2",
        "0/1 2/1 3/2 5/1h 4/1 r/2", "3/2s 2/2 1/1 0/1 r/2",
        "2/1 0/1 -2/2 0/2 r/2", "0/3h 1/1 0/1 r/3"]),
    "garden": ("半朵舜华", 62, 70, "dizi", "zheng", [
        "r/1 2/2 3/.5 4/.5 3/1 2/1 r/2", "0/2g 1/1 2/2 0/1 r/2",
        "1/1 3/2 5/1 4/1 3/1 r/2", "2/2 1/1 0/2 -2/1 r/2",
        "r/1 3/1 5/2 6/1 5/1 r/2", "4/1 3/1 2/2 1/1 0/1 r/2",
        "2/1g 3/1 2/1 1/1 0/2 r/2", "-2/1 0/3 2/1 0/1 r/2"]),
    "night": ("西门灯影", 45, 64, "qin", "qin", [
        "r/1 -3/1 r/2 0/1h r/3", "-2/1 r/1 1/.5 0/1.5 r/4",
        "0/1 r/1 2/1h 1/1 r/4", "-3/2 r/1 -1/1 0/1 r/3",
        "r/1 -2/1 0/1 3/1h r/4", "2/1 1/1 0/2s r/4",
        "-3/1 r/1 -1/1 0/1 1/1 r/3", "0/2 -3/2 r/4"]),
}

def read_bank():
    bank = {}
    for path in sorted(SAMPLES.glob("*.wav")):
        instrument, pitch = path.stem.split("-")
        with wave.open(str(path), "rb") as audio:
            assert audio.getframerate() == RATE
            data = np.frombuffer(audio.readframes(audio.getnframes()), "<i2") / 32768
        bank.setdefault(instrument, {})[int(pitch)] = data
    return bank

BANK = read_bank()

def midi(tonic, degree):
    return tonic + 12 * (degree // 5) + SCALE[degree % 5]

def voice(instrument, pitch, duration, ornament, rng):
    wind = instrument in ("dizi", "xiao")
    tail = .13 if wind else 1.55
    t = np.arange(round((duration + tail) * RATE)) / RATE
    frequency = 440 * 2 ** ((pitch - 69) / 12)
    bend = np.ones_like(t)
    if ornament == "s":
        bend *= 2 ** ((-1.8 * np.exp(-t / .13) + .38 * np.sin(2*np.pi*4.3*t) * np.minimum(t, .7)) / 12)
    if ornament == "g":
        bend *= 2 ** (-2 * np.clip(1 - t / .095, 0, 1) / 12)
    if wind:
        bend *= 1 + .0035 * np.sin(2*np.pi*5.1*t) * np.minimum(t/.6, 1)
    if instrument in BANK:
        root = min(BANK[instrument], key=lambda note: abs(note-pitch))
        data = BANK[instrument][root]
        pos = np.cumsum(2**((pitch-root)/12) * bend)
        # Keep the recorded breath alive on long held notes with a crossfaded sustain.
        if instrument == "xiao":
            end = len(data) * .82
            period = round((len(data)*.34) / (RATE/(440*2**((root-69)/12)))) * RATE/(440*2**((root-69)/12))
            overlap = round(RATE * .07)
            wrapped = np.where(pos < end, pos, end - period + (pos - end) % period)
            mix = np.clip((wrapped - (end-overlap))/overlap, 0, 1)
            note = (1-mix)*np.interp(wrapped,np.arange(len(data)),data) + mix*np.interp(wrapped-period,np.arange(len(data)),data)
        else:
            note = np.interp(pos, np.arange(len(data)), data, right=0)
            if ornament == "h":
                harmonics = np.sin(2*np.pi*frequency*t) + .35*np.sin(4*np.pi*frequency*t)
                note = .20*note + .58*harmonics*np.exp(-1.7*t)*np.minimum(t/.016,1)
        if wind:
            note *= np.minimum(t/.095,1) * np.clip((duration+.09-t)/.17,0,1)
        else:
            note *= np.exp(-3*np.maximum(t-duration,0))
    elif instrument == "dizi":
        phase = 2*np.pi*frequency*np.cumsum(bend)/RATE
        # Air at the embouchure, membrane buzz, and a short tongued attack.
        noise = sosfilt(butter(2,[850,4600],fs=RATE,btype="bandpass",output="sos"),rng.normal(size=len(t)))
        note = .63*np.sin(phase) + .22*np.sin(2*phase) + .13*np.sin(3*phase+.12*np.sin(phase*2)) + .09*np.sin(4*phase)
        note += (.035+.16*np.exp(-t/.038))*noise
        note *= np.minimum(t/.045,1)*np.clip((duration+.04-t)/.105,0,1)
    elif instrument == "piano":
        # Soft hammer attack, inharmonic partials and a long felt-piano decay.
        note = np.zeros_like(t)
        for harmonic in range(1, 12):
            partial = frequency * harmonic * np.sqrt(1 + .00008 * harmonic**2)
            note += np.cos(2*np.pi*partial*t) * np.exp(-(1.1 + .44*harmonic)*t) / harmonic**1.65
        note *= (1 - np.exp(-t/.009)) * np.exp(-.15*t)
    elif instrument == "drum":
        phase = 2*np.pi*(frequency*t+.105*frequency*(1-np.exp(-t/.06)))
        skin = np.sin(phase)*np.exp(-3.7*t)+.3*np.sin(1.57*phase)*np.exp(-8*t)
        note = skin + .16*rng.normal(size=len(t))*np.exp(-48*t)
    else:
        # Pipa: asymmetric pick position, rapidly decaying nail noise and wood resonance.
        phase = 2*np.pi*frequency*np.cumsum(bend)/RATE
        note = np.zeros_like(t)
        for n in range(1,16):
            note += np.sin(n*np.pi*.17)/n * np.sin(n*phase) * np.exp(-(3.2+.52*n)*t)
        note += .12*rng.normal(size=len(t))*np.exp(-100*t)
        note *= np.minimum(t/.003,1)
    note *= np.minimum(t/.0025,1) * np.minimum((t[-1]-t)/.035,1)
    return note / max(abs(note).max(), .04)

def render(name, score):
    _, tonic, tempo, lead, accompaniment, phrases = score
    rng = np.random.default_rng(410 + list(SCORES).index(name))
    beat = 60 / tempo
    events = []
    cursor = 0
    for bar, phrase in enumerate(phrases):
        start = cursor
        for token in phrase.split():
            degree, length, ornament = re.fullmatch(r"(r|-?\d+)/([.\d]+)([sght]?)",token).groups()
            span = float(length)
            if degree != "r":
                at = cursor*beat + .035*np.sin(cursor*1.7)
                events.append((lead, at, midi(tonic,int(degree)),span*beat*.91,ornament,.59))
            cursor += span
        root = [0,-2,1,-2,2,0,-3,0][bar]
        if accompaniment == "drum":
            accents = [(0,.57),(2.5,.25),(4,.38)] if bar in [2,4,5,6] else [(0,.41),(3.5,.22)]
            for offset, level in accents:
                events.append(("drum",(start+offset)*beat,midi(tonic-12,root),1.25,"",level))
            continue
        if accompaniment == "xiao":
            if bar in [1,3,5,6]:
                events.append(("xiao",(start+2.75)*beat,midi(tonic+12,root+2),beat*2.7,"s",.29))
            continue
        offsets = [(0,0),(2.75,2),(4.5,3)] if name!="night" else [(1.5,0),(4.75,2)]
        for j,(offset, step) in enumerate(offsets):
            low = tonic - (12 if name in ("campus","garden","night") else 0)
            pitch = midi(low,root+step)
            on = (start+offset)*beat
            if accompaniment == "pipa" and j==2 and bar%2==0:
                for finger in range(5):
                    events.append(("pipa",on+finger*.082,pitch,.24,"",.22+.025*(finger%2)))
            else:
                events.append((accompaniment,on,pitch,beat*1.7,"s" if accompaniment=="zheng" and j==1 else "",.32))
    total = round(cursor*beat*RATE)
    stereo = np.zeros((total,2))
    for instrument, at, pitch, length, art, gain in events:
        signal = voice(instrument,pitch,length,art,rng)
        place=(round(at*RATE)+np.arange(len(signal))) % total
        pan=.42 if instrument == lead else .62
        stereo[place] += signal[:,None] * gain * np.sqrt([1-pan,pan])
    dry = stereo.copy()
    for delay, gain in [(.047,.15),(.092,.12),(.164,.09),(.251,.065),(.39,.045),(.58,.028)]:
        stereo += gain*np.roll(dry[:,::-1],round(RATE*delay),axis=0)
    stereo *= min(.83/abs(stereo).max(), .115 / np.sqrt(np.mean(stereo**2)))
    with wave.open(str(OUTPUT/(name+".wav")), "wb") as out:
        out.setparams((2,2,RATE,0,"NONE",""))
        out.writeframes((stereo*32767).astype("<i2").tobytes())

if __name__ == "__main__":
    OUTPUT.mkdir(parents=True,exist_ok=True)
    for name,score in SCORES.items():
        render(name,score)
        print(name, score[0], flush=True)
