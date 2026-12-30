#!/usr/bin/env python3
"""Synthesise the promo's music and sound effects, so there is nothing to license.

pip install numpy && python3 video/score.py. Cue times follow the timeline in stage.js.
"""

import wave
from pathlib import Path

import numpy as np

RATE = 48000
LENGTH = 48
BEAT = 0.5
rng = np.random.default_rng(4)
music = np.zeros((RATE * LENGTH, 2))
effects = np.zeros_like(music)


def note(n):
    return 440 * 2 ** ((n - 69) / 12)


def seconds(length):
    return np.arange(int(length * RATE)) / RATE


def add(track, at, sound, gain=1.0, pan=0.0):
    i = int(at * RATE)
    sound = sound[: max(0, len(track) - i)]
    track[i : i + len(sound), 0] += sound * gain * (1 - max(0, pan))
    track[i : i + len(sound), 1] += sound * gain * (1 + min(0, pan))


def pluck(n, length=0.45):
    """A soft marimba: the note, plus a short, bright overtone."""
    t = seconds(length)
    f = note(n)
    return np.sin(2 * np.pi * f * t) * np.exp(-9 * t) + 0.35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-30 * t)


def chip(n, length=0.12):
    t = seconds(length)
    return np.tanh(4 * np.sin(2 * np.pi * note(n) * t)) * np.exp(-18 * t) * 0.5


def bass(n, length=0.42):
    t = seconds(length)
    f = note(n)
    tone = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)
    return np.tanh(1.6 * tone) * np.minimum(1, t * 200) * np.exp(-4 * t)


def pad(notes, length):
    t = seconds(length)
    tone = sum(np.sin(2 * np.pi * note(n) * (1 + d) * t + p) for n in notes for d, p in ((0.002, 0), (-0.002, 1)))
    return tone * np.minimum(1, t / 0.4) * np.minimum(1, (length - t) / 0.4) / len(notes)


def kick():
    t = seconds(0.3)
    return np.sin(2 * np.pi * (48 * t + 9 * (1 - np.exp(-28 * t)))) * np.exp(-11 * t)


def noise(length, decay):
    t = seconds(length)
    raw = rng.standard_normal(len(t))
    return np.diff(raw, prepend=0) * np.exp(-decay * t)


def whoosh(length=0.8):
    t = seconds(length)
    raw = np.convolve(rng.standard_normal(len(t)), np.ones(24) / 24, "same")
    return raw * np.sin(np.pi * t / length) ** 2


def arpeggio(at, notes, step=0.07, gain=0.3):
    for i, n in enumerate(notes):
        add(effects, at + i * step, chip(n, 0.25), gain)


# --- music: C, Am, F, G with a bouncing melody -------------------------------------------------
CHORDS = [(60, 64, 67), (57, 60, 64), (53, 57, 60), (55, 59, 62)]
MELODY = [
    [(0, 76), (0.75, 79), (1.5, 84), (2.5, 83), (3, 79)],
    [(0, 76), (0.75, 81), (1.5, 84), (2.5, 81), (3, 76)],
    [(0, 77), (0.75, 81), (1.5, 84), (2.5, 86), (3, 84)],
    [(0, 83), (0.75, 79), (1.5, 74), (2.5, 79), (3, 83)],
]
for bar in range(LENGTH // 2):
    at = bar * 2
    chord = CHORDS[bar % 4]
    tense = 15 <= bar < 18  # the client calls: drop the melody and drums thin out
    full = bar >= 2 and not tense
    last = bar == LENGTH // 2 - 1
    add(music, at, pad(chord, 2.0), 0.05)
    for eighth in range(8):
        add(music, at + eighth * BEAT / 2, pluck(chord[(eighth * 2) % 3] + 12), 0.10, 0.4 * (-1) ** eighth)
    if last:
        for n in (48, 60, 64, 67, 72, 76):
            add(music, at, pluck(n, 1.8), 0.16)
        continue
    if bar >= 2:
        for beat in (0, 0.75, 1.5, 2, 2.75, 3.5):
            add(music, at + beat * BEAT, bass(chord[0] - 24 + (12 if beat in (0.75, 2.75) else 0)), 0.26)
    if full:
        for beat in range(4):
            add(music, at + beat * BEAT, kick(), 0.5)
            add(music, at + (beat + 0.5) * BEAT, noise(0.06, 70), 0.05, 0.2)
        for beat in (1, 3):
            add(music, at + beat * BEAT, noise(0.18, 24), 0.09)
        if bar >= 4:
            for beat, n in MELODY[bar % 4]:
                add(music, at + beat * BEAT, pluck(n, 0.6), 0.17, -0.15)
    if tense:
        for beat in range(8):
            add(music, at + beat * BEAT / 2, noise(0.03, 120), 0.07)
        add(music, at, kick(), 0.5)

# --- effects ----------------------------------------------------------------------------------
for i in range(8):  # words of the hook
    add(effects, 0.15 + i * 0.14 + (0.15 if i > 4 else 0), pluck(72 + [0, 2, 4, 7, 9, 12, 14, 16][i], 0.2), 0.16)
add(effects, 2.3, whoosh(1.2), 1.1)
for cut in range(1, 8):
    at = [4, 8, 14, 22, 30, 36, 42][cut - 1]
    add(effects, at - 0.4, whoosh(), 0.9)
arpeggio(4.5, (72, 76, 79, 84))
for at in np.arange(14.9, 18.1, 0.075):  # typing Python
    add(effects, at + rng.uniform(0, 0.02), noise(0.02, 260), rng.uniform(0.10, 0.18), rng.uniform(-0.3, 0.3))
arpeggio(18.6, (79, 84, 88, 91))
add(effects, 19, pluck(96, 0.5), 0.2)
for start, stop in ((22.6, 23.5), (24.2, 25.7), (26.4, 27)):  # typing commands
    for at in np.arange(start, stop, 0.07):
        add(effects, at + rng.uniform(0, 0.02), noise(0.02, 260), rng.uniform(0.10, 0.18), rng.uniform(-0.3, 0.3))
for at, n in ((23.6, 79), (25.8, 81), (27.05, 84)):  # objectives tick
    arpeggio(at, (n, n + 7), 0.08, 0.24)
arpeggio(27.7, (84, 88, 91, 96))
for at in (31, 32.5, 34):  # client messages
    arpeggio(at, (88, 83), 0.1, 0.34)
arpeggio(36.6, (72, 76, 79, 84, 88), 0.08)
for i in range(7):  # belts
    add(effects, 39.6 + i * 0.2, pluck([72, 74, 76, 79, 81, 84, 88][i], 0.3), 0.22)
for i in range(8):  # track icons
    add(effects, 43 + i * 0.125, pluck([72, 76, 79, 84, 76, 79, 84, 88][i], 0.25), 0.13)

# --- mix --------------------------------------------------------------------------------------
delay = int(0.375 * RATE)
wet = np.zeros_like(music)
wet[delay:] = music[:-delay, ::-1] * 0.18
mixed = np.tanh((music + wet + effects) * 1.25)
fade = np.minimum(1, (LENGTH - np.arange(len(mixed)) / RATE) / 0.8)[:, None]
mixed = mixed * fade
mixed *= 0.84 / np.abs(mixed).max()
out = Path(__file__).parent / "out"
out.mkdir(exist_ok=True)
with wave.open(str(out / "score.wav"), "wb") as f:
    f.setnchannels(2)
    f.setsampwidth(2)
    f.setframerate(RATE)
    f.writeframes((mixed * 32767).astype("<i2").tobytes())
print("video/out/score.wav")
