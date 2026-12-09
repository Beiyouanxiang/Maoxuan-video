/**
 * 无配音版分镜：时长由「画面上需要读的字」决定，而不是由配音决定。
 *
 * 每个 beat = 画面上新出现的一组信息（卡片 / 金句 / 字幕）。
 * beat 时长 = max(minSec, entrySec + 需阅读字数 / cps) + holdSec
 *
 * 配音定稿后，可以改为按配音时间戳覆盖这些时长。
 */

export const FPS = 30;

export const READING = {
  /** 观众阅读速度（字/秒）。中文视频字幕常用 5–7。 */
  cps: 6,
  /** 每个 beat 的入场动画缓冲（秒） */
  entrySec: 0.8,
  /** 单个 beat 最短停留（秒） */
  minSec: 2.2,
  /** 每幕末尾留给转场的时间（秒）：Morris 式 0.8 s 淡回纸面 */
  sceneTailSec: 0.8,
};

export interface BeatDef {
  /** 底部字幕：只放画面上没有的叙事信息，避免和画面大字重复 */
  caption?: string;
  /** 本 beat 画面上新出现、需要观众读的文字（只用于计时） */
  read?: string;
  minSec?: number;
  /** 额外停留（如需截图的卡片） */
  holdSec?: number;
}

export interface ChapterInfo {
  label: string;
  title: string;
  meta?: string;
  cover?: boolean;
  badge?: string;
}

export interface SceneDef {
  id: string;
  title: string;
  beats: BeatDef[];
  /** 细小页眉（Morris 式）：左「片名 · 第几幕」，右「时间 · 地点」 */
  header?: { left: string; right?: string };
  /** 设置后该场景渲染为居中标题页 */
  chapter?: ChapterInfo;
}

const FILM = '反对本本主义';
const chapterScene = (id: string, info: ChapterInfo, sec = 2.4): SceneDef => ({
  id,
  title: `标题页 · ${info.title}`,
  beats: [{ minSec: sec }],
  chapter: info,
});

export const STORYBOARD: SceneDef[] = [
  chapterScene(
    'cover',
    { label: '毛选笔记', title: '反对本本主义', meta: '1930 · 毛泽东', cover: true, badge: '第一篇' },
    3.4
  ),
  chapterScene('ch1', { label: '第一幕', title: '本本主义的危机', meta: '1930年春 · 赣南闽西' }),
  {
    id: 'act1_crisis',
    title: '1930 · 本本主义危机',
    header: { left: `${FILM} · 第一幕`, right: '1930年春 · 赣南闽西' },
    beats: [
      {
        read: '第一幕 1930年春 赣南闽西',
        caption: '1930年春，红四军在赣南闽西的群山间屡屡碰壁。',
      },
      {
        read: '本本主义',
        caption: '不少干部把上级文件、外国经验当成金科玉律。',
      },
      {
        read: '以为上了书的就是对的',
        caption: '不了解农村实际，政策一刀切，集市冷清、群众疏离。',
      },
    ],
  },
  chapterScene('ch2', { label: '第二幕', title: '寻乌县城的“小学生”', meta: '1930年5月 · 江西寻乌' }),
  {
    id: 'act2a_mao_xunwu',
    title: '寻乌县城的“小学生”',
    header: { left: `${FILM} · 第二幕`, right: '1930年5月 · 江西寻乌' },
    beats: [
      {
        read: '第二幕 1930年5月 江西寻乌',
        caption: '1930年5月，毛泽东随红四军进驻寻乌县城。',
      },
      {
        read: '11人调查会 历时十余天 老秀才 杂货店伙计 手工业者 穷苦农民 当地干部',
      },
      {
        read: '眼睛向下，自称小学生',
        caption: '他没有关在屋里写决议，而是把整座县城一笔笔问清楚。',
      },
    ],
  },
  {
    id: 'act2b_xunwu_data',
    title: '《寻乌调查》一线账本',
    header: { left: `${FILM} · 第二幕`, right: '寻乌调查 · 八万余字' },
    beats: [
      { read: '盐业贸易 5家盐店 年销10万块银元' },
      { read: '商品流通 131种洋货 逐一记录品名与价格' },
      { read: '市井物价 豆腐干1角7块 精确到日常百姓生计' },
      {
        read: '田野成果 8万余字',
        caption: '这份调查，纠正了对中小工商业者“一刀切”的错误政策。',
      },
    ],
  },
  chapterScene('ch3', { label: '第三幕', title: '油灯下的一篇短文', meta: '1930年5月 · 原题《调查工作》' }),
  {
    id: 'act3a_mao_writing',
    title: '油灯下起草《反对本本主义》',
    header: { left: `${FILM} · 第三幕`, right: '1930年5月' },
    beats: [
      {
        read: '第三幕 反对本本主义',
        caption: '在这本“社会账本”之上，他写下了一篇短文。',
      },
      {
        read: '原题调查工作 诞生于八万字寻乌调查之后',
        minSec: 3,
      },
    ],
  },
  {
    id: 'act3b_quotes',
    title: '原文核心精要',
    header: { left: `${FILM} · 第三幕`, right: '原文精要' },
    beats: [
      { read: '没有调查，就没有发言权。开篇第一句', minSec: 3.2 },
      { read: '调查就像十月怀胎，解决问题就像一朝分娩。调查就是解决问题' },
      { read: '离开实际调查，就要产生唯心的工作指导。结果不是机会主义，便是盲动主义' },
      { read: '中国革命斗争的胜利，要靠中国同志了解中国情况。' },
    ],
  },
  chapterScene('ch4', { label: '第四幕', title: '从“实事”到“是”', meta: '方法论' }),
  {
    id: 'act4_concept_flow',
    title: '方法论可视化 · 实事求是',
    header: { left: `${FILM} · 第四幕`, right: '方法论' },
    beats: [
      {
        read: '从田野调查到实事求是 实事',
        caption: '先沉到一线，收集真实的“实事”；',
      },
      {
        read: '求 眼睛向下 系统调查',
        caption: '再系统调查、去伪存真地“求”；',
      },
      {
        read: '是 内在规律',
        caption: '最终提炼出指导行动的“是”。',
      },
      {
        read: '实事求是',
        caption: '十年后，这套方法在延安凝练成四个字。',
        holdSec: 0.6,
      },
    ],
  },
  chapterScene('ch5', { label: '第五幕', title: '今天依然管用', meta: '学习心得' }),
  {
    id: 'act5a_takeaway_card',
    title: '一页总结 · 学习心得',
    beats: [
      { read: '读反对本本主义 我们能学到什么', minSec: 2.4 },
      {
        read: '警惕现代版的本本主义 权威结论、流行方法论，甚至AI给的漂亮方案，未经一手验证，都是新式本本',
      },
      {
        read: '把调研当成解题本身 答案不在会议室和PPT里，而在一线用户、真实账本和具体细节里',
      },
      {
        read: '结合自己的真实处境做判断 好理论要和自身条件结合，照搬标准答案往往水土不服',
        holdSec: 2.5, // 三条都出齐后留时间截图
      },
    ],
  },
  {
    id: 'act5b_ending',
    title: '迈开你的两脚',
    beats: [
      {
        read: '迈开你的两脚，到你的工作范围的各部分各地方去走走。',
        holdSec: 1.5, // 留给结尾淡出
      },
    ],
  },
];

// ---------------------------------------------------------------------------

export interface BeatTiming {
  index: number;
  /** 相对于所在场景的起始帧 */
  startFrame: number;
  durationInFrames: number;
  caption?: string;
}

export interface SceneTiming {
  id: string;
  title: string;
  startFrame: number;
  durationInFrames: number;
  beats: BeatTiming[];
}

export interface Caption {
  text: string;
  startFrame: number;
  endFrame: number;
}

export interface Timeline {
  fps: number;
  totalFrames: number;
  scenes: SceneTiming[];
  captions: Caption[];
}

const countReadable = (s?: string) =>
  s ? (s.match(/[一-鿿A-Za-z0-9]/g) ?? []).length : 0;

export const beatSeconds = (b: BeatDef) => {
  const chars = countReadable(b.read) + countReadable(b.caption);
  const base = Math.max(
    b.minSec ?? READING.minSec,
    READING.entrySec + chars / READING.cps
  );
  return base + (b.holdSec ?? 0);
};

export const buildTimeline = (): Timeline => {
  const scenes: SceneTiming[] = [];
  const captions: Caption[] = [];
  let cursor = 0;

  for (const def of STORYBOARD) {
    let local = 0;
    const beats: BeatTiming[] = def.beats.map((b, index) => {
      const dur = Math.round(beatSeconds(b) * FPS);
      const t: BeatTiming = {
        index,
        startFrame: local,
        durationInFrames: dur,
        caption: b.caption,
      };
      if (b.caption) {
        captions.push({
          text: b.caption,
          startFrame: cursor + local + 6,
          endFrame: cursor + local + dur - 4,
        });
      }
      local += dur;
      return t;
    });
    const durationInFrames = local + Math.round(READING.sceneTailSec * FPS);
    scenes.push({
      id: def.id,
      title: def.title,
      startFrame: cursor,
      durationInFrames,
      beats,
    });
    cursor += durationInFrames;
  }

  return { fps: FPS, totalFrames: cursor, scenes, captions };
};

export const TIMELINE = buildTimeline();

/** 场景内取第 i 个 beat 的起始帧（越界时返回最后一个） */
export const beatStart = (beats: BeatTiming[], i: number) =>
  beats[Math.min(i, beats.length - 1)]?.startFrame ?? 0;
