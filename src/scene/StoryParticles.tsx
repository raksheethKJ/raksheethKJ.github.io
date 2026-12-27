import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import * as THREE from 'three';

export interface StoryParticlesProps {
  count: number;
  targetColorRef: RefObject<THREE.Color>;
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
}

// Deterministic pseudo-random helper so SSR/StrictMode stays reproducible.
function seeded(index: number, offset: number): number {
  const s = Math.sin(index * 12.9898 + offset * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

export function StoryParticles({
  count,
  targetColorRef,
  pointerRef,
}: StoryParticlesProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const geometry = useMemo(() => new THREE.OctahedronGeometry(0.036, 0), []);
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#647996',
        roughness: 0.9,
        metalness: 0.02,
        transparent: true,
        opacity: 0.48,
      }),
    [],
  );

  const seeds = useMemo<ParticleSeed[]>(() => {
    return Array.from({ length: count }, (_, i) => ({
      x: (seeded(i, 1) - 0.5) * 14,
      y: (seeded(i, 2) - 0.5) * 8.5,
      z: (seeded(i, 3) - 0.5) * 9 - 0.8,
      scale: 0.55 + seeded(i, 4) * 1.15,
      speed: 0.18 + seeded(i, 5) * 0.28,
      phase: seeded(i, 6) * Math.PI * 2,
      driftAmp: 0.12 + seeded(i, 7) * 0.22,
    }));
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const px = pointerRef.current.x;
    const py = pointerRef.current.y;

    if (targetColorRef.current) {
      material.color.lerp(targetColorRef.current, 1 - Math.exp(-6 * dt));
    }

    for (let i = 0; i < count; i += 1) {
      const seed = seeds[i];
      const wobble = t * seed.speed + seed.phase;
      const x = seed.x + Math.cos(wobble) * seed.driftAmp + px * 0.35;
      const y = seed.y + Math.sin(wobble * 0.9) * seed.driftAmp - py * 0.25;
      const z = seed.z + Math.sin(wobble * 0.5) * 0.12;

      dummy.position.set(x, y, z);
      dummy.rotation.set(wobble * 0.4, wobble * 0.3, 0);
      dummy.scale.setScalar(seed.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }

    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, count]}
      frustumCulled={false}
    />
  );
}
