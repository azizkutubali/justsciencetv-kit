import type {ShotDef, BgSpec} from '../common';
import {TOTAL_FRAMES} from '../common';
import {ChapterCard, CHAPTER_CARDS, Hud, HUD_RANGE, Rail, RAILS} from './Overlay';
// 覆盖层（由主会话维护，构建组不要画这些）：片头 / 章节卡 / 顶部 HUD 胶囊 / 流程轨 / 片尾压黑。层序最低（Main 里排最前）。
export const SHOTS_OVERLAY: ShotDef[] = [
  ...CHAPTER_CARDS.map((c) => ({id: `OV-Chapter${c.n}`, from: c.from, to: c.to, Comp: (() => ChapterCard({card: c})) as unknown as React.FC})),
  ...(HUD_RANGE[1] > HUD_RANGE[0] ? [{id: 'OV-Hud', from: HUD_RANGE[0], to: HUD_RANGE[1], Comp: Hud}] : []),
  ...RAILS.map((r, i) => ({id: `OV-Rail${i + 1}`, from: r.from, to: r.to, Comp: (() => Rail({spec: r})) as unknown as React.FC})),
];
// 压在全部内容之上：片尾压黑（进度条之下）+ 进度条随 endingFade 同步压黑（aboveBar）+ 署名卡（aboveBar，在压黑之上）
export const SHOTS_OVERLAY_TOP: ShotDef[] = [];
export const BG_OVERLAY: BgSpec[] = [
  {from: 1, to: 10, fog: false, stars: 'none'},
];
