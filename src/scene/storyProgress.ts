export type SceneIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type StorySceneId =
  | 'opening'
  | 'chaos'
  | 'gate'
  | 'pharmacy'
  | 'insight'
  | 'collapse'
  | 'delivery';

export const SCENE_IDS: readonly StorySceneId[] = [
  'opening',
  'chaos',
  'gate',
  'pharmacy',
  'insight',
  'collapse',
  'delivery',
];

export const SCENE_RANGES: readonly [
  readonly [number, number],
  readonly [number, number],
  readonly [number, number],
  readonly [number, number],
  readonly [number, number],
  readonly [number, number],
  readonly [number, number],
] = [
  [0.0, 0.08],
  [0.08, 0.24],
  [0.24, 0.42],
  [0.42, 0.62],
  [0.62, 0.8],
  [0.8, 0.92],
  [0.92, 1.0],
];

export interface StoryRailStop {
  scene: Exclude<SceneIndex, 0 | 6>;
  id: Exclude<StorySceneId, 'opening' | 'delivery'>;
  progress: number;
}

export const RAIL_STOPS: readonly StoryRailStop[] = [
  { scene: 1, id: 'chaos', progress: 0.16 },
  { scene: 2, id: 'gate', progress: 0.33 },
  { scene: 3, id: 'pharmacy', progress: 0.52 },
  { scene: 4, id: 'insight', progress: 0.71 },
  { scene: 5, id: 'collapse', progress: 0.86 },
];

export function getSceneIndex(progress: number): SceneIndex {
  if (progress >= SCENE_RANGES[6][0]) return 6;
  if (progress >= SCENE_RANGES[5][0]) return 5;
  if (progress >= SCENE_RANGES[4][0]) return 4;
  if (progress >= SCENE_RANGES[3][0]) return 3;
  if (progress >= SCENE_RANGES[2][0]) return 2;
  if (progress >= SCENE_RANGES[1][0]) return 1;
  return 0;
}

export function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function smooth01(value: number): number {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
}

export function smoother01(value: number): number {
  const t = clamp01(value);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

export function rangeProgress(p: number, start: number, end: number): number {
  if (end <= start) return p >= end ? 1 : 0;
  return smooth01((p - start) / (end - start));
}

export function rangeLinear(p: number, start: number, end: number): number {
  if (end <= start) return p >= end ? 1 : 0;
  return clamp01((p - start) / (end - start));
}
