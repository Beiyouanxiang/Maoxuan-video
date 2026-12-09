export const THEME = {
  paperBg: '#F2E7D3',
  paperCard: '#F7EFE0',
  ink: '#1C1815',
  inkMuted: '#4A4035',
  vermilion: '#B83227',
  vermilionSoft: 'rgba(184, 50, 39, 0.14)',
  ledgerLine: 'rgba(120, 96, 70, 0.16)',
  ledgerRedLine: 'rgba(184, 50, 39, 0.28)',
  fontSerif:
    "'Noto Serif SC', 'Source Han Serif CN', 'STSong', 'SimSun', 'Songti SC', Georgia, serif",
  fontSans:
    "'Microsoft YaHei', 'PingFang SC', 'Noto Sans SC', system-ui, sans-serif",
};

export interface TimelineScene {
  id: string;
  act: string;
  title: string;
  image: string | null;
  startSec: number;
  endSec: number;
  durationSec: number;
  startFrame: number;
  durationInFrames: number;
  lineCount: number;
}

export interface TimelineSubtitle {
  sceneId: string;
  lineIndex: number;
  text: string;
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
}

export interface TimelineData {
  fps: number;
  width: number;
  height: number;
  voice: string;
  audioFile: string;
  totalDurationSec: number;
  totalFrames: number;
  scenes: TimelineScene[];
  subtitles: TimelineSubtitle[];
}
