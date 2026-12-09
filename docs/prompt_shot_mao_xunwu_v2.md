# 重新生成：第二幕人物图 `shot_mao_xunwu.jpg`

## 为什么要重画

现在这张图里的毛泽东脸型发福、穿中山装，更接近五十年代的形象，而且和第三幕伏案图（`shot_mao_writing.jpg`）里的人对不上。1930 年寻乌调查时，毛泽东 37 岁，形象应当是：

- 面容清瘦，颧骨明显
- 中分长发，向后梳，盖过耳朵
- 穿红四军灰色粗布军装（立领，领口有红领章），不戴帽
- 神态是专注倾听、低头记录，不是讲话

## 构图要求（Remotion 叠加层和运镜依赖这些位置）

- 尺寸 16:9（和其他图一致，1376×768 或更高）
- **左上角约 1/3 宽、1/3 高留空**（素墙或泛黄纸面），视频会在这里叠加「第二幕 · 1930年5月 · 江西寻乌」和「11 人调查会」信息卡
- 毛泽东在画面**正中偏左**（水平约 40%–55%），桌上摊开笔记本
- 被调查的群众在画面**右侧**：一位穿长衫的老秀才、一位戴斗笠的穷苦农民、一位系围裙的杂货店伙计，正在比划讲述
- 一张旧木桌横贯画面下方，桌上有算盘、茶壶、砚台
- 风格要和其他几张图统一，可以把 `shot_mao_writing.jpg` 作为人物参考图一起给模型

## 提示词（中文）

> 1930 年代延安木刻版画风格，黑色油墨刻线，泛黄宣纸底纹，少量朱砂红点缀。1930 年 5 月江西寻乌县城一间简朴的屋子里，37 岁的毛泽东面容清瘦、颧骨分明，中分长发向后梳过耳，身穿红军灰色粗布军装，领口有红领章，坐在旧木桌旁微微前倾，低头用毛笔在摊开的笔记本上认真记录，神情专注谦逊。画面右侧是围坐讲述的普通人：穿长衫的老秀才、戴斗笠的穷苦农民、系围裙的杂货店伙计，正在比划交谈。桌上有算盘、茶壶、砚台。画面左上角大面积留白为素墙。人物在画面正中偏左。16:9 横幅构图，版画质感，粗犷有力的阴刻线条，高对比度。

## Prompt（英文，部分模型对英文更稳定）

> Chinese revolutionary woodcut print style of the 1930s, bold black ink carving lines on aged yellowed rice paper, sparse cinnabar-red accents, high contrast. Interior of a simple room in Xunwu county town, Jiangxi, May 1930. A 37-year-old Mao Zedong, gaunt and lean face with prominent cheekbones, long hair parted in the middle and swept back over his ears, wearing a plain grey cotton Red Army uniform with red collar tabs, no cap, seated at a worn wooden table, leaning forward, head slightly lowered, carefully writing with a brush pen in an open notebook, attentive and humble expression, listening rather than speaking. On the right side, ordinary townspeople gesturing as they talk: an elderly scholar in a long gown, a poor peasant in a conical straw hat, a shop clerk in an apron. Abacus, teapot and ink stone on the table. Large empty plain wall in the upper-left third of the frame. Mao positioned slightly left of center. 16:9 wide composition.

**负面提示词**：中山装、发福、圆脸、短发、背头、50 年代形象、彩色照片、写实摄影、现代服装

## 生成后

替换 `public/images/shot_mao_xunwu.jpg`（文件名保持不变），然后告诉我。毛泽东和笔记本在新图里的位置会变，我要按新图调一下 [Act2MaoXunwu.tsx](../src/scenes/Act2MaoXunwu.tsx) 里三个镜头的焦点坐标。
