# Suno 配乐提示词：《反对本本主义》

方向参考 Morris 系列的配乐：**安静的钢琴 + 柔和弦乐铺底**的纯音乐，退在画面后面，不抢戏。
做法参考 mv-bury-talent：**先有音乐，再按音乐的节拍和段落剪画面**，片长跟着音乐走。

## Morris 配乐的特点（分析音轨得出）

- 钢琴分解和弦为主，上面一条简单旋律，下面一层柔和的长音铺底
- **有明确的和弦进行**：低音大约每 3.5–4 秒换一个和弦（慢速，约 64 BPM）
- 中音区为主，明亮但不刺耳；整体音量偏轻，有轻微的呼吸起伏
- 调性稳定（F 大调 / D 小调一带），没有不协和音，没有打击乐

上一版程序合成的配乐正好相反：低音一直不换、音符随机、偏闷、偏响，所以不好听。

## 怎么生成

1. Suno 选 **Custom（自定义）模式**，打开 **Instrumental（纯音乐）**。
2. 「Style of Music」填下面的风格提示词。
3. 如果纯音乐模式下还能填 Lyrics，就把「结构标签」贴进去；不能填也没关系。
4. **多生成几版（4–6 个）**，按文末的标准挑一首。

## 风格提示词（Style of Music）

```
instrumental, contemplative documentary underscore, solo piano with soft string pads, gentle broken-chord arpeggios, simple heartfelt melody, slow chord changes, warm and nostalgic, subtle guzheng and dizi accents, no drums, no vocals, minimal and intimate, slow build to a warm emotional swell, calm resolution, 64 BPM, F major
```

太长被截断的话，用这个短版：

```
instrumental, contemplative solo piano, soft strings, broken-chord arpeggios, nostalgic, subtle guzheng, no drums, 64 BPM
```

## 结构标签（Lyrics 栏，可选）

```
[Intro]
[Solo piano, sparse, quiet, a few notes]

[Verse 1]
[Piano arpeggios in minor, soft cello underneath, slightly uneasy]

[Verse 2]
[Moves to major, light guzheng plucks join, curious, hopeful]

[Build]
[Strings slowly rise, piano gets fuller]

[Chorus]
[Warm emotional swell, full strings and piano, dizi melody, no drums]

[Bridge]
[Steady piano pattern, gentle forward motion]

[Outro]
[Solo piano returns, slow, warm, fading out]
```

## 段落对应到哪一幕

| 音乐段落 | 情绪 | 画面 |
| :--- | :--- | :--- |
| Intro | 稀疏、安静 | 片头标题页 |
| Verse 1 | 略带不安（小调） | 第一幕：本本主义的危机 |
| Verse 2 | 转大调，轻快、有希望 | 第二幕：寻乌调查、集市账本 |
| Build | 弦乐渐起 | 第三幕开头：油灯下起草 |
| Chorus | 温暖的情绪高点 | 第三幕金句：「没有调查，就没有发言权」 |
| Bridge | 平稳推进 | 第四幕：实事 → 求 → 是 |
| Outro | 回到独奏钢琴，淡出 | 第五幕总结卡和结尾窑洞 |

## 挑选标准

- **时长 2:30–3:00 最合适**（加上标题页后，画面内容约 2:33）。长了我可以剪掉一段重复，短了不好补。
- **要听得出和弦在换**，不要一直在一个音上打转。
- **段落要分得清**：开头安静、中间有一次明显的情绪抬升、结尾回落。
- **情绪高点要有一个清楚的起点**（弦乐涌起的那一下），会对上「没有调查，就没有发言权」。
- **结尾自然淡出**，不要戛然而止。
- 不要人声哼唱，不要鼓。

## 生成后

把选中的那首保存为 `public/audio/score.mp3`，然后告诉我。我会：

1. 用 librosa 分析节拍、和弦切换点、段落和响度（和 MV 项目同样的方法）
2. 按音乐段落重新分配每一幕的时长，切点吸附到和弦切换或节拍上
3. 重做转场：幕内在节拍上切特写，幕与幕之间交叉溶解；情绪高点那一下对上第三幕金句
