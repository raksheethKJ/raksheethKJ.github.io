import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import * as THREE from 'three';

export interface ParticleColors {
  primary: string;
  secondary: string;
  highlight: string;
}

export interface StoryParticlesProps {
  count: number;
  targetColorsRef: RefObject<ParticleColors>;
  pointerRef: RefObject<{ x: number; y: number }>;
}

interface ParticleSeed {
  x: number;
  y: number;
  z: number;
  scale: number;
  speed: number;
  phase: number;
  driftAmp: number;
  tone: 0 | 1 | 2;
}

function seeded(index: number, offset: number): number {
  const s = Math.sin(index * 12.9898 + offset * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

export function StoryParticles({
  count,
  targetColorsRef,
  pointerRef,
}: StoryParticlesProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tmpColor = useMemo(() => new THREE.Color(), []);
  const currentPaletteRef = useRef<{
    primary: THREE.Color;
    secondary: THREE.Color;
    highlight: THREE.Color;
  } | null>(null);

  // Larger, fully opaque octahedra so particles stay vivid and unmistakable in both themes.
  const geometry = useMemo(() => new THREE.OctahedronGeometry(0.068, 0), []);
  const material = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        vertexColors: false,
        transparent: false,
        toneMapped: false,
      }),
    [],
  );

  const seeds = useMemo<ParticleSeed[]>(() => {
    return Array.from({ length: count }, (_, i) => {
      const bucket = i % 5;
      const tone: 0 | 1 | 2 = bucket < 2 ? 0 : bucket < 4 ? 1 : 2;
      return {
        x: (seeded(i, 1) - 0.5) * 14,
        y: (seeded(i, 2) - 0.5) * 8.5,
        z: (seeded(i, 3) - 0.5) * 9 - 1.2,
        scale: 0.72 + seeded(i, 4) * 1.15,
        speed: 0.28 + seeded(i, 5) * 0.42,
        phase: seeded(i, 6) * Math.PI * 2,
        driftAmp: 0.26 + seeded(i, 7) * 0.42,
        tone,
      };
    });
  }, [count]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const init = targetColorsRef.current;
    const palette = {
      primary: new THREE.Color(init.primary),
      secondary: new THREE.Color(init.secondary),
      highlight: new THREE.Color(init.highlight),
    };
    currentPaletteRef.current = palette;
    for (let i = 0; i < count; i += 1) {
      const tone = seeds[i].tone;
      mesh.setColorAt(i, tone === 0 ? palette.primary : tone === 1 ? palette.secondary : palette.highlight);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [count, seeds, targetColorsRef]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state, delta) => {
    const mesh = meshRef.current;
    const cur = currentPaletteRef.current;
    if (!mesh || !cur) return;

    const dt = Math.min(delta, 0.05);
    const alpha = 1 - Math.exp(-6 * dt);
    const t = state.clock.elapsedTime;
    const px = pointerRef.current.x;
    const py = pointerRef.current.y;

    const target = targetColorsRef.current;
    tmpColor.set(target.primary);
    cur.primary.lerp(tmpColor, alpha);
    tmpColor.set(target.secondary);
    cur.secondary.lerp(tmpColor, alpha);
    tmpColor.set(target.highlight);
    cur.highlight.lerp(tmpColor, alpha);

    for (let i = 0; i < count; i += 1) {
      const seed = seeds[i];
      const wobble = t * seed.speed + seed.phase;
      const x = seed.x + Math.cos(wobble) * seed.driftAmp + px * 0.72;
      const y = seed.y + Math.sin(wobble * 0.92) * seed.driftAmp - py * 0.52;
      const z = seed.z + Math.sin(wobble * 0.55) * 0.28;

      dummy.position.set(x, y, z);
      dummy.rotation.set(wobble * 0.7, wobble * 0.5, 0);
      dummy.scale.setScalar(seed.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      mesh.setColorAt(
        i,
        seed.tone === 0 ? cur.primary : seed.tone === 1 ? cur.secondary : cur.highlight,
      );
    }

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, count]}
      frustumCulled={false}
    />
  );
}
