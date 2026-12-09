export const FPS = 30;

const READING = {
  cps: 6,
  entrySec: 0.8,
  minSec: 2.2,
  sceneTailSec: 0.8,
};

interface BeatDef {
  caption?: string;
  read?: string;
  minSec?: number;
  holdSec?: number;
}

interface ChapterInfo {
  label: string;
  title: string;
  meta?: string;
  cover?: boolean;
  badge?: string;
}

interface SceneDef {
  id: string;
  title: string;
  beats: BeatDef[];
  header?: { left: string; right?: string };
  chapter?: ChapterInfo;
}

interface BeatTiming {
  index: number;
  startFrame: number;
  durationInFrames: number;
  caption?: string;
}

interface SceneTiming {
  id: string;
  title: string;
  startFrame: number;
  durationInFrames: number;
  beats: BeatTiming[];
}

interface Caption {
  text: string;
  startFrame: number;
  endFrame: number;
}

interface Timeline {
  fps: number;
  totalFrames: number;
  scenes: SceneTiming[];
  captions: Caption[];
}

const countReadable = (s?: string) =>
  s ? (s.match(/[\u4e00-\u9fffA-Za-z0-9]/g) ?? []).length : 0;

const beatSeconds = (b: BeatDef) => {
  const chars = countReadable(b.read) + countReadable(b.caption);
  const base = Math.max(
    b.minSec ?? READING.minSec,
    READING.entrySec + chars / READING.cps
  );
  return base + (b.holdSec ?? 0);
};

const FILM = '星星之火，可以燎原';

const chapterScene = (id: string, info: ChapterInfo, sec = 2.4): SceneDef => ({
  id,
  title: `标题页 · ${info.title}`,
  beats: [{ minSec: sec }],
  chapter: info,
});

export const EP2_STORYBOARD: SceneDef[] = [
  chapterScene(
    'cover',
    {
      label: '毛选笔记',
      title: '星星之火，可以燎原',
      meta: '1930 · 毛泽东',
      cover: true,
      badge: '第二篇',
    },
    3.4
  ),
  chapterScene('ch1', {
    label: '第一幕',
    title: '绝境中的发问',
    meta: '1930年1月 · 闽西古田',
  }),
  {
    id: 'ep2_act1_question',
    title: '1930 · 红旗到底打得多久',
    header: { left: `${FILM} · 第一幕`, right: '1930年1月 · 闽西古田' },
    beats: [
      {
        read: '1930年1月 闽西古田',
        caption: '1930年寒冬，红四军刚开完古田会议，便陷入国民党军队重重围剿。',
      },
      {
        read: '红旗到底打得多久？',
        caption: '根据地狭小、兵力悬殊，悲观情绪开始在队伍里蔓延。',
      },
      {
        read: '悲观迷雾 放弃根据地 流动游击',
        caption: '有人来信发问：不如放弃根据地，改成到处流动游击，等高潮来了再说。',
      },
    ],
  },
  chapterScene('ch2', {
    label: '第二幕',
    title: '古田寒夜的一封长信',
    meta: '1930年1月5日 · 上杭赖坊',
  }),
  {
    id: 'ep2_act2_mao_letter',
    title: '古田寒夜阅信',
    header: { left: `${FILM} · 第二幕`, right: '1930年1月5日 · 福建古田' },
    beats: [
      {
        read: '1930年1月5日 福建上杭古田',
        caption: '在古田赖坊“协成店”的简陋阁楼里，37岁的毛泽东展开了这封来信。',
      },
      {
        read: '原题 时局估量和红军行动问题 七千余字长信',
        caption: '他没有喊空洞口号打气，而是借着油灯，把全中国的局势一层层拆开。',
      },
    ],
  },
  chapterScene('ch3', {
    label: '第三幕',
    title: '满地干柴与波浪推进',
    meta: '原文核心论证',
  }),
  {
    id: 'ep2_act3a_dry_wood',
    title: '只看到现象，没有看到本质',
    header: { left: `${FILM} · 第三幕`, right: '原文精要' },
    beats: [
      {
        read: '他们看事情的方法，只看到现象，没有看到本质。',
        minSec: 3.4,
      },
      {
        read: '列强争夺 军阀混战 劳资对立 土地危机 四重不可调和的矛盾',
        caption: '表面上白色政权兵强马壮，底层却压着四座随时会爆发的火山。',
      },
      {
        read: '中国是全国都布满了干柴，很快就会燃成烈火。',
        minSec: 3.4,
      },
    ],
  },
  {
    id: 'ep2_act3b_expansion',
    title: '红色根据地波浪式推进',
    header: { left: `${FILM} · 第三幕`, right: '战略路线' },
    beats: [
      {
        read: '反对流寇主义 拒绝坐等高潮',
        caption: '破局的方法，绝不是东奔西跑、坐等全国高潮从天而降。',
      },
      {
        read: '建立红色根据地 深入土地革命',
        caption: '而是扎下根来建设政权，把每一小块红色根据地做深做实。',
      },
      {
        read: '波浪式推进 主动促成全国革命高潮',
        caption: '用红色政权波浪式的稳步扩大，亲手去促成全国高潮的到来。',
      },
    ],
  },
  chapterScene('ch4', {
    label: '第四幕',
    title: '静态快照与结构推演',
    meta: '方法论',
  }),
  {
    id: 'ep2_act4_essence',
    title: '方法论可视化 · 现象 vs 本质',
    header: { left: `${FILM} · 第四幕`, right: '方法论' },
    beats: [
      {
        read: '表层现象 静态快照 兵力悬殊 地盘狭小 红旗打不了多久',
        caption: '如果只拍一张“静态快照”比眼前强弱，弱小者在起步时必然悲观；',
      },
      {
        read: '穿透表象 四重底层矛盾 满地干柴',
        caption: '但只要向下穿透表象，就能看见旧秩序内部不可逆的结构性裂痕；',
      },
      {
        read: '一点星火 波浪式推进 可以燎原',
        caption: '真正的转机，往往就藏在最严酷的寒冬里。',
        holdSec: 0.8,
      },
    ],
  },
  chapterScene('ch5', {
    label: '第五幕',
    title: '低谷期依然管用',
    meta: '学习心得',
  }),
  {
    id: 'ep2_act5a_takeaway',
    title: '一页总结 · 学习心得',
    beats: [
      { read: '读星星之火可以燎原 低谷期依然管用的三条心法', minSec: 2.4 },
      {
        read: '别用静态快照预测未来 低谷时只盯眼前强弱必然悲观，要看懂底层的结构性趋势',
      },
      {
        read: '真正的乐观来自冷静分析 信心不是喊口号喊出来的，而是把局势拆透之后的笃定',
      },
      {
        read: '先扎牢小根据地再谈燎原 不等完美时机从天而降，先把手里的一小块根据地做实',
        holdSec: 2.6,
      },
    ],
  },
  {
    id: 'ep2_act5b_ending',
    title: '海岸桅杆与喷薄朝日',
    beats: [
      {
        read: '它是站在海岸遥望海中已经看得见桅杆尖头了的一只航船，它是立于高山之巅远看东方已见光芒四射喷薄欲出的一轮朝日。',
        holdSec: 2.2,
      },
    ],
  },
];

export const buildEp2Timeline = (): Timeline => {
  const scenes: SceneTiming[] = [];
  const captions: Caption[] = [];
  let cursor = 0;

  for (const def of EP2_STORYBOARD) {
    let local = 0;
    const beats: BeatTiming[] = def.beats.map((b: BeatDef, index: number) => {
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

export const EP2_TIMELINE = buildEp2Timeline();
