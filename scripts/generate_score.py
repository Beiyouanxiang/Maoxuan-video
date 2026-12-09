#!/usr/bin/env python3
"""
《反对本本主义》钢琴配乐 —— 按 Morris 系列的方法生成（见 D:/ClaudeCode-Project/MorrisExperence/制作方法/README.md）

  · 只有一种乐器：加法合成的钢琴（scripts/piano_synth.py，原样复制自 Morris kit）
  · 先定画面：从 src/data/storyboard.ts 读每一幕 / 每个 beat 的起始秒
  · 每一幕写一行配乐，换幕就换和弦进行与织体；标题页落一个 hit 大和弦，留出“呼吸”
  · 片头 / 片尾是本系列（毛选笔记）自己的主题：72 BPM，D 小调五声音阶旋律，落在 F 大调

用法：python scripts/generate_score.py   → public/audio/score.mp3
"""
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))
from piano_synth import Score, Mel, chord  # noqa: E402

FFMPEG = ROOT / "node_modules" / "@remotion" / "compositor-win32-x64-msvc" / "ffmpeg.exe"
OUT_WAV = ROOT / "public" / "audio" / "score.wav"
OUT_MP3 = ROOT / "public" / "audio" / "score.mp3"


def load_timeline():
    js = (
        "import('./src/data/storyboard.ts').then(m=>{const t=m.TIMELINE;"
        "console.log(JSON.stringify({fps:t.fps,total:t.totalFrames,"
        "scenes:t.scenes.map(s=>({id:s.id,start:s.startFrame,beats:s.beats.map(b=>b.startFrame)}))}))})"
    )
    out = subprocess.run(["node", "--no-warnings", "-e", js], cwd=ROOT,
                         capture_output=True, text=True, check=True).stdout
    t = json.loads(out.strip().splitlines()[-1])
    fps = t["fps"]
    S = {s["id"]: s["start"] / fps for s in t["scenes"]}
    B = {s["id"]: [(s["start"] + b) / fps for b in s["beats"]] for s in t["scenes"]}
    return t["total"] / fps, S, B


# ───────────── 系列主题「毛选笔记」─────────────
# 72 BPM；旋律只用 D F G A C（五声音阶），和声 Dm – Bb – F – C，每个和弦 4 拍
TB = 60 / 72.0
T_MEL = [(0, 81, 1.5), (1.5, 79, 0.5), (2, 77, 1), (3, 74, 1),               # A5 G5 F5 D5   (Dm)
         (4, 77, 1.5), (5.5, 74, 0.5), (6, 72, 1), (7, 74, 1),               # F5 D5 C5 D5   (Bb)
         (8, 72, 1.5), (9.5, 69, 0.5), (10, 72, 1), (11, 77, 0.5), (11.5, 79, 0.5)]  # C5 A4 C5 F5 G5 (F)
T_END_OPEN = [(12, 79, 2.5), (14.5, 77, 0.5), (15, 79, 1.5)]                # 片头：停在 G（C 和弦上，悬着）
T_END_CLOSE = [(12, 76, 1), (13, 79, 1), (14, 77, 4)]                       # 片尾：E-G-F，落到 F
T_HARM = [('Dm', 0), ('Bb', 4), ('F', 8), ('C', 12)]

HIT = {  # 跨三四个八度的大和弦（Morris 的 voicing）
    'F': [41, 53, 60, 65, 69, 72, 77],
    'C': [36, 48, 55, 64, 67, 72, 76],
    'G': [43, 55, 62, 67, 71, 74, 79],
    'Dm': [38, 50, 57, 62, 65, 69, 74],
    'Am': [33, 45, 52, 57, 60, 64, 69],
}


def theme_notes(t0, close=False, vel=0.6):
    out = []
    for b, m, d in T_MEL + (T_END_CLOSE if close else T_END_OPEN):
        out.append((t0 + b * TB, m, d * TB * 1.1, vel))
        if close:
            out.append((t0 + b * TB + 0.01, m - 12, d * TB, vel * 0.35))
    for name, b0 in T_HARM:
        root, iv = chord(name)
        tones = [root - 12, root + iv[2], root + 12, root + 12 + iv[1]]
        span = 2 if (close and name == 'C') else 4
        for k in range(span * 2):
            out.append((t0 + (b0 + k * 0.5) * TB, tones[k % 4], TB * 1.6, 0.34 if k else 0.42))
    if close:  # 终止 F 大和弦 + 高音 A6 余韵
        for j, m in enumerate([41, 53, 60, 65, 69, 72, 77, 84]):
            out.append((t0 + 14 * TB + j * 0.045, m, 6.5, 0.5 if m < 70 else 0.38))
        out.append((t0 + 17.5 * TB, 93, 3.0, 0.2))
    return out


def compose(total, S, B):
    sc = Score(total)

    # 片头主题从 0.6 s 开始（标题页 + 第一幕标题页），约 14.3 s 交给叙事
    open_end = 0.6 + 16.5 * TB

    # 第一幕 · 本本主义的危机：D 小调，四分型，偏沉
    sc.arp_section(open_end, S['ch2'], ['Dm', 'Bb', 'Gm', 'A'], 3.3, pattern='quarter', vel=0.38, seed=301)

    # 第二幕 · 寻乌：转 F 大调，温暖叙述 → 集市账本：C 大调，明亮推进
    sc.hit(S['ch2'], HIT['F'], v=0.45)
    sc.arp_section(S['act2a_mao_xunwu'], S['act2b_xunwu_data'], ['F', 'C', 'Dm', 'Bb'], 3.2,
                   vel=0.38, mel=Mel(72, 84, 77), mel_vel=0.44, seed=302)
    sc.arp_section(S['act2b_xunwu_data'], S['ch3'], ['C', 'G', 'Am', 'F'], 3.0,
                   vel=0.40, mel=Mel(72, 84, 76), mel_vel=0.46, seed=303)

    # 第三幕 · 油灯下的短文：沉思长和弦 → 金句：hit 后进入有旋律的 F 大调
    sc.hit(S['ch3'], HIT['Dm'], v=0.45)
    sc.think(S['act3a_mao_writing'], S['act3b_quotes'], ['Dm', 'Bb', 'F', 'C'], 4.6, vel=0.28)
    q = B['act3b_quotes']
    sc.hit(q[0], HIT['F'], v=0.52)                     # 「没有调查，就没有发言权」
    sc.arp_section(q[1], S['ch4'], ['F', 'C', 'Dm', 'Bb'], 3.2,
                   vel=0.40, mel=Mel(72, 84, 77), mel_vel=0.48, seed=304)

    # 第四幕 · 从“实事”到“是”：G 大调，开阔向前；「实事求是」落 C 大和弦
    sc.hit(S['ch4'], HIT['C'], v=0.42)
    a4 = B['act4_concept_flow']
    sc.arp_section(a4[0], a4[3], ['G', 'D', 'Em', 'C'], 3.0,
                   vel=0.38, mel=Mel(67, 79, 71), mel_vel=0.44, seed=305)
    sc.hit(a4[3], HIT['C'], v=0.5)
    sc.think(a4[3] + 2.6, S['ch5'], ['Am', 'F'], 3.0, vel=0.24)

    # 第五幕 · 今天依然管用：F 大调，稀疏一点；最后一条心得起接片尾主题
    sc.hit(S['ch5'], HIT['F'], v=0.42)
    a5 = B['act5a_takeaway_card']
    close_start = a5[3]
    sc.arp_section(S['act5a_takeaway_card'], close_start, ['F', 'C', 'Dm', 'Bb'], 3.4,
                   vel=0.34, mel=Mel(69, 81, 72), mel_vel=0.42, seed=306, dens=0.8)

    # 主题：删掉落在主题时段里的叙事音符，再放主题
    sc.notes = [n for n in sc.notes if open_end - 0.05 <= n[0] < close_start]
    sc.notes += theme_notes(0.6, False) + theme_notes(close_start, True)
    return sc


def main():
    total, S, B = load_timeline()
    sc = compose(total, S, B)
    OUT_WAV.parent.mkdir(parents=True, exist_ok=True)
    n, uniq = sc.render(str(OUT_WAV))
    # 成片响度：Morris 做法 loudnorm I=-18
    subprocess.run([str(FFMPEG), "-y", "-v", "error", "-i", str(OUT_WAV),
                    "-af", "loudnorm=I=-18:TP=-1.5:LRA=11", "-ar", "48000",
                    "-b:a", "192k", str(OUT_MP3)], check=True)
    OUT_WAV.unlink()
    print(f"score: {OUT_MP3}  {total:.1f}s  notes={n} unique={uniq}")


if __name__ == "__main__":
    main()
