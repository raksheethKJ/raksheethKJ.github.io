import type { Theme } from '@/hooks/useTheme';
import { clamp01, smooth01 } from '@/scene/storyProgress';

export interface StoryPalette {
  stage: string;
  text: string;
  openingCore: string;
  chaos: string;
  gate: string;
  pharmacy: string;
  insight: string;
  deliveryCard: string;
  deliveryEdge: string;
  blockBase: string;
  blockAlt: string;
  shelfBody: string;
  shelfRail: string;
  floorBase: string;
  hemiSky: string;
  hemiGround: string;
  keyLight: string;
  fillLight: string;
  fogNear: number;
  fogFar: number;
  isDark: boolean;
}

export const STORY_PALETTES: Record<Theme, StoryPalette> = {
  dark: {
    stage: '#07080c',
    text: '#f2f3f7',
    openingCore: '#ffffff',
    chaos: '#ff6b4a',
    gate: '#2ee6c5',
    pharmacy: '#ffc24b',
    insight: '#6aa8ff',
    deliveryCard: '#ffffff',
    deliveryEdge: '#ff6b4a',
    // Lifted mid-slate bodies so faces never crush to near-black against #07080C.
    blockBase: '#3a4256',
    blockAlt: '#4f5a75',
    shelfBody: '#343c50',
    shelfRail: '#677492',
    floorBase: '#111521',
    hemiSky: '#c7d6f5',
    hemiGround: '#242b3d',
    keyLight: '#fff8ef',
    fillLight: '#9cbaff',
    fogNear: 11,
    fogFar: 29,
    isDark: true,
  },
  light: {
    stage: '#faf5ec',
    text: '#12141c',
    openingCore: '#12141c',
    chaos: '#c7361a',
    gate: '#087a68',
    pharmacy: '#b36b00',
    insight: '#1b3b7a',
    deliveryCard: '#ffffff',
    deliveryEdge: '#c7361a',
    blockBase: '#fffdf8',
    blockAlt: '#dce2ef',
    shelfBody: '#e4ded3',
    shelfRail: '#6c685f',
    floorBase: '#ede7dc',
    hemiSky: '#fffdf6',
    hemiGround: '#d4cbb8',
    keyLight: '#fff8eb',
    fillLight: '#cedaf2',
    fogNear: 13,
    fogFar: 32,
    isDark: false,
  },
};

export interface HueStop {
  p: number;
  hex: keyof Pick<
    StoryPalette,
    'chaos' | 'gate' | 'pharmacy' | 'insight' | 'deliveryEdge'
  >;
}

export const SCENE_HUE_STOPS: readonly HueStop[] = [
  { p: 0.0, hex: 'chaos' },
  { p: 0.16, hex: 'chaos' },
  { p: 0.28, hex: 'gate' },
  { p: 0.4, hex: 'gate' },
  { p: 0.48, hex: 'pharmacy' },
  { p: 0.61, hex: 'pharmacy' },
  { p: 0.68, hex: 'insight' },
  { p: 0.81, hex: 'insight' },
  { p: 0.91, hex: 'deliveryEdge' },
  { p: 1.0, hex: 'deliveryEdge' },
];

export function sampleHuePair(
  progress: number,
  palette: StoryPalette,
): { a: string; b: string; t: number } {
  const p = clamp01(progress);
  for (let i = 0; i < SCENE_HUE_STOPS.length - 1; i += 1) {
    const start = SCENE_HUE_STOPS[i];
    const end = SCENE_HUE_STOPS[i + 1];
    if (p >= start.p && p <= end.p) {
      const span = end.p - start.p;
      const t = span <= 0.0001 ? 0 : smooth01((p - start.p) / span);
      return { a: palette[start.hex], b: palette[end.hex], t };
    }
  }
  const last = SCENE_HUE_STOPS[SCENE_HUE_STOPS.length - 1];
  return { a: palette[last.hex], b: palette[last.hex], t: 0 };
}
