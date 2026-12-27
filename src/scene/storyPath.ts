import * as THREE from 'three';
import { clamp01, lerp, smooth01 } from '@/scene/storyProgress';

export interface CameraKeyframe {
  p: number;
  pos: readonly [number, number, number];
  target: readonly [number, number, number];
  fov: number;
}

export const CAMERA_KEYFRAMES: readonly CameraKeyframe[] = [
  // 0-8% Opening: ignite record, slow pull back
  { p: 0.0, pos: [0.0, 0.35, 3.6], target: [0.0, 0.0, 0.0], fov: 36 },
  { p: 0.08, pos: [0.2, 0.65, 6.2], target: [0.0, 0.0, 0.0], fov: 42 },
  // 8-24% Chaos: low orbit, right-weighted for desktop left-third caption
  { p: 0.15, pos: [-2.6, -0.55, 6.0], target: [-0.35, 0.1, 0.0], fov: 44 },
  { p: 0.24, pos: [2.9, -0.25, 5.4], target: [-0.35, 0.1, 0.0], fov: 46 },
  // 24-42% Gate: follow record through glass scanning ring
  { p: 0.33, pos: [2.2, 0.85, 5.6], target: [0.6, 0.15, -1.6], fov: 42 },
  { p: 0.42, pos: [3.4, 1.05, 2.2], target: [1.1, 0.05, -2.2], fov: 36 },
  // 42-62% Pharmacy: sideways tracking shot across shelves
  { p: 0.5, pos: [-1.6, 0.75, 1.8], target: [0.2, 0.45, -4.0], fov: 36 },
  { p: 0.62, pos: [3.2, 0.9, 1.8], target: [2.1, 0.55, -4.0], fov: 34 },
  // 62-80% Insight: crane up over rising bars & reflective floor
  { p: 0.7, pos: [3.8, 0.15, 0.4], target: [0.4, 0.1, -5.2], fov: 38 },
  { p: 0.8, pos: [2.6, 3.6, 1.1], target: [0.2, 0.35, -5.2], fov: 42 },
  // 80-92% Collapse: top-down spiral (tiny +Z offset prevents gimbal lock)
  { p: 0.86, pos: [0.4, 6.9, -2.8], target: [0.0, 0.0, -4.5], fov: 44 },
  { p: 0.92, pos: [0.0, 7.6, -4.49], target: [0.0, 0.0, -4.5], fov: 40 },
  // 92-100% Delivery: smooth eye-level sweep to unfolded glass card
  { p: 0.96, pos: [0.0, 0.35, 1.4], target: [0.0, 0.0, -4.5], fov: 36 },
  { p: 1.0, pos: [0.0, 0.0, 0.55], target: [0.0, 0.0, -4.5], fov: 35 },
];

export interface StoryCameraRig {
  positionCurve: THREE.CatmullRomCurve3;
  targetCurve: THREE.CatmullRomCurve3;
  sample: (
    progress: number,
    aspect: number,
    outPos: THREE.Vector3,
    outTarget: THREE.Vector3,
    isLandscapePhone?: boolean,
  ) => number;
}

const SEGMENT_COUNT = CAMERA_KEYFRAMES.length - 1;

function mapProgressToCurveU(progress: number): { u: number; fov: number } {
  const p = clamp01(progress);
  for (let i = 0; i < SEGMENT_COUNT; i += 1) {
    const k0 = CAMERA_KEYFRAMES[i];
    const k1 = CAMERA_KEYFRAMES[i + 1];
    if (p >= k0.p && p <= k1.p) {
      const span = Math.max(0.0001, k1.p - k0.p);
      const local = (p - k0.p) / span;
      const eased = lerp(local, smooth01(local), 0.38);
      return {
        u: (i + eased) / SEGMENT_COUNT,
        fov: lerp(k0.fov, k1.fov, smooth01(local)),
      };
    }
  }
  const last = CAMERA_KEYFRAMES[SEGMENT_COUNT];
  return { u: 1, fov: last.fov };
}

export function createStoryCameraRig(): StoryCameraRig {
  const positionCurve = new THREE.CatmullRomCurve3(
    CAMERA_KEYFRAMES.map((k) => new THREE.Vector3(k.pos[0], k.pos[1], k.pos[2])),
    false,
    'catmullrom',
    0.45,
  );
  const targetCurve = new THREE.CatmullRomCurve3(
    CAMERA_KEYFRAMES.map((k) => new THREE.Vector3(k.target[0], k.target[1], k.target[2])),
    false,
    'catmullrom',
    0.45,
  );
  const offset = new THREE.Vector3();

  return {
    positionCurve,
    targetCurve,
    sample(progress, aspect, outPos, outTarget, isLandscapePhone = false) {
      const p = clamp01(progress);
      const { u, fov } = mapProgressToCurveU(p);
      positionCurve.getPoint(u, outPos);
      targetCurve.getPoint(u, outTarget);

      // Portrait phones (<0.85 aspect): recenter caption X shift, push subject
      // into upper 60% above the bottom sheet, and pull camera back so no model clips.
      if (aspect < 0.85) {
        const narrow = clamp01((0.85 - aspect) / 0.4);
        const captionWeight =
          smooth01((p - 0.06) / 0.05) * (1 - smooth01((p - 0.86) / 0.06));
        const deliveryWeight = smooth01((p - 0.9) / 0.08);

        outTarget.x += 1.05 * narrow * captionWeight;
        outTarget.y -= 0.56 * narrow * captionWeight;

        offset.copy(outPos).sub(outTarget);
        const zoomOut = lerp(1.0, 1.58, narrow) + deliveryWeight * 0.22 * narrow;
        offset.multiplyScalar(zoomOut);
        outPos.copy(outTarget).add(offset);
        return fov + narrow * 5;
      }

      // Landscape phones (short viewport height): keep subject right of caption
      // and widen/pull back slightly so shelves, ring, and card fit inside ~390px height.
      if (isLandscapePhone) {
        offset.copy(outPos).sub(outTarget);
        offset.multiplyScalar(1.26);
        outTarget.y -= 0.12;
        outPos.copy(outTarget).add(offset);
        return fov + 4;
      }

      return fov;
    },
  };
}

// World-space key positions shared across StoryScene and the parametric record trail.
export const GATE_CENTER = new THREE.Vector3(1.6, 0.15, -1.5);
export const TABLE_ORIGIN = new THREE.Vector3(1.4, 0.12, -2.2);
export const SHELF_CENTER = new THREE.Vector3(1.6, 0.42, -4.0);
export const INSIGHT_CENTER = new THREE.Vector3(1.4, -1.08, -5.2);
export const DELIVERY_CENTER = new THREE.Vector3(0.0, 0.0, -4.5);

export function createRecordCurve(): THREE.CatmullRomCurve3 {
  return new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0.0, 0.0, 0.0), // 0.00 Opening ignite
      new THREE.Vector3(0.45, 0.25, 0.1), // 0.08 Launch into chaos
      new THREE.Vector3(1.55, 0.32, 0.35), // 0.16 Chaos crest
      new THREE.Vector3(1.0, 0.18, -0.55), // 0.24 Approach gate
      new THREE.Vector3(1.6, 0.15, -1.5), // 0.33 Through scanning ring
      new THREE.Vector3(0.55, 0.56, -2.2), // 0.40 Dock into table top-left
      new THREE.Vector3(0.65, 0.48, -3.72), // 0.48 Pharmacy shelf slot
      new THREE.Vector3(1.15, 0.48, -2.36), // 0.57 Earliest-expiry slide forward (+1.36m)
      new THREE.Vector3(2.45, 1.55, -5.2), // 0.72 Insight tallest bar crown
      new THREE.Vector3(0.9, 1.05, -4.85), // 0.82 Collapse spiral entry
      new THREE.Vector3(0.0, 0.0, -4.5), // 0.90 Vortex center
      new THREE.Vector3(0.0, 0.0, -4.5), // 1.00 Delivery card center
    ],
    false,
    'catmullrom',
    0.45,
  );
}

const RECORD_KNOTS: readonly number[] = [
  0.0, 0.08, 0.16, 0.24, 0.33, 0.4, 0.48, 0.57, 0.72, 0.82, 0.9, 1.0,
];

export function sampleRecordPosition(
  curve: THREE.CatmullRomCurve3,
  progress: number,
  out: THREE.Vector3,
): THREE.Vector3 {
  const p = clamp01(progress);
  const segCount = RECORD_KNOTS.length - 1;
  for (let i = 0; i < segCount; i += 1) {
    const k0 = RECORD_KNOTS[i];
    const k1 = RECORD_KNOTS[i + 1];
    if (p >= k0 && p <= k1) {
      const local = (p - k0) / Math.max(0.0001, k1 - k0);
      const u = (i + smooth01(local)) / segCount;
      return curve.getPoint(u, out);
    }
  }
  return curve.getPoint(1, out);
}
