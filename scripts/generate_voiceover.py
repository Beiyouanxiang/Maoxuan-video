import asyncio
import json
import shutil
import subprocess
import sys
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
CONDA_BIN = Path(sys.executable).resolve().parent / "Library" / "bin"
FFMPEG = str(CONDA_BIN / "ffmpeg.exe") if (CONDA_BIN / "ffmpeg.exe").exists() else (shutil.which("ffmpeg") or "ffmpeg")
FFPROBE = str(CONDA_BIN / "ffprobe.exe") if (CONDA_BIN / "ffprobe.exe").exists() else (shutil.which("ffprobe") or "ffprobe")
AUDIO_DIR = ROOT / "public" / "audio"
DATA_DIR = ROOT / "src" / "data"
AUDIO_DIR.mkdir(parents=True, exist_ok=True)
DATA_DIR.mkdir(parents=True, exist_ok=True)

FPS = 30
VOICE = "zh-CN-YunjianNeural"  # 沉稳纪录片男声
RATE = "-4%"  # 略微放缓语速，更有历史纪录片质感

# 五幕分镜旁白配置（每条字幕独立生成音频再拼接，确保毫秒级精准对齐）
SCENES = [
    {
        "id": "act1_crisis",
        "act": "第一幕",
        "title": "1930 · 本本主义危机",
        "image": "images/shot1_dogmatism.jpg",
        "post_pause": 0.9,
        "lines": [
            "1930年春天，赣南闽西的群山之间，红四军刚在古田会议确立了建党建军原则，却立刻撞上了一堵看不见的墙。",
            "当时，党内和红军里流行一种风气：不少干部把苏联的城市暴动经验、把上级发来的文件当成金科玉律——以为上了书的就是对的。",
            "可他们根本不了解中国农村的真实账本。土地怎么分、集市上的小商贩该不该没收，全凭书本一刀切，搞得集市冷清、群众疏离，革命屡屡碰壁。",
        ],
    },
    {
        "id": "act2a_mao_xunwu",
        "act": "第二幕",
        "title": "寻乌县城的“小学生”",
        "image": "images/shot_mao_xunwu.jpg",
        "post_pause": 0.7,
        "lines": [
            "1930年5月，红四军进驻江西寻乌县城。37岁的毛泽东没有关在屋里拍脑袋写决议。",
            "他花了十几天时间，把县城里最普通的十一个人——老秀才、杂货店伙计、手工业者、穷苦农民和当地干部——请到一张木桌旁，自称小学生，像记流水账一样把整座县城拆解到底。",
        ],
    },
    {
        "id": "act2b_xunwu_data",
        "act": "第二幕",
        "title": "《寻乌调查》一线账本",
        "image": "images/shot2_xunwu_survey.jpg",
        "post_pause": 0.9,
        "lines": [
            "城里有五家盐店，一年卖十万块银元；市面上流通着一百三十一种洋货；连豆腐干一角钱买几块、小商贩和大地主究竟有什么区别，全都一笔一笔记了下来。",
            "这份八万多字的《寻乌调查》，直接纠正了当时对中小工商业者一刀切的错误政策。",
        ],
    },
    {
        "id": "act3a_mao_writing",
        "act": "第三幕",
        "title": "油灯下起草《反对本本主义》",
        "image": "images/shot_mao_writing.jpg",
        "post_pause": 0.7,
        "lines": [
            "正是在这本带着泥土味的社会账本之上，毛泽东连夜写下了一篇里程碑式的短文——后来收进《毛泽东选集》的《反对本本主义》。",
        ],
    },
    {
        "id": "act3b_quotes",
        "act": "第三幕",
        "title": "原文核心精要",
        "image": "images/shot3_investigation.jpg",
        "post_pause": 1.0,
        "lines": [
            "文章开篇第一句就振聋发聩：没有调查，就没有发言权。",
            "在他看来，调研绝不是走过场。原文里有个极妙的比方：调查就像十月怀胎，解决问题就像一朝分娩。调查就是解决问题。",
            "离开实际调查，就会产生唯心的工作指导，结果不是机会主义，就是盲动主义。",
            "马克思主义的本本当然要学，但必须同中国的实际情况相结合——中国革命斗争的胜利，要靠中国同志了解中国情况。",
        ],
    },
    {
        "id": "act4_concept_flow",
        "act": "第四幕",
        "title": "方法论可视化 · 实事求是",
        "image": None,
        "post_pause": 1.0,
        "lines": [
            "把这套思想拆开看，其实是一套极其硬核的认知流程：",
            "先沉到一线收集真实的“实事”，再通过系统调查去伪存真地“求”，最终才能提炼出指导行动的“是”。",
            "十年后，这套从寻乌泥土里长出来的方法论，在延安凝练成了四个字——实事求是。",
        ],
    },
    {
        "id": "act5a_takeaway_card",
        "act": "第五幕",
        "title": "一页总结 · 学习心得",
        "image": None,
        "post_pause": 3.0,  # 留白3秒方便观众阅读和截图收藏
        "lines": [
            "隔着近百年再读《反对本本主义》，它教给我们的不只是历史，而是三条今天依然管用的底层心法：",
            "第一，警惕现代版的本本主义——再权威的框架、再漂亮的方案，没有一手验证都别盲信；",
            "第二，把调研当成解题本身——真正的答案不在汇报材料里，而在一线细节里；",
            "第三，永远结合自己的真实处境做判断，脱离土壤照搬标准答案，往往水土不服。",
        ],
    },
    {
        "id": "act5b_ending",
        "act": "尾声",
        "title": "迈开你的两脚",
        "image": "images/shot5_yanan_lamp.jpg",
        "post_pause": 2.5,
        "lines": [
            "下一次面对难题，别急着翻标准答案——先迈开双脚，去现场看看。",
        ],
    },
]


def get_duration(audio_path: Path) -> float:
    cmd = [
        FFPROBE,
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        str(audio_path),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, check=True)
    return float(res.stdout.strip())


def make_silence(duration_sec: float, out_path: Path):
    cmd = [
        FFMPEG,
        "-y",
        "-f",
        "lavfi",
        "-i",
        "anullsrc=r=24000:cl=mono",
        "-t",
        f"{duration_sec:.3f}",
        "-q:a",
        "9",
        "-acodec",
        "libmp3lame",
        str(out_path),
    ]
    subprocess.run(cmd, capture_output=True, check=True)


async def synth_line(text: str, out_path: Path):
    communicate = edge_tts.Communicate(text, voice=VOICE, rate=RATE)
    await communicate.save(str(out_path))


async def main():
    tmp_dir = AUDIO_DIR / "_segments"
    tmp_dir.mkdir(parents=True, exist_ok=True)

    concat_files = []
    timeline_scenes = []
    subtitles = []

    current_time = 0.0
    intro_silence = 0.6
    intro_file = tmp_dir / "00_intro_silence.mp3"
    make_silence(intro_silence, intro_file)
    concat_files.append(intro_file)
    current_time += intro_silence

    line_gap = 0.28  # 同幕句间自然气口
    gap_file = tmp_dir / "gap_line.mp3"
    make_silence(line_gap, gap_file)

    for s_idx, scene in enumerate(SCENES):
        scene_start = current_time
        scene_subtitles = []

        for l_idx, text in enumerate(scene["lines"]):
            seg_path = tmp_dir / f"{s_idx:02d}_{l_idx:02d}_{scene['id']}.mp3"
            print(f"[{scene['id']}] Synthesizing line {l_idx + 1}/{len(scene['lines'])}...")
            await synth_line(text, seg_path)
            dur = get_duration(seg_path)

            sub = {
                "sceneId": scene["id"],
                "lineIndex": l_idx,
                "text": text,
                "startSec": round(current_time, 3),
                "endSec": round(current_time + dur, 3),
                "startFrame": round(current_time * FPS),
                "endFrame": round((current_time + dur) * FPS),
            }
            subtitles.append(sub)
            scene_subtitles.append(sub)

            concat_files.append(seg_path)
            current_time += dur

            if l_idx < len(scene["lines"]) - 1:
                concat_files.append(gap_file)
                current_time += line_gap

        post_pause = scene["post_pause"]
        pause_file = tmp_dir / f"{s_idx:02d}_post_pause.mp3"
        make_silence(post_pause, pause_file)
        concat_files.append(pause_file)
        current_time += post_pause

        scene_end = current_time
        start_frame = round(scene_start * FPS)
        end_frame = round(scene_end * FPS)
        timeline_scenes.append(
            {
                "id": scene["id"],
                "act": scene["act"],
                "title": scene["title"],
                "image": scene["image"],
                "startSec": round(scene_start, 3),
                "endSec": round(scene_end, 3),
                "durationSec": round(scene_end - scene_start, 3),
                "startFrame": start_frame,
                "durationInFrames": max(1, end_frame - start_frame),
                "lineCount": len(scene["lines"]),
            }
        )

    # Concatenate all segments into one master narration mp3
    concat_list_path = tmp_dir / "concat.txt"
    with open(concat_list_path, "w", encoding="utf-8") as f:
        for p in concat_files:
            escaped = str(p).replace("\\", "/")
            f.write(f"file '{escaped}'\n")

    master_audio = AUDIO_DIR / "narration_full.mp3"
    subprocess.run(
        [
            FFMPEG,
            "-y",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(concat_list_path),
            "-c:a",
            "libmp3lame",
            "-b:a",
            "192k",
            "-ar",
            "44100",
            str(master_audio),
        ],
        capture_output=True,
        check=True,
    )

    total_duration = get_duration(master_audio)
    total_frames = round(total_duration * FPS)

    # Ensure the last scene fills cleanly to total_frames
    if timeline_scenes:
        last = timeline_scenes[-1]
        last["durationInFrames"] = max(1, total_frames - last["startFrame"])
        last["endSec"] = round(total_duration, 3)

    timeline = {
        "fps": FPS,
        "width": 1920,
        "height": 1080,
        "voice": VOICE,
        "audioFile": "audio/narration_full.mp3",
        "totalDurationSec": round(total_duration, 3),
        "totalFrames": total_frames,
        "scenes": timeline_scenes,
        "subtitles": subtitles,
    }

    out_json = DATA_DIR / "timeline.json"
    with open(out_json, "w", encoding="utf-8") as f:
        json.dump(timeline, f, ensure_ascii=False, indent=2)

    print(f"\nDone! Total duration: {total_duration:.2f}s ({total_frames} frames @ {FPS}fps)")
    print(f"Audio: {master_audio}")
    print(f"Timeline: {out_json}")


if __name__ == "__main__":
    asyncio.run(main())
