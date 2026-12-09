#!/usr/bin/env python3
"""
《星星之火，可以燎原》钢琴配乐 —— 延续「毛选笔记」系列 Morris 钢琴主题与和声手法。
用法：D:\Anaconda3\envs\mvstudio\python.exe scripts\generate_score_ep2.py → public/audio/ep2_score.mp3
"""
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))
from piano_synth import Score, Mel  # noqa: E402
from generate_score import TB, HIT, theme_notes  # noqa: E402

CONDA_BIN = Path(sys.executable).resolve().parent / "Library" / "bin"
FFMPEG = CONDA_BIN / "ffmpeg.exe"
if not FFMPEG.exists():
    FFMPEG = ROOT / "node_modules" / "@remotion" / "compositor-win32-x64-msvc" / "ffmpeg.exe"

OUT_WAV = ROOT / "public" / "audio" / "ep2_score.wav"
OUT_MP3 = ROOT / "public" / "audio" / "ep2_score.mp3"


def load_timeline():
    js = (
        "import('./src/data/ep2_storyboard.ts').then(m=>{const t=m.EP2_TIMELINE;"
        "console.log(JSON.stringify({fps:t.fps,total:t.totalFrames,"
        "scenes:t.scenes.map(s=>({id:s.id,start:s.startFrame,beats:s.beats.map(b=>b.startFrame)}))}))})"
    )
    out = subprocess.run(
        ["node", "--no-warnings", "-e", js],
        cwd=ROOT,
        capture_output=True,
        text=True,
        check=True,
    ).stdout
    t = json.loads(out.strip().splitlines()[-1])
    fps = t["fps"]
    S = {s["id"]: s["start"] / fps for s in t["scenes"]}
    B = {s["id"]: [(s["start"] + b) / fps for b in s["beats"]] for s in t["scenes"]}
    return t["total"] / fps, S, B


def compose(total, S, B):
    sc = Score(total)

    open_end = 0.6 + 16.5 * TB

    # 第一幕 · 绝境发问：D 小调四分型，寒冬沉重感
    sc.arp_section(open_end, S["ch2"], ["Dm", "Bb", "Gm", "A"], 3.3, pattern="quarter", vel=0.38, seed=401)

    # 第二幕 · 古田寒夜阅信：沉思长和弦
    sc.hit(S["ch2"], HIT["Dm"], v=0.45)
    sc.think(S["ep2_act2_mao_letter"], S["ch3"], ["Dm", "Bb", "F", "C"], 4.4, vel=0.30)

    # 第三幕 · 满地干柴：转 F 大调推进 → 波浪推进：C 大调明亮展开
    sc.hit(S["ch3"], HIT["F"], v=0.48)
    sc.arp_section(
        S["ep2_act3a_dry_wood"],
        S["ep2_act3b_expansion"],
        ["F", "C", "Dm", "Bb"],
        3.1,
        vel=0.40,
        mel=Mel(72, 84, 77),
        mel_vel=0.46,
        seed=402,
    )
    sc.arp_section(
        S["ep2_act3b_expansion"],
        S["ch4"],
        ["C", "G", "Am", "F"],
        2.9,
        vel=0.42,
        mel=Mel(72, 84, 76),
        mel_vel=0.48,
        seed=403,
    )

    # 第四幕 · 现象 vs 本质：G 大调清晰推演，燎原落 C 大和弦
    sc.hit(S["ch4"], HIT["C"], v=0.44)
    a4 = B["ep2_act4_essence"]
    sc.arp_section(
        a4[0],
        a4[2],
        ["G", "D", "Em", "C"],
        3.0,
        vel=0.38,
        mel=Mel(67, 79, 71),
        mel_vel=0.44,
        seed=404,
    )
    sc.hit(a4[2], HIT["C"], v=0.52)
    sc.think(a4[2] + 2.4, S["ch5"], ["Am", "F"], 3.0, vel=0.26)

    # 第五幕 · 学习心得卡 + 破晓尾声：F 大调，最后一条心得起接系列片尾主题
    sc.hit(S["ch5"], HIT["F"], v=0.44)
    a5 = B["ep2_act5a_takeaway"]
    close_start = a5[3]
    sc.arp_section(
        S["ep2_act5a_takeaway"],
        close_start,
        ["F", "C", "Dm", "Bb"],
        3.4,
        vel=0.34,
        mel=Mel(69, 81, 72),
        mel_vel=0.42,
        seed=405,
        dens=0.8,
    )

    sc.notes = [n for n in sc.notes if open_end - 0.05 <= n[0] < close_start]
    sc.notes += theme_notes(0.6, False) + theme_notes(close_start, True)
    return sc


def main():
    total, S, B = load_timeline()
    print(f"EP2 total duration: {total:.2f}s ({len(S)} scenes)")
    sc = compose(total, S, B)
    sc.render(str(OUT_WAV))
    subprocess.run(
        [
            str(FFMPEG),
            "-y",
            "-i",
            str(OUT_WAV),
            "-af",
            "loudnorm=I=-18:TP=-1.5:LRA=11",
            "-c:a",
            "libmp3lame",
            "-b:a",
            "192k",
            str(OUT_MP3),
        ],
        capture_output=True,
        check=True,
    )
    if OUT_WAV.exists():
        OUT_WAV.unlink()
    print(f"Generated EP2 piano score: {OUT_MP3}")


if __name__ == "__main__":
    main()
