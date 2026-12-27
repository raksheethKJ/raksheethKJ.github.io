import { MeshReflectorMaterial } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import * as THREE from 'three';
import type { Theme } from '@/hooks/useTheme';
import {
  STORY_PALETTES,
  sampleHuePair,
} from '@/scene/storyPalette';
import {
  DELIVERY_CENTER,
  GATE_CENTER,
  INSIGHT_CENTER,
  SHELF_CENTER,
  TABLE_ORIGIN,
  createRecordCurve,
  createStoryCameraRig,
  sampleRecordPosition,
} from '@/scene/storyPath';
import { StoryParticles } from '@/scene/StoryParticles';
import {
  clamp01,
  lerp,
  rangeLinear,
  rangeProgress,
  smooth01,
} from '@/scene/storyProgress';

export interface StorySceneProps {
  theme: Theme;
  progressRef: RefObject<number>;
  pointerRef: RefObject<{ x: number; y: number }>;
  particleCount: number;
  paused: boolean;
  isPhone: boolean;
  isLandscapePhone: boolean;
  useReflector: boolean;
}

const BLOCK_COUNT = 30;
const TRAIL_SEGMENTS = 28;
const BAD_ROWS = new Set<number>([1, 4, 7, 10, 13, 16, 19, 22, 25, 28]);
const VALID_LIST: number[] = [];
const BAD_LIST: number[] = [];
for (let i = 0; i < BLOCK_COUNT; i += 1) {
  if (BAD_ROWS.has(i)) BAD_LIST.push(i);
  else VALID_LIST.push(i);
}
const VALID_RANK = new Map<number, number>();
VALID_LIST.forEach((idx, rank) => VALID_RANK.set(idx, rank));
const BAD_RANK = new Map<number, number>();
BAD_LIST.forEach((idx, rank) => BAD_RANK.set(idx, rank));

const BAR_HEIGHTS: readonly number[] = [
  0.52, 0.72, 0.94, 0.84, 1.18, 1.42, 1.32, 1.72, 2.05, 2.48,
];

function seeded(seed: number): number {
  const s = Math.sin(seed * 91.345 + 17.13) * 47453.5453;
  return s - Math.floor(s);
}

function createRoundedSlabGeometry(w: number, h: number, d: number, r: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  const radius = Math.min(r, hw * 0.45, hh * 0.45);
  shape.moveTo(-hw + radius, -hh);
  shape.lineTo(hw - radius, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + radius);
  shape.lineTo(hw, hh - radius);
  shape.quadraticCurveTo(hw, hh, hw - radius, hh);
  shape.lineTo(-hw + radius, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - radius);
  shape.lineTo(-hw, -hh + radius);
  shape.quadraticCurveTo(-hw, -hh, -hw + radius, -hh);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: d,
    bevelEnabled: true,
    bevelThickness: Math.min(0.024, d * 0.25),
    bevelSize: Math.min(0.024, radius * 0.45),
    bevelSegments: 2,
    curveSegments: 6,
  });
  geo.center();
  return geo;
}

function createCardEdgeGeometry(w: number, h: number, r: number, t: number): THREE.ExtrudeGeometry {
  const outer = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  outer.moveTo(-hw + r, -hh);
  outer.lineTo(hw - r, -hh);
  outer.quadraticCurveTo(hw, -hh, hw, -hh + r);
  outer.lineTo(hw, hh - r);
  outer.quadraticCurveTo(hw, hh, hw - r, hh);
  outer.lineTo(-hw + r, hh);
  outer.quadraticCurveTo(-hw, hh, -hw, hh - r);
  outer.lineTo(-hw, -hh + r);
  outer.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const hole = new THREE.Path();
  const ihw = hw - t;
  const ihh = hh - t;
  const ir = Math.max(0.04, r - t * 0.8);
  hole.moveTo(-ihw + ir, -ihh);
  hole.lineTo(ihw - ir, -ihh);
  hole.quadraticCurveTo(ihw, -ihh, ihw, -ihh + ir);
  hole.lineTo(ihw, ihh - ir);
  hole.quadraticCurveTo(ihw, ihh, ihw - ir, ihh);
  hole.lineTo(-ihw + ir, ihh);
  hole.quadraticCurveTo(-ihw, ihh, -ihw, ihh - ir);
  hole.lineTo(-ihw, -ihh + ir);
  hole.quadraticCurveTo(-ihw, -ihh, -ihw + ir, -ihh);
  outer.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(outer, {
    depth: 0.045,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.012,
    bevelSegments: 2,
    curveSegments: 10,
  });
  geo.center();
  return geo;
}

const HALO_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv * 2.0 - 1.0;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const HALO_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    float r = length(vUv);
    float core = exp(-r * r * 6.5);
    float outer = exp(-r * r * 2.4) * 0.52;
    float alpha = (core + outer) * (1.0 - smoothstep(0.75, 1.0, r)) * uOpacity;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

const TRAIL_VERTEX = /* glsl */ `
  attribute float aAlpha;
  varying float vAlpha;
  void main() {
    vAlpha = aAlpha;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const TRAIL_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vAlpha;
  void main() {
    float alpha = vAlpha * uOpacity;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

interface BlockChaosSeed {
  pos: THREE.Vector3;
  rot: THREE.Euler;
  spin: THREE.Vector3;
}

export function StoryScene({
  theme,
  progressRef,
  pointerRef,
  particleCount,
  paused,
  isPhone,
  isLandscapePhone,
  useReflector,
}: StorySceneProps) {
  const [insightMounted, setInsightMounted] = useState(false);

  const bgRef = useRef<THREE.Color>(null);
  const fogRef = useRef<THREE.Fog>(null);
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const fillLightRef = useRef<THREE.DirectionalLight>(null);
  const rimLightRef = useRef<THREE.DirectionalLight>(null);

  const blocksRef = useRef<THREE.InstancedMesh>(null);
  const shardsRef = useRef<THREE.InstancedMesh>(null);
  const gateGroupRef = useRef<THREE.Group>(null);
  const gateRingMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const gateScanMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const gateScanRef = useRef<THREE.Mesh>(null);

  const shelvesGroupRef = useRef<THREE.Group>(null);
  const shelfBodyMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const shelfRailMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const recordGroupRef = useRef<THREE.Group>(null);
  const recordCoreMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const recordBandMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const haloRef = useRef<THREE.Mesh>(null);
  const haloMatRef = useRef<THREE.ShaderMaterial>(null);
  const trailRef = useRef<THREE.Mesh>(null);
  const trailMatRef = useRef<THREE.ShaderMaterial>(null);

  const cardGroupRef = useRef<THREE.Group>(null);
  const cardFaceMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const cardEdgeMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const shadowDiscRef = useRef<THREE.Mesh>(null);
  const shadowDiscMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const hueRef = useRef(new THREE.Color(STORY_PALETTES[theme].chaos));
  const themeRef = useRef<Theme>(theme);
  const insightMountedRef = useRef(false);

  const scratchRef = useRef({
    snapped: false,
    smoothProgress: 0,
    idleTime: 0,
    camPos: new THREE.Vector3(0, 0.35, 3.6),
    camTarget: new THREE.Vector3(0, 0, 0),
    desiredPos: new THREE.Vector3(),
    desiredTarget: new THREE.Vector3(),
    currentFov: 36,
    bgColor: new THREE.Color(STORY_PALETTES[theme].stage),
    targetBg: new THREE.Color(STORY_PALETTES[theme].stage),
    colorA: new THREE.Color(),
    colorB: new THREE.Color(),
    tempColor: new THREE.Color(),
    blockBase: new THREE.Color(STORY_PALETTES[theme].blockBase),
    blockAlt: new THREE.Color(STORY_PALETTES[theme].blockAlt),
    chaosColor: new THREE.Color(STORY_PALETTES[theme].chaos),
    shelfBody: new THREE.Color(STORY_PALETTES[theme].shelfBody),
    shelfRail: new THREE.Color(STORY_PALETTES[theme].shelfRail),
    hemiSky: new THREE.Color(STORY_PALETTES[theme].hemiSky),
    hemiGround: new THREE.Color(STORY_PALETTES[theme].hemiGround),
    keyLight: new THREE.Color(STORY_PALETTES[theme].keyLight),
    fillLight: new THREE.Color(STORY_PALETTES[theme].fillLight),
    cardFace: new THREE.Color(STORY_PALETTES[theme].deliveryCard),
    cardEdge: new THREE.Color(STORY_PALETTES[theme].deliveryEdge),
    openingCore: new THREE.Color(STORY_PALETTES[theme].openingCore),
    recordPos: new THREE.Vector3(),
    trailPt: new THREE.Vector3(),
    trailNext: new THREE.Vector3(),
    tangent: new THREE.Vector3(),
    side: new THREE.Vector3(),
    viewDir: new THREE.Vector3(),
    dummyPos: new THREE.Vector3(),
    dummyScale: new THREE.Vector3(),
    dummyRot: new THREE.Euler(),
    dummyQuat: new THREE.Quaternion(),
    dummyMat: new THREE.Matrix4(),
  });

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  const {
    cameraRig,
    recordCurve,
    blockGeo,
    blockMat,
    shardGeo,
    shardMat,
    recordCoreGeo,
    recordBandGeo,
    haloGeo,
    trailGeo,
    haloUniforms,
    trailUniforms,
    cardFaceGeo,
    cardEdgeGeo,
    shadowGeo,
    shadowTex,
    chaosSeeds,
    tableTargets,
    shelfTargets,
    insightTargets,
  } = useMemo(() => {
    const rig = createStoryCameraRig();
    const recCurve = createRecordCurve();

    const bGeo = createRoundedSlabGeometry(0.62, 0.24, 0.24, 0.055);
    const bMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.42,
      metalness: 0.14,
    });

    const sGeo = new THREE.BoxGeometry(0.24, 0.11, 0.14);
    const sMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.5,
      metalness: 0.08,
    });

    const rCoreGeo = createRoundedSlabGeometry(0.76, 0.26, 0.18, 0.11);
    const rBandGeo = createRoundedSlabGeometry(0.84, 0.31, 0.12, 0.13);

    const hGeo = new THREE.PlaneGeometry(2.6, 2.6);
    const hUniforms = {
      uColor: { value: new THREE.Color('#ff6b4a') },
      uOpacity: { value: 0.65 },
    };

    const tGeo = new THREE.BufferGeometry();
    const positions = new Float32Array((TRAIL_SEGMENTS + 1) * 2 * 3);
    const alphas = new Float32Array((TRAIL_SEGMENTS + 1) * 2);
    const indices: number[] = [];
    for (let i = 0; i <= TRAIL_SEGMENTS; i += 1) {
      const fade = Math.pow(1 - i / TRAIL_SEGMENTS, 1.85);
      alphas[i * 2] = fade;
      alphas[i * 2 + 1] = fade;
      if (i < TRAIL_SEGMENTS) {
        const a = i * 2;
        const b = a + 1;
        const c = a + 2;
        const d = a + 3;
        indices.push(a, b, c, b, d, c);
      }
    }
    tGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    tGeo.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));
    tGeo.setIndex(indices);
    const tUniforms = {
      uColor: { value: new THREE.Color('#ff6b4a') },
      uOpacity: { value: 0.85 },
    };

    const cFaceGeo = createRoundedSlabGeometry(3.15, 1.98, 0.06, 0.22);
    const cEdgeGeo = createCardEdgeGeometry(3.26, 2.09, 0.26, 0.07);

    // Radial soft shadow canvas texture (disposed on unmount)
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
      grad.addColorStop(0, 'rgba(0,0,0,0.42)');
      grad.addColorStop(0.55, 'rgba(0,0,0,0.16)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 128, 128);
    }
    const shTex = new THREE.CanvasTexture(canvas);
    const shGeo = new THREE.PlaneGeometry(4.4, 2.4);

    // Deterministic seeds for Chaos, Table, Pharmacy Shelves, and Insight Bars.
    const cSeeds: BlockChaosSeed[] = [];
    for (let i = 0; i < BLOCK_COUNT; i += 1) {
      const r1 = seeded(i * 4.1 + 1);
      const r2 = seeded(i * 6.3 + 2);
      const r3 = seeded(i * 8.7 + 3);
      const r4 = seeded(i * 10.9 + 4);
      const r5 = seeded(i * 12.1 + 5);
      const r6 = seeded(i * 14.3 + 6);
      cSeeds.push({
        pos: new THREE.Vector3(
          1.05 + (r1 - 0.5) * 4.2,
          0.08 + (r2 - 0.5) * 2.35,
          (r3 - 0.5) * 2.4,
        ),
        rot: new THREE.Euler((r4 - 0.5) * 1.15, (r5 - 0.5) * 1.35, (r6 - 0.5) * 0.9),
        spin: new THREE.Vector3(
          (r4 - 0.5) * 0.35,
          (r5 - 0.5) * 0.45,
          (r6 - 0.5) * 0.25,
        ),
      });
    }

    // 5 cols x 4 rows clean table for the 20 valid records.
    const tTargets: THREE.Vector3[] = [];
    for (let rank = 0; rank < VALID_LIST.length; rank += 1) {
      const col = rank % 5;
      const row = Math.floor(rank / 5);
      tTargets.push(
        new THREE.Vector3(
          TABLE_ORIGIN.x + (col - 2) * 0.72,
          TABLE_ORIGIN.y + (1.5 - row) * 0.36,
          TABLE_ORIGIN.z,
        ),
      );
    }

    // 3 shelf tiers for the 20 valid medicine boxes (leaving front-left middle open for hero).
    const sTargets: THREE.Vector3[] = [];
    const tierY = [1.02, 0.28, -0.46];
    const slots: Array<[number, number]> = [];
    for (let col = 0; col < 7; col += 1) slots.push([col, 0]);
    for (let col = 1; col < 7; col += 1) slots.push([col, 1]); // slot (0,1) reserved for hero FEFO box
    for (let col = 0; col < 7; col += 1) slots.push([col, 2]);
    for (let rank = 0; rank < VALID_LIST.length; rank += 1) {
      const [col, tier] = slots[rank];
      sTargets.push(
        new THREE.Vector3(
          SHELF_CENTER.x + (col - 3) * 0.68,
          tierY[tier] + 0.16,
          SHELF_CENTER.z + 0.08,
        ),
      );
    }

    // Insight: 10 ascending bars (ranks 0..9) + 10 accent cap slabs (ranks 10..19)
    const iTargets: Array<{ pos: THREE.Vector3; scale: THREE.Vector3; isCap: boolean }> = [];
    for (let rank = 0; rank < 10; rank += 1) {
      const barH = BAR_HEIGHTS[rank];
      const bx = INSIGHT_CENTER.x + (rank - 4.5) * 0.42;
      iTargets.push({
        pos: new THREE.Vector3(bx, INSIGHT_CENTER.y + barH * 0.5, INSIGHT_CENTER.z),
        scale: new THREE.Vector3(0.5, barH / 0.24, 1.32),
        isCap: false,
      });
    }
    for (let rank = 10; rank < 20; rank += 1) {
      const idx = rank - 10;
      const barH = BAR_HEIGHTS[idx];
      const bx = INSIGHT_CENTER.x + (idx - 4.5) * 0.42;
      iTargets.push({
        pos: new THREE.Vector3(bx, INSIGHT_CENTER.y + barH + 0.045, INSIGHT_CENTER.z),
        scale: new THREE.Vector3(0.51, 0.26, 1.34),
        isCap: true,
      });
    }

    return {
      cameraRig: rig,
      recordCurve: recCurve,
      blockGeo: bGeo,
      blockMat: bMat,
      shardGeo: sGeo,
      shardMat: sMat,
      recordCoreGeo: rCoreGeo,
      recordBandGeo: rBandGeo,
      haloGeo: hGeo,
      trailGeo: tGeo,
      haloUniforms: hUniforms,
      trailUniforms: tUniforms,
      cardFaceGeo: cFaceGeo,
      cardEdgeGeo: cEdgeGeo,
      shadowGeo: shGeo,
      shadowTex: shTex,
      chaosSeeds: cSeeds,
      tableTargets: tTargets,
      shelfTargets: sTargets,
      insightTargets: iTargets,
    };
  }, []);

  useEffect(() => {
    return () => {
      blockGeo.dispose();
      blockMat.dispose();
      shardGeo.dispose();
      shardMat.dispose();
      recordCoreGeo.dispose();
      recordBandGeo.dispose();
      haloGeo.dispose();
      trailGeo.dispose();
      cardFaceGeo.dispose();
      cardEdgeGeo.dispose();
      shadowGeo.dispose();
      shadowTex.dispose();
    };
  }, [
    blockGeo,
    blockMat,
    shardGeo,
    shardMat,
    recordCoreGeo,
    recordBandGeo,
    haloGeo,
    trailGeo,
    cardFaceGeo,
    cardEdgeGeo,
    shadowGeo,
    shadowTex,
  ]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const s = scratchRef.current;
    const palette = STORY_PALETTES[themeRef.current];
    const targetP = clamp01(progressRef.current);

    if (!s.snapped) {
      s.smoothProgress = targetP;
      s.snapped = true;
    } else {
      s.smoothProgress = THREE.MathUtils.damp(s.smoothProgress, targetP, 8.5, delta);
    }
    if (!paused) {
      s.idleTime += delta;
    }

    const p = s.smoothProgress;
    const shouldMountFloor = p >= 0.54 && p <= 0.9;
    if (shouldMountFloor !== insightMountedRef.current) {
      insightMountedRef.current = shouldMountFloor;
      setInsightMounted(shouldMountFloor);
    }

    // 1. Smooth theme & scene hue blending (no remount, no per-frame React state).
    const lerpRate = 1 - Math.exp(-delta * 6.5);
    s.targetBg.set(palette.stage);
    s.bgColor.lerp(s.targetBg, lerpRate);
    if (bgRef.current) bgRef.current.copy(s.bgColor);
    if (fogRef.current) {
      fogRef.current.color.copy(s.bgColor);
      fogRef.current.near = lerp(fogRef.current.near, palette.fogNear, lerpRate);
      fogRef.current.far = lerp(fogRef.current.far, palette.fogFar, lerpRate);
    }

    const huePair = sampleHuePair(p, palette);
    s.colorA.set(huePair.a);
    s.colorB.set(huePair.b);
    s.tempColor.copy(s.colorA).lerp(s.colorB, huePair.t);
    hueRef.current.lerp(s.tempColor, Math.min(1, lerpRate * 1.4));

    s.blockBase.lerp(s.tempColor.set(palette.blockBase), lerpRate);
    s.blockAlt.lerp(s.tempColor.set(palette.blockAlt), lerpRate);
    s.chaosColor.lerp(s.tempColor.set(palette.chaos), lerpRate);
    s.shelfBody.lerp(s.tempColor.set(palette.shelfBody), lerpRate);
    s.shelfRail.lerp(s.tempColor.set(palette.shelfRail), lerpRate);
    s.hemiSky.lerp(s.tempColor.set(palette.hemiSky), lerpRate);
    s.hemiGround.lerp(s.tempColor.set(palette.hemiGround), lerpRate);
    s.keyLight.lerp(s.tempColor.set(palette.keyLight), lerpRate);
    s.fillLight.lerp(s.tempColor.set(palette.fillLight), lerpRate);
    s.cardFace.lerp(s.tempColor.set(palette.deliveryCard), lerpRate);
    s.cardEdge.lerp(s.tempColor.set(palette.deliveryEdge), lerpRate);
    s.openingCore.lerp(s.tempColor.set(palette.openingCore), lerpRate);

    if (hemiRef.current) {
      hemiRef.current.color.copy(s.hemiSky);
      hemiRef.current.groundColor.copy(s.hemiGround);
      hemiRef.current.intensity = palette.isDark ? 1.15 : 1.45;
    }
    if (keyLightRef.current) {
      keyLightRef.current.color.copy(s.keyLight);
      keyLightRef.current.intensity = palette.isDark ? 2.1 : 1.65;
    }
    if (fillLightRef.current) {
      fillLightRef.current.color.copy(s.fillLight);
      fillLightRef.current.intensity = palette.isDark ? 1.05 : 0.85;
    }
    if (rimLightRef.current) {
      rimLightRef.current.color.copy(hueRef.current);
      rimLightRef.current.intensity = palette.isDark ? 2.85 : 0.85;
    }

    // 2. Smooth continuous camera curve + subtle pointer drift (zero shake).
    const aspect = state.size.width / Math.max(1, state.size.height);
    const desiredFov = cameraRig.sample(
      p,
      aspect,
      s.desiredPos,
      s.desiredTarget,
      isLandscapePhone,
    );
    const pointerAmt = paused || isPhone ? 0 : 0.24;
    s.desiredPos.x += pointerRef.current.x * pointerAmt;
    s.desiredPos.y -= pointerRef.current.y * pointerAmt * 0.65;

    s.camPos.x = THREE.MathUtils.damp(s.camPos.x, s.desiredPos.x, 9, delta);
    s.camPos.y = THREE.MathUtils.damp(s.camPos.y, s.desiredPos.y, 9, delta);
    s.camPos.z = THREE.MathUtils.damp(s.camPos.z, s.desiredPos.z, 9, delta);
    s.camTarget.x = THREE.MathUtils.damp(s.camTarget.x, s.desiredTarget.x, 9, delta);
    s.camTarget.y = THREE.MathUtils.damp(s.camTarget.y, s.desiredTarget.y, 9, delta);
    s.camTarget.z = THREE.MathUtils.damp(s.camTarget.z, s.desiredTarget.z, 9, delta);

    state.camera.position.copy(s.camPos);
    state.camera.lookAt(s.camTarget);
    if (state.camera instanceof THREE.PerspectiveCamera) {
      const nextFov = THREE.MathUtils.damp(s.currentFov, desiredFov, 7, delta);
      if (Math.abs(nextFov - state.camera.fov) > 0.01) {
        s.currentFov = nextFov;
        state.camera.fov = nextFov;
        state.camera.updateProjectionMatrix();
      }
    }

    // 3. Hero Record (always brightest object) + halo + parametric trail.
    sampleRecordPosition(recordCurve, p, s.recordPos);
    if (!paused) {
      const breathe = Math.sin(s.idleTime * 2.1) * 0.035;
      s.recordPos.y += breathe * (1 - rangeProgress(p, 0.9, 0.97));
    }

    const deliveryUnfold = rangeProgress(p, 0.9, 0.99);
    const pharmacyBox =
      rangeProgress(p, 0.42, 0.49) * (1 - rangeProgress(p, 0.6, 0.67));
    const ignition = smooth01((p + 0.02) / 0.06);

    if (recordGroupRef.current) {
      recordGroupRef.current.position.copy(s.recordPos);
      const scaleOut = 1 - rangeProgress(p, 0.93, 0.985);
      const sx = lerp(1.0, 0.88, pharmacyBox) * lerp(1.0, 3.6, deliveryUnfold) * scaleOut;
      const sy = lerp(1.0, 2.05, pharmacyBox) * lerp(1.0, 5.2, deliveryUnfold) * scaleOut;
      const sz = lerp(1.0, 2.3, pharmacyBox) * lerp(1.0, 0.35, deliveryUnfold) * scaleOut;
      recordGroupRef.current.scale.set(
        Math.max(0.001, sx * lerp(0.88, 1.0, ignition)),
        Math.max(0.001, sy * lerp(0.88, 1.0, ignition)),
        Math.max(0.001, sz * lerp(0.88, 1.0, ignition)),
      );
      recordGroupRef.current.rotation.set(
        Math.sin(p * Math.PI * 4) * 0.1 * (1 - deliveryUnfold),
        Math.cos(p * Math.PI * 2) * 0.16 * (1 - deliveryUnfold),
        paused ? 0 : Math.sin(s.idleTime * 1.4) * 0.04 * (1 - deliveryUnfold),
      );
    }

    if (recordCoreMatRef.current) {
      recordCoreMatRef.current.color.copy(s.openingCore);
      recordCoreMatRef.current.emissive.copy(
        palette.isDark ? s.openingCore : hueRef.current,
      );
      recordCoreMatRef.current.emissiveIntensity = palette.isDark
        ? lerp(1.6, 1.1, deliveryUnfold)
        : 0.06;
    }
    if (recordBandMatRef.current) {
      recordBandMatRef.current.color.copy(hueRef.current);
      recordBandMatRef.current.emissive.copy(hueRef.current);
      recordBandMatRef.current.emissiveIntensity = palette.isDark ? 1.5 : 0.14;
    }

    if (haloRef.current) {
      haloRef.current.position.copy(s.recordPos);
      haloRef.current.lookAt(state.camera.position);
      const pulse = paused ? 1.0 : 1.0 + Math.sin(s.idleTime * 2.6) * 0.08;
      const hScale = lerp(1.35, 0.9, pharmacyBox) * (1 - deliveryUnfold * 0.65) * pulse;
      haloRef.current.scale.setScalar(Math.max(0.001, hScale));
      const hMatInst = haloMatRef.current;
      if (hMatInst) {
        hMatInst.uniforms.uColor.value.copy(hueRef.current);
        hMatInst.uniforms.uOpacity.value =
          (palette.isDark ? 0.72 : 0.24) * (1 - deliveryUnfold);
      }
    }

    // Parametric trail ribbon — strictly derived from progress minus offset so reverse scrub is exact!
    if (trailRef.current) {
      const posAttr = trailGeo.getAttribute('position') as THREE.BufferAttribute;
      const trailOpacity =
        smooth01((p - 0.015) / 0.05) * (1 - smooth01((p - 0.9) / 0.06));
      trailRef.current.visible = trailOpacity > 0.01;
      if (trailRef.current.visible) {
        const tailSpan = 0.052;
        for (let i = 0; i <= TRAIL_SEGMENTS; i += 1) {
          const frac = i / TRAIL_SEGMENTS;
          const sp = Math.max(0, p - frac * tailSpan);
          const np = Math.max(0, sp - 0.004);
          sampleRecordPosition(recordCurve, sp, s.trailPt);
          sampleRecordPosition(recordCurve, np, s.trailNext);
          s.tangent.copy(s.trailPt).sub(s.trailNext);
          if (s.tangent.lengthSq() < 1e-6) s.tangent.set(0, 1, 0);
          s.tangent.normalize();
          s.viewDir.copy(state.camera.position).sub(s.trailPt).normalize();
          s.side.crossVectors(s.tangent, s.viewDir).normalize();
          const halfWidth = (1 - frac * 0.88) * 0.095;
          posAttr.setXYZ(
            i * 2,
            s.trailPt.x + s.side.x * halfWidth,
            s.trailPt.y + s.side.y * halfWidth,
            s.trailPt.z + s.side.z * halfWidth,
          );
          posAttr.setXYZ(
            i * 2 + 1,
            s.trailPt.x - s.side.x * halfWidth,
            s.trailPt.y - s.side.y * halfWidth,
            s.trailPt.z - s.side.z * halfWidth,
          );
        }
        posAttr.needsUpdate = true;
        const tMatInst = trailMatRef.current;
        if (tMatInst) {
          tMatInst.uniforms.uColor.value.copy(hueRef.current);
          tMatInst.uniforms.uOpacity.value =
            trailOpacity * (palette.isDark ? 0.85 : 0.38);
        }
      }
    }

    // 4. Single InstancedMesh (30 blocks) morphing across every scene with wave stagger.
    const blocks = blocksRef.current;
    const shards = shardsRef.current;
    if (blocks) {
      for (let i = 0; i < BLOCK_COUNT; i += 1) {
        const stagger = (i / BLOCK_COUNT) * 0.04;
        const burst = rangeProgress(p, 0.04 + stagger * 0.6, 0.12 + stagger * 0.7);
        const seed = chaosSeeds[i];

        const floatX = paused ? 0 : Math.sin(s.idleTime * 0.85 + i * 0.7) * 0.06;
        const floatY = paused ? 0 : Math.cos(s.idleTime * 0.95 + i * 0.55) * 0.07;
        const spinT = paused ? 0 : s.idleTime;

        const isBad = BAD_ROWS.has(i);
        if (isBad) {
          const toGate = rangeProgress(p, 0.21 + stagger * 0.5, 0.31 + stagger * 0.5);
          const reject = rangeProgress(p, 0.29 + stagger * 0.4, 0.41 + stagger * 0.4);
          const badIdx = BAD_RANK.get(i) ?? 0;

          s.dummyPos.set(
            lerp(s.recordPos.x, seed.pos.x + floatX, burst),
            lerp(s.recordPos.y, seed.pos.y + floatY, burst),
            lerp(s.recordPos.z, seed.pos.z, burst),
          );
          const gateTargetX = GATE_CENTER.x + ((badIdx % 5) - 2) * 0.42;
          const gateTargetY = GATE_CENTER.y + (Math.floor(badIdx / 5) - 0.5) * 0.36;
          s.dummyPos.x = lerp(s.dummyPos.x, gateTargetX, toGate);
          s.dummyPos.y = lerp(s.dummyPos.y, gateTargetY, toGate);
          s.dummyPos.z = lerp(s.dummyPos.z, GATE_CENTER.z + 0.35, toGate);

          // Rejected rows break outward and drop downward cleanly off-frame.
          s.dummyPos.x += (badIdx % 2 === 0 ? -1 : 1) * reject * (0.9 + (badIdx % 3) * 0.35);
          s.dummyPos.y -= reject * reject * 3.8;
          s.dummyPos.z += reject * 0.75;

          const baseScale = Math.max(0.001, burst * (1 - reject));
          s.dummyScale.set(baseScale, baseScale, baseScale);
          s.dummyRot.set(
            seed.rot.x + spinT * seed.spin.x + reject * 1.4,
            seed.rot.y + spinT * seed.spin.y - reject * 1.1,
            seed.rot.z + spinT * seed.spin.z + reject * 2.2,
          );

          // Tint clearly in chaos coral/crimson so invalid rows pop.
          s.tempColor.copy(s.chaosColor);
          blocks.setColorAt(i, s.tempColor);

          // Fracture shard companion mesh splits off at the scanning ring.
          if (shards) {
            if (reject > 0.02 && reject < 0.98) {
              const sScale = Math.sin(reject * Math.PI) * 0.95;
              s.dummyQuat.setFromEuler(
                new THREE.Euler(reject * 2.4, -reject * 2.0, badIdx),
              );
              s.dummyMat.compose(
                new THREE.Vector3(
                  s.dummyPos.x + (badIdx % 2 === 0 ? 0.28 : -0.28) * reject * 1.8,
                  s.dummyPos.y + 0.2 * reject,
                  s.dummyPos.z + 0.25 * reject,
                ),
                s.dummyQuat,
                new THREE.Vector3(sScale, sScale, sScale),
              );
              shards.setMatrixAt(badIdx, s.dummyMat);
              shards.setColorAt(badIdx, s.chaosColor);
            } else {
              s.dummyMat.makeScale(0.001, 0.001, 0.001);
              shards.setMatrixAt(badIdx, s.dummyMat);
            }
          }
        } else {
          const rank = VALID_RANK.get(i) ?? 0;
          const wave = (rank / VALID_LIST.length) * 0.045;
          const toTable = rangeProgress(p, 0.24 + wave, 0.39 + wave);
          const toShelf = rangeProgress(p, 0.42 + wave, 0.54 + wave);
          const toInsight = rangeProgress(p, 0.62 + wave, 0.74 + wave);
          const toSpiral = rangeLinear(p, 0.8 + wave * 0.5, 0.91 + wave * 0.3);
          const spiralEase = smooth01(toSpiral);
          const vanish = rangeProgress(p, 0.91, 0.96);

          // Start: Chaos
          let bx = lerp(s.recordPos.x, seed.pos.x + floatX, burst);
          let by = lerp(s.recordPos.y, seed.pos.y + floatY, burst);
          let bz = lerp(s.recordPos.z, seed.pos.z, burst);

          let sx = 1.0;
          let sy = 1.0;
          let sz = 1.0;

          let rx = seed.rot.x + spinT * seed.spin.x * (1 - toTable);
          let ry = seed.rot.y + spinT * seed.spin.y * (1 - toTable);
          let rz = seed.rot.z + spinT * seed.spin.z * (1 - toTable);

          // Blend into Gate Table (5x4)
          const tbl = tableTargets[rank];
          bx = lerp(bx, tbl.x, toTable);
          by = lerp(by, tbl.y, toTable);
          bz = lerp(bz, tbl.z, toTable);
          rx = lerp(rx, 0, toTable);
          ry = lerp(ry, 0, toTable);
          rz = lerp(rz, 0, toTable);

          // Blend into Pharmacy Shelves (medicine boxes)
          const shf = shelfTargets[rank];
          bx = lerp(bx, shf.x, toShelf);
          by = lerp(by, shf.y, toShelf);
          bz = lerp(bz, shf.z, toShelf);
          sx = lerp(sx, 0.86, toShelf);
          sy = lerp(sy, 1.85, toShelf);
          sz = lerp(sz, 1.42, toShelf);

          // Blend into Insight Bars over reflective floor
          const ins = insightTargets[rank];
          bx = lerp(bx, ins.pos.x, toInsight);
          by = lerp(by, ins.pos.y, toInsight);
          bz = lerp(bz, ins.pos.z, toInsight);
          sx = lerp(sx, ins.scale.x, toInsight);
          sy = lerp(sy, ins.scale.y, toInsight);
          sz = lerp(sz, ins.scale.z, toInsight);

          // Collapse: spiral smoothly into single record at DELIVERY_CENTER
          if (toSpiral > 0) {
            const dx = bx - DELIVERY_CENTER.x;
            const dz = bz - DELIVERY_CENTER.z;
            const radius = Math.hypot(dx, dz) * (1 - spiralEase);
            const theta = Math.atan2(dz, dx) + spiralEase * Math.PI * 2.5 + rank * 0.08;
            bx = DELIVERY_CENTER.x + Math.cos(theta) * radius;
            bz = DELIVERY_CENTER.z + Math.sin(theta) * radius;
            by = lerp(by, DELIVERY_CENTER.y, spiralEase);
            ry += spiralEase * Math.PI * 1.4;
          }

          const finalScale = Math.max(0.001, burst * (1 - vanish));
          s.dummyPos.set(bx, by, bz);
          s.dummyScale.set(sx * finalScale, sy * finalScale, sz * finalScale);
          s.dummyRot.set(rx, ry, rz);

          // Readable slate/porcelain body blended gently with scene hue (zero dark crush).
          const isCap = ins.isCap && toInsight > 0.35;
          const baseCol = rank % 3 === 0 ? s.blockAlt : s.blockBase;
          s.tempColor.copy(baseCol).lerp(hueRef.current, isCap ? 0.88 : palette.isDark ? 0.32 : 0.24);
          blocks.setColorAt(i, s.tempColor);
        }

        s.dummyQuat.setFromEuler(s.dummyRot);
        s.dummyMat.compose(s.dummyPos, s.dummyQuat, s.dummyScale);
        blocks.setMatrixAt(i, s.dummyMat);
      }
      blocks.instanceMatrix.needsUpdate = true;
      if (blocks.instanceColor) blocks.instanceColor.needsUpdate = true;
      if (shards) {
        shards.instanceMatrix.needsUpdate = true;
        if (shards.instanceColor) shards.instanceColor.needsUpdate = true;
      }
    }

    // 5. Gate glass scanning ring (20-45%)
    if (gateGroupRef.current) {
      const gateVis =
        rangeProgress(p, 0.2, 0.27) * (1 - rangeProgress(p, 0.39, 0.46));
      gateGroupRef.current.visible = gateVis > 0.01;
      gateGroupRef.current.scale.setScalar(Math.max(0.001, gateVis));
      if (gateRingMatRef.current) {
        gateRingMatRef.current.color.copy(hueRef.current);
        gateRingMatRef.current.emissive.copy(hueRef.current);
        gateRingMatRef.current.emissiveIntensity = palette.isDark ? 0.7 : 0.16;
      }
      if (gateScanMatRef.current && gateScanRef.current) {
        gateScanMatRef.current.color.copy(hueRef.current);
        gateScanMatRef.current.opacity = gateVis * (palette.isDark ? 0.85 : 0.58);
        gateScanRef.current.rotation.z = paused ? 0 : s.idleTime * 0.6;
      }
    }

    // 6. Pharmacy shelves (38-66%)
    if (shelvesGroupRef.current) {
      const shelfVis =
        rangeProgress(p, 0.39, 0.46) * (1 - rangeProgress(p, 0.6, 0.67));
      shelvesGroupRef.current.visible = shelfVis > 0.01;
      shelvesGroupRef.current.scale.set(1, Math.max(0.001, shelfVis), 1);
      if (shelfBodyMatRef.current) shelfBodyMatRef.current.color.copy(s.shelfBody);
      if (shelfRailMatRef.current) shelfRailMatRef.current.color.copy(s.shelfRail);
    }

    // 7. Soft contact shadow disc (Pharmacy / Insight / Delivery)
    if (shadowDiscRef.current && shadowDiscMatRef.current) {
      const sPharm = rangeProgress(p, 0.44, 0.5) * (1 - rangeProgress(p, 0.6, 0.66));
      const sIns = rangeProgress(p, 0.64, 0.72) * (1 - rangeProgress(p, 0.82, 0.89));
      const sDel = rangeProgress(p, 0.92, 0.98);
      const vis = Math.max(sPharm * 0.65, sIns * 0.8, sDel * 0.55);
      shadowDiscRef.current.visible = vis > 0.02;
      shadowDiscMatRef.current.opacity = vis * (palette.isDark ? 0.48 : 0.28);
      if (sPharm > 0.1) {
        shadowDiscRef.current.position.set(1.15, -0.78, -2.55);
        shadowDiscRef.current.scale.set(0.6, 0.5, 1);
      } else if (sDel > 0.1) {
        shadowDiscRef.current.position.set(DELIVERY_CENTER.x, -1.25, DELIVERY_CENTER.z);
        shadowDiscRef.current.scale.set(0.95, 0.55, 1);
      } else {
        shadowDiscRef.current.position.set(INSIGHT_CENTER.x, INSIGHT_CENTER.y + 0.01, INSIGHT_CENTER.z);
        shadowDiscRef.current.scale.set(1.25, 0.85, 1);
      }
    }

    // 8. Delivery unfolded white glass card with coral/crimson rim
    if (cardGroupRef.current) {
      cardGroupRef.current.visible = deliveryUnfold > 0.01;
      const cardPop = smooth01(deliveryUnfold);
      cardGroupRef.current.scale.set(
        Math.max(0.001, cardPop),
        Math.max(0.001, lerp(0.18, 1.0, cardPop)),
        Math.max(0.001, cardPop),
      );
      cardGroupRef.current.rotation.set(
        paused ? 0 : pointerRef.current.y * -0.045,
        paused ? 0 : pointerRef.current.x * 0.065,
        0,
      );
      if (cardFaceMatRef.current) {
        cardFaceMatRef.current.color.copy(s.cardFace);
        cardFaceMatRef.current.emissive.copy(s.cardFace);
        cardFaceMatRef.current.emissiveIntensity = palette.isDark ? 0.28 : 0.02;
      }
      if (cardEdgeMatRef.current) {
        cardEdgeMatRef.current.color.copy(s.cardEdge);
        cardEdgeMatRef.current.emissive.copy(s.cardEdge);
        cardEdgeMatRef.current.emissiveIntensity = palette.isDark ? 1.35 : 0.14;
      }
    }
  });

  const palette = STORY_PALETTES[theme];

  return (
    <>
      <color ref={bgRef} attach="background" args={[palette.stage]} />
      <fog ref={fogRef} attach="fog" args={[palette.stage, palette.fogNear, palette.fogFar]} />

      {/* Three-point lighting + strong scene-hued rim light so dark faces stay clear */}
      <hemisphereLight
        ref={hemiRef}
        args={[palette.hemiSky, palette.hemiGround, palette.isDark ? 1.15 : 1.45]}
      />
      <directionalLight
        ref={keyLightRef}
        position={[5.5, 6.2, 6.0]}
        intensity={palette.isDark ? 2.1 : 1.65}
        color={palette.keyLight}
      />
      <directionalLight
        ref={fillLightRef}
        position={[-6.0, 2.2, 4.0]}
        intensity={palette.isDark ? 1.05 : 0.85}
        color={palette.fillLight}
      />
      <directionalLight
        ref={rimLightRef}
        position={[-4.2, 5.4, -9.5]}
        intensity={palette.isDark ? 2.85 : 1.4}
        color={palette.chaos}
      />

      {/* Screen-space 2px x 5-8px capsule dash particles behind the stage */}
      <StoryParticles
        count={particleCount}
        paused={paused}
        hueRef={hueRef}
        pointerRef={pointerRef}
      />

      {/* Single continuous InstancedMesh morphing across all scenes */}
      <instancedMesh ref={blocksRef} args={[blockGeo, blockMat, BLOCK_COUNT]} />

      {/* Gate fracture shards for rejected rows */}
      <instancedMesh ref={shardsRef} args={[shardGeo, shardMat, BAD_LIST.length]} />

      {/* Gate glass scanning ring */}
      <group
        ref={gateGroupRef}
        position={[GATE_CENTER.x, GATE_CENTER.y, GATE_CENTER.z]}
        rotation={[0, -0.35, 0]}
        visible={false}
      >
        <mesh>
          <torusGeometry args={[1.38, 0.08, 24, 64]} />
          <meshPhysicalMaterial
            ref={gateRingMatRef}
            color={palette.gate}
            emissive={palette.gate}
            emissiveIntensity={palette.isDark ? 0.7 : 0.32}
            roughness={0.14}
            metalness={0.15}
            transparent
            opacity={0.78}
            clearcoat={1}
          />
        </mesh>
        <mesh ref={gateScanRef}>
          <ringGeometry args={[1.21, 1.255, 64]} />
          <meshBasicMaterial
            ref={gateScanMatRef}
            color={palette.gate}
            transparent
            opacity={0.75}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Pharmacy shelves (3 tiers) */}
      <group
        ref={shelvesGroupRef}
        position={[SHELF_CENTER.x, SHELF_CENTER.y, SHELF_CENTER.z]}
        visible={false}
      >
        {[0.6, -0.14, -0.88].map((yPos) => (
          <group key={yPos} position={[0, yPos, 0]}>
            <mesh>
              <boxGeometry args={[5.0, 0.08, 0.72]} />
              <meshStandardMaterial
                ref={yPos === 0.6 ? shelfBodyMatRef : undefined}
                color={palette.shelfBody}
                roughness={0.55}
                metalness={0.16}
              />
            </mesh>
            <mesh position={[0, 0.015, 0.365]}>
              <boxGeometry args={[5.0, 0.04, 0.03]} />
              <meshStandardMaterial
                ref={yPos === 0.6 ? shelfRailMatRef : undefined}
                color={palette.shelfRail}
                roughness={0.4}
                metalness={0.3}
              />
            </mesh>
          </group>
        ))}
        <mesh position={[-2.48, -0.12, -0.26]}>
          <boxGeometry args={[0.1, 2.35, 0.16]} />
          <meshStandardMaterial color={palette.shelfRail} roughness={0.5} metalness={0.25} />
        </mesh>
        <mesh position={[2.48, -0.12, -0.26]}>
          <boxGeometry args={[0.1, 2.35, 0.16]} />
          <meshStandardMaterial color={palette.shelfRail} roughness={0.5} metalness={0.25} />
        </mesh>
      </group>

      {/* Insight reflective floor — mounted only in [54%, 90%], full reflector desktop-only */}
      {insightMounted ? (
        <mesh
          position={[INSIGHT_CENTER.x, INSIGHT_CENTER.y, INSIGHT_CENTER.z]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[12, 8]} />
          {!isPhone && useReflector ? (
            <MeshReflectorMaterial
              resolution={512}
              blur={[160, 48]}
              mixBlur={0.85}
              mixStrength={palette.isDark ? 0.62 : 0.32}
              mirror={0.34}
              roughness={0.34}
              metalness={0.18}
              color={palette.floorBase}
            />
          ) : (
            <meshPhysicalMaterial
              color={palette.floorBase}
              roughness={0.24}
              metalness={0.34}
              clearcoat={0.65}
              clearcoatRoughness={0.22}
            />
          )}
        </mesh>
      ) : null}

      {/* Soft procedural contact shadow disc */}
      <mesh
        ref={shadowDiscRef}
        geometry={shadowGeo}
        rotation={[-Math.PI / 2, 0, 0]}
        visible={false}
      >
        <meshBasicMaterial
          ref={shadowDiscMatRef}
          map={shadowTex}
          transparent
          opacity={0.38}
          depthWrite={false}
        />
      </mesh>

      {/* Parametric tapered trail ribbon — key remounts material on theme flip so blending stays exact */}
      <mesh ref={trailRef} geometry={trailGeo} frustumCulled={false}>
        <shaderMaterial
          key={`trail-${theme}`}
          ref={trailMatRef}
          vertexShader={TRAIL_VERTEX}
          fragmentShader={TRAIL_FRAGMENT}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={palette.isDark ? THREE.AdditiveBlending : THREE.NormalBlending}
          uniforms={trailUniforms}
        />
      </mesh>

      {/* Adaptive halo behind the hero record (additive glow on dark, soft tinted aura on cream) */}
      <mesh ref={haloRef} geometry={haloGeo} renderOrder={2}>
        <shaderMaterial
          key={`halo-${theme}`}
          ref={haloMatRef}
          vertexShader={HALO_VERTEX}
          fragmentShader={HALO_FRAGMENT}
          transparent
          depthWrite={false}
          blending={palette.isDark ? THREE.AdditiveBlending : THREE.NormalBlending}
          uniforms={haloUniforms}
        />
      </mesh>

      {/* Hero glowing data record (always brightest object) */}
      <group ref={recordGroupRef} renderOrder={3}>
        <mesh geometry={recordCoreGeo}>
          <meshStandardMaterial
            ref={recordCoreMatRef}
            color={palette.openingCore}
            emissive={palette.isDark ? palette.openingCore : palette.chaos}
            emissiveIntensity={palette.isDark ? 1.5 : 0.06}
            roughness={0.2}
            metalness={0.1}
          />
        </mesh>
        <mesh geometry={recordBandGeo}>
          <meshStandardMaterial
            ref={recordBandMatRef}
            color={palette.chaos}
            emissive={palette.chaos}
            emissiveIntensity={palette.isDark ? 1.4 : 0.14}
            roughness={0.28}
            metalness={0.2}
          />
        </mesh>
      </group>

      {/* Delivery unfolded glass card (white face with coral/crimson glowing edge) */}
      <group
        ref={cardGroupRef}
        position={[DELIVERY_CENTER.x, DELIVERY_CENTER.y, DELIVERY_CENTER.z]}
        visible={false}
      >
        <mesh geometry={cardFaceGeo}>
          <meshPhysicalMaterial
            ref={cardFaceMatRef}
            color={palette.deliveryCard}
            emissive={palette.deliveryCard}
            emissiveIntensity={palette.isDark ? 0.28 : 0.02}
            roughness={0.18}
            metalness={0.04}
            transparent
            opacity={0.95}
            clearcoat={0.9}
          />
        </mesh>
        <mesh geometry={cardEdgeGeo}>
          <meshStandardMaterial
            ref={cardEdgeMatRef}
            color={palette.deliveryEdge}
            emissive={palette.deliveryEdge}
            emissiveIntensity={palette.isDark ? 1.35 : 0.14}
            roughness={0.25}
            metalness={0.15}
          />
        </mesh>
      </group>
    </>
  );
}
