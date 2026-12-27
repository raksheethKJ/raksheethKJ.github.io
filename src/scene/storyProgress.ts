export type SceneIndex = 0 | 1 | 2 | 3 | 4;

export const SCENE_THRESHOLDS: readonly [number, number, number, number, number] = [
  0.0,
  0.18,
  0.38,
  0.6,
  0.8,
];

export function getSceneIndex(progress: number): SceneIndex {
  if (progress >= SCENE_THRESHOLDS[4]) return 4;
  if (progress >= SCENE_THRESHOLDS[3]) return 3;
  if (progress >= SCENE_THRESHOLDS[2]) return 2;
  if (progress >= SCENE_THRESHOLDS[1]) return 1;
  return 0;
}

export function smooth01(value: number): number {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
}

export function rangeProgress(p: number, start: number, end: number): number {
  if (end <= start) return p >= end ? 1 : 0;
  return smooth01((p - start) / (end - start));
}
