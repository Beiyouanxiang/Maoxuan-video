# 毛选笔记 · 思想可视化视频工程

基于 **Remotion** + **1930 年代延安木刻版画 / 复古档案账本拼贴风** + **定制钢琴配乐** 制作的《毛泽东选集》思想可视化系列视频工程。

## 已制作篇目

1. **第一篇：《反对本本主义》（1930 年 5 月）**
   - Composition ID：`OpposeBookWorship`
   - 剧本：[docs/script_oppose_book_worship.md](docs/script_oppose_book_worship.md)
   - 分镜时间轴：[src/data/storyboard.ts](src/data/storyboard.ts)
   - 配乐脚本：[scripts/generate_score.py](scripts/generate_score.py)
2. **第二篇：《星星之火，可以燎原》（1930 年 1 月）**
   - Composition ID：`SingleSpark`
   - 剧本：[docs/script_single_spark.md](docs/script_single_spark.md)
   - 分镜时间轴：[src/data/ep2_storyboard.ts](src/data/ep2_storyboard.ts)
   - 配乐脚本：[scripts/generate_score_ep2.py](scripts/generate_score_ep2.py)

## 本地开发与渲染

```bash
# 安装依赖
npm install

# 启动 Remotion Studio 实时预览两期视频
npm run studio

# 渲染第一篇（《反对本本主义》）
npx remotion render src/index.ts OpposeBookWorship out/OpposeBookWorship.mp4

# 渲染第二篇（《星星之火，可以燎原》）
npx remotion render src/index.ts SingleSpark out/SingleSpark.mp4
```

> 注：`out/` 目录下的成片 `.mp4` 体积较大（100–250 MB），已通过 `.gitignore` 忽略，不提交到 Git 仓库。
