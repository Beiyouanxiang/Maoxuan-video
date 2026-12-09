"""
synth.py — 《张忠谋自传 · 影像版》配乐合成库（可复用精简版）

和原项目 ep3/music3.py + score/theme.py 的算法逐行一致，只做了两件事：
  1. 把“全局 NOTES 列表 + exec(theme.py)”改成一个 Score 对象；
  2. 输出路径、总时长改成参数。
同样的段落参数、同样的 seed，生成的音符与原片完全相同（钢琴的随机相位用 rng(1)，也一样）。

整个配乐只有一种乐器：用加法合成做出来的钢琴。没有采样、没有 MIDI、没有弦乐。
依赖：numpy、scipy。
"""
import random, wave
import numpy as np
from scipy.signal import oaconvolve, butter, sosfilt

SR = 44100

# ───────────── 和弦 ─────────────
# 根音放在 C3 附近（MIDI 48）；A、Bb、B 放在下面一个八度（45–47），让低音区更集中
Q = {'M': [0, 4, 7], 'm': [0, 3, 7], 'M7': [0, 4, 7, 11], 'm7': [0, 3, 7, 10], 'sus': [0, 5, 7], '7': [0, 4, 7, 10]}
NN = {'C': 48, 'D': 50, 'E': 52, 'F': 53, 'G': 55, 'A': 45, 'Bb': 46, 'B': 47}

def chord(name):
    """'Am' → (45, [0,3,7])；'CM7' → (48, [0,4,7,11])；'Gsus' → (55, [0,5,7])"""
    for q in ('M7', 'm7', 'sus', 'm', '7'):
        if name.endswith(q) and name[:-len(q)] in NN: return NN[name[:-len(q)]], Q[q]
    return NN[name], Q['M']

class Mel:
    """右手旋律：每次从当前和弦音里挑一个离上一个音最近的（加一点随机），限制在 [lo, hi]。"""
    def __init__(self, lo, hi, start): self.lo, self.hi, self.prev = lo, hi, start
    def pick(self, root, iv, r):
        cands = [root + i + 12 * k for k in range(1, 5) for i in iv if self.lo <= root + i + 12 * k <= self.hi]
        cands.sort(key=lambda m: abs(m - self.prev) + r.random() * 3)
        self.prev = cands[0]; return self.prev

# ───────────── 系列主题（片头 / 片尾）─────────────
TB = 60 / 72.0                    # 72 BPM，一拍 0.833 s
T_MEL = [(0, 76, 1.5), (1.5, 74, 0.5), (2, 72, 1), (3, 67, 1),            # E5 D5 C5 G4
         (4, 69, 1.5), (5.5, 72, 0.5), (6, 76, 1), (7, 74, 1),            # A4 C5 E5 D5
         (8, 72, 1.5), (9.5, 69, 0.5), (10, 77, 1), (11, 76, 0.5), (11.5, 74, 0.5)]  # C5 A4 F5 E5 D5
T_END_OPEN = [(12, 74, 2.5), (14.5, 76, 0.5), (15, 74, 1.5)]             # 片头：停在 D（半终止，悬着）
T_END_CLOSE = [(12, 74, 1), (13, 71, 1), (14, 72, 4)]                    # 片尾：D-B-C（完全终止）
T_HARM = [('C', 0), ('Am', 4), ('F', 8), ('G', 12)]                      # 每个和弦 4 拍

class Score:
    def __init__(self, total):
        self.total = total
        self.notes = []           # (start_sec, midi, dur_sec, vel 0–1)

    def add(self, t, m, d, v): self.notes.append((t, m, d, v))

    # ── 三种织体 ──
    def arp_section(self, t0, t1, prog, bar, pattern='eighth', vel=0.45, mel=None, mel_vel=0.55, mel_prob=0.8, low=0, seed=0, dens=1.0):
        """叙事段落的主力织体。prog=和弦序列（循环使用），bar=每个和弦多少秒。
        pattern: 'eighth' 每和弦 8 个音的分解和弦（最常用）；'quarter' 4 个音，较沉；'block' 柱式和弦+3 个点缀。
        low=-12 整体降一个八度（沉重段落）；dens<1 随机省略部分分解音（更稀疏、更安静）。"""
        r = random.Random(seed); t = t0; i = 0
        while t < t1 - 0.3:
            root, iv = chord(prog[i % len(prog)]); root += low
            tones = [root - 12, root + iv[2], root + 12, root + 12 + iv[1], root + 12 + iv[2], root + 12 + iv[1], root + 12, root + iv[2]]
            if pattern == 'eighth':
                step = bar / 8
                for k, m in enumerate(tones):
                    if t + k * step >= t1: break
                    if k > 0 and r.random() > dens: continue
                    self.add(t + k * step + r.uniform(-0.008, 0.008), m, step * 3.2, vel * (1.15 if k == 0 else 0.85) * r.uniform(0.9, 1.05))
            elif pattern == 'quarter':
                step = bar / 4
                for k, m in enumerate([tones[0], tones[1], tones[3], tones[2]]):
                    if t + k * step < t1: self.add(t + k * step, m, step * 2.5, vel * (1.15 if k == 0 else 0.8))
            elif pattern == 'block':
                self.add(t, root - 12, bar * 1.1, vel * 1.1)
                for j, m in enumerate([root + iv[1] + 12, root + iv[2] + 12, root + 24]):
                    self.add(t + 0.02 * j, m, bar * 0.95, vel * 0.75)
                step = bar / 8
                for k in (3, 5, 7):
                    self.add(t + k * step, tones[k], step * 2.5, vel * 0.6)
            if mel is not None:
                if r.random() < mel_prob:
                    self.add(t + r.choice([0, 0, bar / 8]), mel.pick(root - low, iv, r), bar * 0.45, mel_vel * r.uniform(0.9, 1.05))
                if r.random() < mel_prob * 0.75:
                    self.add(t + bar / 2, mel.pick(root - low, iv, r), bar * 0.42, mel_vel * 0.85 * r.uniform(0.9, 1.05))
            t += bar; i += 1

    def think(self, t0, t1, prog, bar, vel=0.3):
        """心法卡用的“沉思”织体：每个和弦一记长音（低音 + 三个和弦音，40ms 琶音式错开）。"""
        t = t0; i = 0
        while t < t1 - 0.5:
            root, iv = chord(prog[i % len(prog)])
            self.add(t, root - 12, bar * 1.2, vel)
            for j, m in enumerate([root + iv[1], root + iv[2], root + 12]): self.add(t + 0.04 * j, m, bar * 1.1, vel * 0.7)
            t += bar; i += 1

    def hit(self, t, notes, v=0.55):
        """卡点重音：一个跨 3–4 个八度的大和弦，音与音错开 30ms，持续 4.5 s。用在心法卡出现的那一帧。"""
        for j, m in enumerate(notes): self.add(t + j * 0.03, m, 4.5, v if m < 66 else v * 0.85)

    # ── 系列主题 ──
    def theme_notes(self, t0, close=False, vel=0.6):
        out = []
        mel = T_MEL + (T_END_CLOSE if close else T_END_OPEN)
        for b, m, d in mel:
            out.append((t0 + b * TB, m, d * TB * 1.1, vel))
            if close: out.append((t0 + b * TB + 0.01, m - 12, d * TB, vel * 0.35))      # 片尾：低八度重叠
        for name, b0 in T_HARM:
            root, iv = chord(name)
            tones = [root - 12, root + iv[2], root + 12, root + 12 + iv[1]]
            span = 4 if not (close and name == 'G') else 2
            for k in range(span * 2):                                                  # 八分音符分解
                out.append((t0 + (b0 + k * 0.5) * TB, tones[k % 4], TB * 1.6, 0.34 if k else 0.42))
        if close:   # 终止 C 大和弦（8 个音，45ms 错开）+ 高音 E6 余韵
            for j, m in enumerate([36, 48, 55, 60, 64, 67, 72, 79]):
                out.append((t0 + 14 * TB + j * 0.045, m, 6.5, 0.5 if m < 70 else 0.38))
            out.append((t0 + 17.5 * TB, 88, 3.0, 0.22))
        return out

    def apply_theme(self, open_end=14.2):
        """片头 0.6–14.2 s、片尾最后 16.5 s 换成系列主题；落在这两段里的叙事音符删掉。"""
        close_start = self.total - 16.5
        self.notes = [n for n in self.notes if open_end <= n[0] < close_start]
        self.notes += self.theme_notes(0.6, False) + self.theme_notes(close_start, True)

    # ── 合成与混音 ──
    def render(self, out_wav):
        rng = np.random.default_rng(1)
        TOTAL = self.total

        def piano(m, dur, vel):
            f = 440.0 * 2 ** ((m - 69) / 12)
            ring = min(dur + 1.6, 9.0)                       # 松键后再响 1.6 s，最长 9 s
            n = int(ring * SR); t = np.arange(n) / SR
            out = np.zeros(n)
            B = 0.00025 * (f / 261.6) ** 0.5                 # 弦的非谐性（泛音略高于整数倍）
            ts = 3.8 * (261.6 / f) ** 0.55 + 0.6             # 衰减时间：低音长、高音短（C4≈4.4 s）
            nmax = max(2, min(14, int(9000 / f)))            # 泛音数：最多 14，且不超过 9 kHz
            bright = 0.6 + 0.8 * vel                         # 力度越大，高次泛音越亮
            for k in range(1, nmax + 1):
                fk = f * k * np.sqrt(1 + B * k * k)
                amp = (1.0 / k) ** (2.0 - bright) * (abs(np.sin(np.pi * k * 0.13)) + 0.15)   # 击弦点在弦长 13% 处
                tk = ts / (1 + 0.45 * (k - 1))
                env = 0.55 * np.exp(-t / (tk * 0.18)) + 0.45 * np.exp(-t / tk)              # 双段衰减：快“叮”+慢余音
                ph = rng.uniform(0, 2 * np.pi)
                out += amp * env * (np.sin(2 * np.pi * fk * 1.00035 * t + ph) + np.sin(2 * np.pi * fk * 0.99965 * t + ph * 1.3))  # 两根弦 ±0.035% 失谐
            out *= 1 - np.exp(-t / 0.0025)                    # 2.5 ms 起音
            out *= np.where(t > dur, np.exp(-(t - dur) / 0.45), 1.0)   # 松键：0.45 s 指数衰减
            nb = int(0.012 * SR)                              # 12 ms 击弦噪声
            out[:nb] += rng.standard_normal(nb) * np.exp(-np.arange(nb) / (0.003 * SR)) * 0.08 * vel
            return out * vel * 0.18

        N = int((TOTAL + 1) * SR)
        L = np.zeros(N); R = np.zeros(N)
        cache = {}
        for (st, m, d, v) in self.notes:
            if st >= TOTAL: continue
            key = (m, round(d, 1), round(v, 2))
            if key not in cache: cache[key] = piano(m, d, v)
            s = cache[key]; i0 = int(st * SR); i1 = min(N, i0 + len(s))
            pan = np.clip((m - 60) / 50, -0.5, 0.5)           # 按音高声像：低音偏左、高音偏右（像坐在琴前）
            L[i0:i1] += s[:i1 - i0] * (0.5 - pan * 0.5 + 0.25)
            R[i0:i1] += s[:i1 - i0] * (0.5 + pan * 0.5 + 0.25)

        sos = butter(2, 7000, 'low', fs=SR, output='sos')    # 二阶 7 kHz 低通：去掉合成的“数码感”
        L, R = sosfilt(sos, L), sosfilt(sos, R)

        def ir(seed):                                        # 合成混响脉冲：2.8 s 白噪声，τ=0.75 s 指数衰减
            g = np.random.default_rng(seed); n = int(2.8 * SR); t = np.arange(n) / SR
            x = g.standard_normal(n) * np.exp(-t / 0.75)
            x = sosfilt(butter(1, 3500, 'low', fs=SR, output='sos'), x)   # 混响尾巴 3.5 kHz 低通，更暖
            x[:int(0.018 * SR)] = 0                                        # 18 ms 预延迟
            return x / np.sqrt(np.sum(x ** 2))
        wl, wr = oaconvolve(L, ir(11))[:N], oaconvolve(R, ir(12))[:N]     # 左右用不同脉冲 → 立体声宽度
        L2, R2 = L * 0.8 + wl * 0.42, R * 0.8 + wr * 0.42                 # 干 0.8 / 湿 0.42
        mix = np.stack([L2, R2], 1)[:int(TOTAL * SR)]
        nfo = int(4.0 * SR); mix[-nfo:] *= np.linspace(1, 0, nfo)[:, None] ** 1.5   # 最后 4 s 淡出
        mix *= 0.7 / np.max(np.abs(mix))                                  # 峰值归一化到 0.7（约 −3.1 dBFS）
        pcm = (mix * 32767).astype(np.int16)
        with wave.open(out_wav, 'wb') as w:
            w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
        return len(self.notes), len(cache)
