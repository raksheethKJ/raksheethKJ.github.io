import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { Theme } from '@/hooks/useTheme';
import { StoryParticles } from '@/scene/StoryParticles';
import { STORY_PALETTES } from '@/scene/storyPalette';
import { createCameraCurves } from '@/scene/storyPath';
import { rangeProgress } from '@/scene/storyProgress';

export interface StorySceneProps {
  theme: Theme;
  progressRef: RefObject<number>;
  pointerRef: RefObject<{ x: number; y: number }>;
  particleCount: number;
}

const ITEM_COUNT = 10; // 0..7 valid records (0 = warm hero/FEFO record), 8..9 bad/duplicate CSV rows

interface Pose {
  pos: [number, number, number];
  rot: [number, number, number];
  scale: [number, number, number];
}

// Scene 1: Scattered crooked CSV row tiles (8 valid + 2 bad/duplicate at indices 8,9)
const ARRIVAL_POSES: readonly Pose[] = [
  { pos: [-1.45, 1.15, 0.35], rot: [0.12, -0.22, -0.14], scale: [1.18, 0.14, 0.44] },
  { pos: [1.15, 0.92, -0.45], rot: [-0.08, 0.34, 0.18], scale: [1.08, 0.12, 0.42] },
  { pos: [-1.95, 0.12, -0.7], rot: [0.14, 0.18, 0.24], scale: [1.05, 0.12, 0.42] },
  { pos: [0.15, 0.38, 0.65], rot: [-0.15, -0.28, 0.08], scale: [1.1, 0.12, 0.42] },
  { pos: [1.85, -0.15, 0.25], rot: [0.18, -0.15, -0.22], scale: [1.06, 0.12, 0.42] },
  { pos: [-0.85, -0.58, 0.5], rot: [-0.1, 0.26, -0.12], scale: [1.08, 0.12, 0.42] },
  { pos: [0.75, -0.82, -0.6], rot: [0.1, -0.32, 0.16], scale: [1.06, 0.12, 0.42] },
  { pos: [-0.05, 1.38, -0.85], rot: [-0.12, 0.14, -0.09], scale: [1.06, 0.12, 0.42] },
  // Bad / duplicate rows (peel away past the glass gate)
  { pos: [1.52, 0.52, 0.55], rot: [0.35, 0.42, 0.48], scale: [1.05, 0.12, 0.42] },
  { pos: [-1.52, -0.95, -0.3], rot: [-0.28, -0.36, -0.42], scale: [1.05, 0.12, 0.42] },
];

// Scene 2: Clean aligned 2 x 4 table grid
const TABLE_POSES: readonly Pose[] = Array.from({ length: 8 }, (_, i) => {
  const col = i % 2;
  const row = Math.floor(i / 2);
  return {
    pos: [col === 0 ? -0.78 : 0.78, 0.78 - row * 0.5, 0],
    rot: [0, 0, 0],
    scale: [1.28, 0.14, 0.48],
  };
});

// Scene 3: Medicine boxes on two minimalist shelves; index 0 (warm, expiring first) slides forward on +Z
const SHELF_POSES: readonly Pose[] = Array.from({ length: 8 }, (_, i) => {
  const shelfIdx = i < 4 ? 0 : 1;
  const slot = i % 4;
  return {
    pos: [-1.42 + slot * 0.95, shelfIdx === 0 ? 0.56 : -0.48, 0],
    rot: [0, 0, 0],
    scale: [0.74, 0.56, 0.54],
  };
});

// Scene 4: Illustrative ascending insight bars seated on baseline y = -0.85 (no numeric figures)
const BAR_HEIGHTS = [0.62, 0.88, 0.74, 1.12, 1.46, 1.28, 1.72, 2.08] as const;
const BAR_BASELINE = -0.85;

function lerpVal(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function StoryScene({
  theme,
  progressRef,
  pointerRef,
  particleCount,
}: StorySceneProps) {
  const invalidate = useThree((s) => s.invalidate);
  const smoothedRef = useRef(0);
  const snappedRef = useRef(false);
  const themeRef = useRef<Theme>(theme);
  const itemRefs = useRef<Array<THREE.Mesh | null>>([]);
  const itemMatRefs = useRef<Array<THREE.MeshStandardMaterial | null>>([]);
  const gateGlassMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const gateFrameTopMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const gateFrameBotMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const shelfTopMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const shelfBotMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const baselineMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const cardTrimMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const bgColorRef = useRef<THREE.Color>(null);
  const fogRef = useRef<THREE.Fog>(null);
  const gateGroupRef = useRef<THREE.Group>(null);
  const shelvesGroupRef = useRef<THREE.Group>(null);
  const baselineMeshRef = useRef<THREE.Mesh>(null);
  const cardTrimRef = useRef<THREE.Mesh>(null);
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const keyRef = useRef<THREE.DirectionalLight>(null);
  const fillRef = useRef<THREE.DirectionalLight>(null);

  const [initialPalette] = useState(() => STORY_PALETTES[theme]);
  const curves = useMemo(() => createCameraCurves(), []);
  const tmpPos = useMemo(() => new THREE.Vector3(), []);
  const tmpTarget = useMemo(() => new THREE.Vector3(), []);
  const tmpOffset = useMemo(() => new THREE.Vector3(), []);

  // Shared procedural rounded-box geometries (disposed cleanly on unmount).
  const unitGeometry = useMemo(() => new RoundedBoxGeometry(1, 1, 1, 3, 0.08), []);
  const gateGlassGeo = useMemo(() => new RoundedBoxGeometry(0.1, 2.6, 2.9, 2, 0.03), []);
  const gateBarGeo = useMemo(() => new RoundedBoxGeometry(0.16, 0.1, 3.05, 2, 0.02), []);
  const shelfGeo = useMemo(() => new RoundedBoxGeometry(4.15, 0.09, 1.1, 2, 0.03), []);
  const baselineGeo = useMemo(() => new RoundedBoxGeometry(5.1, 0.06, 1.0, 2, 0.02), []);
  const trimGeo = useMemo(() => new RoundedBoxGeometry(0.55, 0.16, 0.08, 2, 0.04), []);

  const targetColorsRef = useRef({
    bg: new THREE.Color(initialPalette.background),
    fog: new THREE.Color(initialPalette.fog),
    tileValid: new THREE.Color(initialPalette.tileValid),
    tileAlt: new THREE.Color(initialPalette.tileAlt),
    tileBad: new THREE.Color(initialPalette.tileBad),
    gateGlass: new THREE.Color(initialPalette.gateGlass),
    gateFrame: new THREE.Color(initialPalette.gateFrame),
    shelf: new THREE.Color(initialPalette.shelf),
    boxBody: new THREE.Color(initialPalette.boxBody),
    boxAccent: new THREE.Color(initialPalette.boxAccent),
    barBase: new THREE.Color(initialPalette.barBase),
    barAccent: new THREE.Color(initialPalette.barAccent),
    warm: new THREE.Color(initialPalette.warm),
    cardFace: new THREE.Color(initialPalette.cardFace),
    ambientLight: new THREE.Color(initialPalette.ambientLight),
    keyLight: new THREE.Color(initialPalette.keyLight),
    fillLight: new THREE.Color(initialPalette.fillLight),
  });
  const particleTargetRef = useRef(new THREE.Color(initialPalette.particle));

  useEffect(() => {
    themeRef.current = theme;
    const p = STORY_PALETTES[theme];
    const t = targetColorsRef.current;
    t.bg.set(p.background);
    t.fog.set(p.fog);
    t.tileValid.set(p.tileValid);
    t.tileAlt.set(p.tileAlt);
    t.tileBad.set(p.tileBad);
    t.gateGlass.set(p.gateGlass);
    t.gateFrame.set(p.gateFrame);
    t.shelf.set(p.shelf);
    t.boxBody.set(p.boxBody);
    t.boxAccent.set(p.boxAccent);
    t.barBase.set(p.barBase);
    t.barAccent.set(p.barAccent);
    t.warm.set(p.warm);
    t.cardFace.set(p.cardFace);
    t.ambientLight.set(p.ambientLight);
    t.keyLight.set(p.keyLight);
    t.fillLight.set(p.fillLight);
    particleTargetRef.current.set(p.particle);
    invalidate();
  }, [theme, invalidate]);

  useEffect(() => {
    const itemMats = itemMatRefs.current;
    const gateGlass = gateGlassMatRef.current;
    const gateFrameTop = gateFrameTopMatRef.current;
    const gateFrameBot = gateFrameBotMatRef.current;
    const shelfTop = shelfTopMatRef.current;
    const shelfBot = shelfBotMatRef.current;
    const baselineMat = baselineMatRef.current;
    const cardTrimMat = cardTrimMatRef.current;
    return () => {
      unitGeometry.dispose();
      gateGlassGeo.dispose();
      gateBarGeo.dispose();
      shelfGeo.dispose();
      baselineGeo.dispose();
      trimGeo.dispose();
      for (const m of itemMats) m?.dispose();
      gateGlass?.dispose();
      gateFrameTop?.dispose();
      gateFrameBot?.dispose();
      shelfTop?.dispose();
      shelfBot?.dispose();
      baselineMat?.dispose();
      cardTrimMat?.dispose();
    };
  }, [unitGeometry, gateGlassGeo, gateBarGeo, shelfGeo, baselineGeo, trimGeo]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const lerpFactor = 1 - Math.exp(-6 * dt);
    const targetP = Math.min(1, Math.max(0, progressRef.current));
    if (!snappedRef.current) {
      snappedRef.current = true;
      smoothedRef.current = targetP;
    }
    const p = THREE.MathUtils.damp(smoothedRef.current, targetP, 5.5, dt);
    smoothedRef.current = p;

    const tc = targetColorsRef.current;
    bgColorRef.current?.lerp(tc.bg, lerpFactor);
    fogRef.current?.color.lerp(tc.fog, lerpFactor);
    ambientRef.current?.color.lerp(tc.ambientLight, lerpFactor);
    keyRef.current?.color.lerp(tc.keyLight, lerpFactor);
    fillRef.current?.color.lerp(tc.fillLight, lerpFactor);
    gateGlassMatRef.current?.color.lerp(tc.gateGlass, lerpFactor);
    gateFrameTopMatRef.current?.color.lerp(tc.gateFrame, lerpFactor);
    gateFrameBotMatRef.current?.color.lerp(tc.gateFrame, lerpFactor);
    shelfTopMatRef.current?.color.lerp(tc.shelf, lerpFactor);
    shelfBotMatRef.current?.color.lerp(tc.shelf, lerpFactor);
    baselineMatRef.current?.color.lerp(tc.shelf, lerpFactor);
    cardTrimMatRef.current?.color.lerp(tc.warm, lerpFactor);

    // Camera along single authored spline with responsive portrait pullback.
    curves.positionCurve.getPointAt(p, tmpPos);
    curves.targetCurve.getPointAt(p, tmpTarget);
    const aspect = state.size.width / Math.max(1, state.size.height);
    const pullback = aspect < 0.85 ? 1.38 : aspect < 1.1 ? 1.16 : 1.0;
    tmpOffset.copy(tmpPos).sub(tmpTarget).multiplyScalar(pullback);
    state.camera.position.copy(tmpTarget).add(tmpOffset);
    state.camera.position.x += pointerRef.current.x * 0.14;
    state.camera.position.y += -pointerRef.current.y * 0.09;
    state.camera.lookAt(tmpTarget);

    // Phase weights:
    // 1 -> 2 Cleaning (0.14..0.34)
    // 2 -> 3 Pharmacy (0.36..0.52)
    // FEFO slide-out (0.45..0.57)
    // 3 -> 4 Insight bars (0.58..0.75)
    // 4 -> 5 Delivery card (0.78..0.94)
    const toTable = rangeProgress(p, 0.14, 0.34);
    const toShelf = rangeProgress(p, 0.36, 0.52);
    const fefoOut = rangeProgress(p, 0.45, 0.57);
    const toBars = rangeProgress(p, 0.58, 0.75);
    const toCard = rangeProgress(p, 0.78, 0.94);

    // Props visibility (gate, shelves, baseline, card trim)
    const gateOpacity =
      rangeProgress(p, 0.14, 0.22) * (1 - rangeProgress(p, 0.36, 0.44));
    if (gateGlassMatRef.current) {
      gateGlassMatRef.current.opacity =
        gateOpacity * (themeRef.current === 'dark' ? 0.28 : 0.34);
    }
    if (gateFrameTopMatRef.current) {
      gateFrameTopMatRef.current.opacity = gateOpacity * 0.82;
    }
    if (gateFrameBotMatRef.current) {
      gateFrameBotMatRef.current.opacity = gateOpacity * 0.82;
    }
    if (gateGroupRef.current) {
      gateGroupRef.current.visible = gateOpacity > 0.01;
    }

    const shelfOpacity =
      rangeProgress(p, 0.36, 0.44) * (1 - rangeProgress(p, 0.57, 0.65));
    if (shelfTopMatRef.current) {
      shelfTopMatRef.current.opacity = shelfOpacity;
    }
    if (shelfBotMatRef.current) {
      shelfBotMatRef.current.opacity = shelfOpacity;
    }
    if (shelvesGroupRef.current) {
      shelvesGroupRef.current.visible = shelfOpacity > 0.01;
      shelvesGroupRef.current.position.y = lerpVal(-0.22, 0, shelfOpacity);
    }

    const baselineOpacity =
      rangeProgress(p, 0.58, 0.66) * (1 - rangeProgress(p, 0.78, 0.86));
    if (baselineMatRef.current) {
      baselineMatRef.current.opacity = baselineOpacity;
    }
    if (baselineMeshRef.current) {
      baselineMeshRef.current.visible = baselineOpacity > 0.01;
    }

    const trimOpacity = rangeProgress(p, 0.86, 0.96);
    if (cardTrimMatRef.current) {
      cardTrimMatRef.current.opacity = trimOpacity;
    }
    if (cardTrimRef.current) {
      cardTrimRef.current.visible = trimOpacity > 0.01;
    }

    const idleTime = state.clock.elapsedTime;

    for (let i = 0; i < ITEM_COUNT; i += 1) {
      const mesh = itemRefs.current[i];
      const mat = itemMatRefs.current[i];
      if (!mesh || !mat) continue;

      if (i >= 8) {
        // Bad / duplicate CSV rows peel downward & vanish past the cleaning gate.
        const a = ARRIVAL_POSES[i];
        const peel = rangeProgress(p, 0.16 + (i - 8) * 0.03, 0.34 + (i - 8) * 0.03);
        const drift = Math.sin(idleTime * 0.9 + i) * 0.04 * (1 - peel);
        mesh.position.set(
          a.pos[0] + (i === 8 ? 1.45 : -1.45) * peel,
          a.pos[1] + drift - peel * 2.4,
          a.pos[2] - peel * 1.1,
        );
        mesh.rotation.set(
          a.rot[0] + peel * 0.9,
          a.rot[1] + peel * 0.55,
          a.rot[2] + (i === 8 ? 0.8 : -0.8) * peel,
        );
        const shrink = Math.max(0.001, 1 - peel);
        mesh.scale.set(a.scale[0] * shrink, a.scale[1] * shrink, a.scale[2] * shrink);
        mat.opacity = 1 - peel;
        mat.color.lerp(tc.tileBad, lerpFactor);
        mesh.visible = peel < 0.99;
        continue;
      }

      const a = ARRIVAL_POSES[i];
      const tb = TABLE_POSES[i];
      const sh = SHELF_POSES[i];
      const barH = BAR_HEIGHTS[i];
      const barX = -2.1 + i * 0.6;
      const barY = BAR_BASELINE + barH / 2;

      // Blend pose continuously across 1 -> 2 -> 3 -> 4 -> 5
      const bob = Math.sin(idleTime * 0.85 + i * 0.9) * 0.05 * (1 - toTable);
      let x = lerpVal(a.pos[0], tb.pos[0], toTable);
      let y = lerpVal(a.pos[1] + bob, tb.pos[1], toTable);
      let z = lerpVal(a.pos[2], tb.pos[2], toTable);
      let rx = lerpVal(a.rot[0], tb.rot[0], toTable);
      let ry = lerpVal(a.rot[1], tb.rot[1], toTable);
      let rz = lerpVal(a.rot[2], tb.rot[2], toTable);
      let sx = lerpVal(a.scale[0], tb.scale[0], toTable);
      let sy = lerpVal(a.scale[1], tb.scale[1], toTable);
      let sz = lerpVal(a.scale[2], tb.scale[2], toTable);

      // 2 -> 3 Pharmacy shelves & boxes
      x = lerpVal(x, sh.pos[0], toShelf);
      y = lerpVal(y, sh.pos[1], toShelf);
      z = lerpVal(z, sh.pos[2] + (i === 0 ? fefoOut * 1.15 : 0), toShelf);
      rx = lerpVal(rx, sh.rot[0], toShelf);
      ry = lerpVal(ry, sh.rot[1], toShelf);
      rz = lerpVal(rz, sh.rot[2], toShelf);
      sx = lerpVal(sx, sh.scale[0], toShelf);
      sy = lerpVal(sy, sh.scale[1], toShelf);
      sz = lerpVal(sz, sh.scale[2], toShelf);

      // 3 -> 4 Insight bars (no figures, illustrative growth)
      x = lerpVal(x, barX, toBars);
      y = lerpVal(y, barY, toBars);
      z = lerpVal(z, 0, toBars);
      sx = lerpVal(sx, 0.42, toBars);
      sy = lerpVal(sy, barH, toBars);
      sz = lerpVal(sz, 0.42, toBars);

      // 4 -> 5 Delivery card (items 1..7 fold into record 0; record 0 unfolds into identity card)
      if (i === 0) {
        x = lerpVal(x, 0, toCard);
        y = lerpVal(y, 0, toCard);
        z = lerpVal(z, 0, toCard);
        rx = lerpVal(rx, 0, toCard);
        ry = lerpVal(ry, Math.sin(idleTime * 0.45) * 0.04 * toCard, toCard);
        rz = lerpVal(rz, 0, toCard);
        sx = lerpVal(sx, 3.25, toCard);
        sy = lerpVal(sy, 1.92, toCard);
        sz = lerpVal(sz, 0.14, toCard);
        mesh.visible = true;
      } else {
        const fold = Math.max(0.001, 1 - toCard);
        x = lerpVal(x, 0, toCard);
        y = lerpVal(y, 0, toCard);
        z = lerpVal(z, -0.08, toCard);
        sx *= fold;
        sy *= fold;
        sz *= fold;
        mesh.visible = toCard < 0.985;
      }

      mesh.position.set(x, y, z);
      mesh.rotation.set(rx, ry, rz);
      mesh.scale.set(sx, sy, sz);

      // Smoothly transition item colors across phases & themes
      if (i === 0) {
        const target = toCard > 0.45 ? tc.cardFace : tc.warm;
        mat.color.lerp(target, lerpFactor);
      } else if (toBars > 0.4) {
        mat.color.lerp(i === 7 ? tc.barAccent : tc.barBase, lerpFactor);
      } else if (toShelf > 0.4) {
        mat.color.lerp(i % 2 === 0 ? tc.boxBody : tc.boxAccent, lerpFactor);
      } else {
        mat.color.lerp(i % 2 === 0 ? tc.tileValid : tc.tileAlt, lerpFactor);
      }
    }
  });

  return (
    <>
      <color ref={bgColorRef} attach="background" args={[initialPalette.background]} />
      <fog ref={fogRef} attach="fog" args={[initialPalette.fog, 10.5, 22]} />

      <ambientLight ref={ambientRef} intensity={0.95} color={initialPalette.ambientLight} />
      <directionalLight
        ref={keyRef}
        position={[4.5, 6.5, 5.5]}
        intensity={1.15}
        color={initialPalette.keyLight}
      />
      <directionalLight
        ref={fillRef}
        position={[-5, 2.5, 4]}
        intensity={0.45}
        color={initialPalette.fillLight}
      />

      <StoryParticles
        count={particleCount}
        targetColorRef={particleTargetRef}
        pointerRef={pointerRef}
      />

      {/* Morphing record/tile/box/bar/card geometry set */}
      {Array.from({ length: ITEM_COUNT }, (_, i) => {
        const baseColor =
          i === 0
            ? initialPalette.warm
            : i >= 8
              ? initialPalette.tileBad
              : i % 2 === 0
                ? initialPalette.tileValid
                : initialPalette.tileAlt;
        return (
          <mesh
            key={i}
            ref={(el) => {
              itemRefs.current[i] = el;
            }}
            geometry={unitGeometry}
          >
            <meshStandardMaterial
              ref={(el) => {
                itemMatRefs.current[i] = el;
              }}
              color={baseColor}
              roughness={0.82}
              metalness={0.05}
              transparent={i >= 8}
              opacity={1}
            />
          </mesh>
        );
      })}

      {/* Scene 2 matte translucent glass gate */}
      <group ref={gateGroupRef} position={[0, 0, 0]} visible={false}>
        <mesh geometry={gateGlassGeo}>
          <meshPhysicalMaterial
            ref={gateGlassMatRef}
            color={initialPalette.gateGlass}
            roughness={0.36}
            metalness={0.02}
            transparent
            opacity={0}
            depthWrite={false}
          />
        </mesh>
        <mesh geometry={gateBarGeo} position={[0, 1.32, 0]}>
          <meshStandardMaterial
            ref={gateFrameTopMatRef}
            color={initialPalette.gateFrame}
            roughness={0.78}
            metalness={0.08}
            transparent
            opacity={0}
          />
        </mesh>
        <mesh geometry={gateBarGeo} position={[0, -1.32, 0]}>
          <meshStandardMaterial
            ref={gateFrameBotMatRef}
            color={initialPalette.gateFrame}
            roughness={0.78}
            metalness={0.08}
            transparent
            opacity={0}
          />
        </mesh>
      </group>

      {/* Scene 3 minimalist matte pharmacy shelves */}
      <group ref={shelvesGroupRef} visible={false}>
        <mesh geometry={shelfGeo} position={[0, 0.23, 0]}>
          <meshStandardMaterial
            ref={shelfTopMatRef}
            color={initialPalette.shelf}
            roughness={0.88}
            metalness={0.03}
            transparent
            opacity={0}
          />
        </mesh>
        <mesh geometry={shelfGeo} position={[0, -0.81, 0]}>
          <meshStandardMaterial
            ref={shelfBotMatRef}
            color={initialPalette.shelf}
            roughness={0.88}
            metalness={0.03}
            transparent
            opacity={0}
          />
        </mesh>
      </group>

      {/* Scene 4 illustrative chart baseline */}
      <mesh
        ref={baselineMeshRef}
        geometry={baselineGeo}
        position={[0, BAR_BASELINE - 0.04, 0]}
        visible={false}
      >
        <meshStandardMaterial
          ref={baselineMatRef}
          color={initialPalette.shelf}
          roughness={0.86}
          metalness={0.04}
          transparent
          opacity={0}
        />
      </mesh>

      {/* Scene 5 warm record accent bar seated at top of delivery card */}
      <mesh
        ref={cardTrimRef}
        geometry={trimGeo}
        position={[-1.08, 0.64, 0.09]}
        visible={false}
      >
        <meshStandardMaterial
          ref={cardTrimMatRef}
          color={initialPalette.warm}
          roughness={0.72}
          metalness={0.06}
          transparent
          opacity={0}
        />
      </mesh>
    </>
  );
}
