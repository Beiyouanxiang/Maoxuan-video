"""
程序化生成背景配乐（无版权问题的占位配乐）。

- 从 src/data/storyboard.ts 读取各幕起止时间，配乐情绪随幕切换
- 元素：低音持续音 + 五声音阶和声垫 + 拨弦旋律（Karplus-Strong，类古筝）+ 换幕低鼓
- 输出 public/audio/bgm.mp3

用法：python scripts/generate_bgm.py
分镜时长改动后重新运行即可保持同步。
"""

import json
import subprocess
import wave
from pathlib import Path

import numpy as np
from scipy.signal import butter, fftconvolve, lfilter, sosfilt

ROOT = Path(__file__).resolve().parent.parent
OUT_WAV = ROOT / "public" / "audio" / "_bgm.wav"
OUT_MP3 = ROOT / "public" / "audio" / "bgm.mp3"
FFMPEG = ROOT / "node_modules" / "@remotion" / "compositor-win32-x64-msvc" / "ffmpeg.exe"

SR = 44100
SEED = 1930
rng = np.random.default_rng(SEED)

# D 小调五声 / D 宫调五声（MIDI 音高，D3 = 50）
MINOR = [0, 3, 5, 7, 10]  # D F G A C
MAJOR = [0, 2, 4, 7, 9]  # D E F# A B
ROOT_MIDI = 62  # D4

# 每幕情绪：音阶、整体强度、拨弦密度（每拍出音概率）、和声垫用的音阶级数
MOOD = {
    "act1_crisis":         dict(scale=MINOR, level=0.40, density=0.30, chord=[0, 2, 4]),
    "act2a_mao_xunwu":     dict(scale=MINOR, level=0.50, density=0.45, chord=[0, 1, 3]),
    "act2b_xunwu_data":    dict(scale=MAJOR, level=0.60, density=0.70, chord=[0, 2, 3]),
    "act3a_mao_writing":   dict(scale=MINOR, level=0.40, density=0.22, chord=[0, 2, 4]),
    "act3b_quotes":        dict(scale=MINOR, level=0.62, density=0.40, chord=[1, 3, 4]),
    "act4_concept_flow":   dict(scale=MAJOR, level=0.72, density=0.75, chord=[0, 2, 3]),
    "act5a_takeaway_card": dict(scale=MAJOR, level=0.55, density=0.40, chord=[0, 1, 3]),
    "act5b_ending":        dict(scale=MAJOR, level=0.35, density=0.15, chord=[0, 2, 3]),
}
BPM = 72
BEAT = 60 / BPM


def midi_hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def load_timeline():
    js = (
        "import('./src/data/storyboard.ts').then(m=>{const t=m.TIMELINE;"
        "console.log(JSON.stringify({fps:t.fps,total:t.totalFrames,"
        "scenes:t.scenes.map(s=>({id:s.id,start:s.startFrame,dur:s.durationInFrames}))}))})"
    )
    out = subprocess.run(
        ["node", "--no-warnings", "-e", js], cwd=ROOT, capture_output=True, text=True, check=True
    ).stdout
    t = json.loads(out.strip().splitlines()[-1])
    fps = t["fps"]
    scenes = [
        dict(id=s["id"], start=s["start"] / fps, end=(s["start"] + s["dur"]) / fps)
        for s in t["scenes"]
    ]
    return t["total"] / fps, scenes


def envelope(n, attack, release):
    env = np.ones(n)
    a = min(n, int(attack * SR))
    r = min(n - a, int(release * SR))
    if a:
        env[:a] = np.linspace(0, 1, a)
    if r:
        env[n - r:] = np.linspace(1, 0, r)
    return env


def pluck(freq, dur, bright=0.5):
    """Karplus-Strong 拨弦（用 IIR 滤波实现，速度快）。"""
    n = int(dur * SR)
    # 平均低通本身带 0.5 样点延迟，剩余延迟用线性插值补齐小数部分
    D = SR / freq - 0.5
    N = int(D)
    f = D - N
    burst = rng.uniform(-1, 1, N + 2)
    # 激励低通，控制音色亮度
    sos = butter(2, 800 + 5000 * bright, fs=SR, output="sos")
    burst = sosfilt(sos, burst)
    x = np.zeros(n)
    x[: len(burst)] = burst
    g = 0.996  # 衰减
    a = np.zeros(N + 3)
    a[0] = 1
    a[N] = -g * 0.5 * (1 - f)
    a[N + 1] = -g * 0.5
    a[N + 2] = -g * 0.5 * f
    y = lfilter([1.0], a, x)
    y *= envelope(n, 0.002, 0.4)
    peak = np.max(np.abs(y)) or 1
    return y / peak


def pad_tone(freq, n):
    t = np.arange(n) / SR
    vib = 1 + 0.002 * np.sin(2 * np.pi * 0.25 * t)
    s = (
        np.sin(2 * np.pi * freq * vib * t)
        + 0.35 * np.sin(2 * np.pi * 2 * freq * t + 0.3)
        + 0.12 * np.sin(2 * np.pi * 3 * freq * t + 1.1)
    )
    return s


def boom(dur=2.2):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = 46 + 40 * np.exp(-t * 18)
    phase = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(phase) * np.exp(-t * 2.6)
    click = rng.uniform(-1, 1, n) * np.exp(-t * 60)
    click = sosfilt(butter(2, 900, fs=SR, output="sos"), click)
    return body + 0.4 * click


def reverb_ir(seconds=2.8, seed=0):
    r = np.random.default_rng(seed)
    n = int(seconds * SR)
    t = np.arange(n) / SR
    ir = r.normal(0, 1, n) * np.exp(-t * 3.2)
    ir = sosfilt(butter(1, 4500, fs=SR, output="sos"), ir)
    ir[0] = 0
    return ir / np.sqrt(np.sum(ir**2))


def main():
    total, scenes = load_timeline()
    n_total = int((total + 0.1) * SR)
    dry = np.zeros(n_total)
    drone = np.zeros(n_total)
    drums = np.zeros(n_total)

    # 强度包络（各幕之间 1.2s 交叉过渡）
    level = np.zeros(n_total)
    for s in scenes:
        a, b = int(s["start"] * SR), int(min(s["end"], total) * SR)
        level[a:b] = MOOD[s["id"]]["level"]
    # 滑动平均（用累加和实现，O(n)）
    w = int(1.2 * SR)
    c = np.concatenate([[0.0], np.cumsum(np.pad(level, (w // 2, w - w // 2), mode="edge"))])
    level = (c[w:] - c[:-w])[:n_total] / w

    # 低音持续音 D2 + A2
    t = np.arange(n_total) / SR
    lfo = 0.75 + 0.25 * np.sin(2 * np.pi * 0.07 * t)
    drone = (
        np.sin(2 * np.pi * midi_hz(38) * t)
        + 0.6 * np.sin(2 * np.pi * midi_hz(45) * t)
        + 0.25 * np.sin(2 * np.pi * midi_hz(50) * t)
    ) * lfo
    drone = sosfilt(butter(2, 400, fs=SR, output="sos"), drone)

    pad = np.zeros(n_total)
    for s in scenes:
        mood = MOOD[s["id"]]
        scale = mood["scale"]
        a = int(max(0, s["start"] - 0.6) * SR)
        b = int(min(total, s["end"] + 0.6) * SR)
        n = b - a
        env = envelope(n, 1.8, 1.8)
        chord = np.zeros(n)
        for deg in mood["chord"]:
            chord += pad_tone(midi_hz(ROOT_MIDI - 12 + scale[deg]), n)
        pad[a:b] += chord * env / len(mood["chord"])

        # 换幕低鼓（第一幕开头稍弱）
        bm = boom()
        st = int(s["start"] * SR)
        en = min(n_total, st + len(bm))
        drums[st:en] += bm[: en - st] * (0.55 if s["start"] == 0 else 1.0)

        # 拨弦旋律：五声音阶上的随机游走，落在八分音符网格上
        idx = 5  # 从中音区开始
        step = BEAT / 2
        tt = s["start"] + 0.8
        while tt < s["end"] - 1.0:
            if rng.random() < mood["density"]:
                idx = int(np.clip(idx + rng.choice([-2, -1, -1, 0, 1, 1, 2]), 0, 11))
                octave, deg = divmod(idx, 5)
                m = ROOT_MIDI - 12 + 12 * octave + scale[deg]
                dur = 2.8 if rng.random() < 0.3 else 1.6
                note = pluck(midi_hz(m), dur, bright=0.35 + 0.4 * mood["level"])
                vel = 0.55 + 0.35 * rng.random()
                st = int((tt + rng.normal(0, 0.008)) * SR)
                en = min(n_total, st + len(note))
                dry[st:en] += note[: en - st] * vel
                # 偶尔加一个高八度装饰音（古筝"花指"感）
                if rng.random() < 0.15 and m + 12 < 90:
                    orn = pluck(midi_hz(m + 12), 1.0, bright=0.6) * vel * 0.4
                    st2 = st + int(0.09 * SR)
                    en2 = min(n_total, st2 + len(orn))
                    dry[st2:en2] += orn[: en2 - st2]
            tt += step

    # 结尾长音：D 宫调主和弦
    end_t = scenes[-1]["start"] + 0.5
    for m in (ROOT_MIDI - 12, ROOT_MIDI - 5, ROOT_MIDI):
        note = pluck(midi_hz(m), 5.0, bright=0.3)
        st = int(end_t * SR)
        en = min(n_total, st + len(note))
        dry[st:en] += note[: en - st] * 0.6

    # 混音
    music = 0.22 * dry * (0.6 + 0.6 * level) + 0.16 * pad * level + 0.30 * drone * (0.4 + level)
    drums_mix = 0.55 * drums

    # 立体声混响
    irL, irR = reverb_ir(seed=1), reverb_ir(seed=2)
    wetL = fftconvolve(music + 0.3 * drums_mix, irL)[:n_total]
    wetR = fftconvolve(music + 0.3 * drums_mix, irR)[:n_total]
    left = music + drums_mix + 0.45 * wetL
    right = music + drums_mix + 0.45 * wetR
    stereo = np.stack([left, right], axis=1)

    # 淡入淡出 + 归一化
    fade = envelope(n_total, 1.5, 4.0)
    stereo *= fade[:, None]
    stereo /= np.max(np.abs(stereo)) / 0.89

    OUT_WAV.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(OUT_WAV), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((stereo * 32767).astype(np.int16).tobytes())

    subprocess.run(
        [str(FFMPEG), "-y", "-v", "error", "-i", str(OUT_WAV), "-b:a", "192k", str(OUT_MP3)],
        check=True,
    )
    OUT_WAV.unlink()
    print(f"BGM: {OUT_MP3}  ({total:.1f}s, {len(scenes)} scenes)")


if __name__ == "__main__":
    main()
