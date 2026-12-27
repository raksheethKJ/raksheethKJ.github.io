import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import * as THREE from 'three';

export interface StoryParticlesProps {
  count: number;
  paused: boolean;
  hueRef: RefObject<THREE.Color>;
  pointerRef: RefObject<{ x: number; y: number }>;
}

const VERTEX_SHADER = /* glsl */ `
  attribute vec3 aAnchor;
  attribute vec2 aDrift;
  attribute float aPhase;
  attribute float aLength;
  attribute float aAlpha;

  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uPointer;

  varying vec2 vLocal;
  varying float vHalfLen;
  varying float vAlpha;

  void main() {
    float wave = uTime * 0.45 + aPhase;
    vec3 worldPos = aAnchor;
    worldPos.x += sin(wave * 0.9 + aPhase) * 0.32 + uPointer.x * 0.38;
    worldPos.y += cos(wave * 0.72 + aPhase * 1.3) * 0.24 - uPointer.y * 0.28;
    worldPos.z += sin(wave * 0.5 + aPhase * 0.7) * 0.2;

    vec4 mvPos = modelViewMatrix * vec4(worldPos, 1.0);
    vec4 clip = projectionMatrix * mvPos;

    // Orient dash along its deterministic drift vector in screen space.
    float angle = atan(aDrift.y, aDrift.x) + sin(wave * 0.4) * 0.14;
    vec2 dir = vec2(cos(angle), sin(angle));
    vec2 perp = vec2(-dir.y, dir.x);

    // Guarantee crisp 2px width x 5-8px length on screen regardless of depth.
    float widthPx = 2.0;
    float padPx = 1.4;
    vec2 pxOffset = dir * (position.x * (aLength + padPx)) + perp * (position.y * (widthPx + padPx));
    vec2 ndcOffset = (pxOffset * 2.0) / max(uResolution, vec2(1.0));
    clip.xy += ndcOffset * clip.w;

    gl_Position = clip;
    vLocal = vec2(position.x * (aLength + padPx), position.y * (widthPx + padPx));
    vHalfLen = max(0.5, (aLength - widthPx) * 0.5);
    vAlpha = aAlpha;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  varying vec2 vLocal;
  varying float vHalfLen;
  varying float vAlpha;

  void main() {
    // Signed distance to a rounded capsule of radius 1.0px (2px diameter).
    vec2 q = vec2(max(abs(vLocal.x) - vHalfLen, 0.0), abs(vLocal.y));
    float d = length(q) - 1.0;
    float alpha = (1.0 - smoothstep(-0.35, 0.75, d)) * vAlpha;
    if (alpha < 0.02) discard;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

export function StoryParticles({
  count,
  paused,
  hueRef,
  pointerRef,
}: StoryParticlesProps) {
  const { size } = useThree();
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const shaderMatRef = useRef<THREE.ShaderMaterial>(null);
  const timeRef = useRef(0);
  const resolutionRef = useRef(new THREE.Vector2(1440, 900));

  const { geometry, uniforms } = useMemo(() => {
    const base = new THREE.PlaneGeometry(1, 1);
    const anchors = new Float32Array(count * 3);
    const drifts = new Float32Array(count * 2);
    const phases = new Float32Array(count);
    const lengths = new Float32Array(count);
    const alphas = new Float32Array(count);

    for (let i = 0; i < count; i += 1) {
      const r1 = seededRandom(i * 3.17 + 1.0);
      const r2 = seededRandom(i * 5.71 + 2.0);
      const r3 = seededRandom(i * 7.13 + 3.0);
      const r4 = seededRandom(i * 11.29 + 4.0);
      const r5 = seededRandom(i * 13.37 + 5.0);
      const r6 = seededRandom(i * 17.53 + 6.0);

      // Placed in a wide shell behind all hero stages across the camera sweep.
      anchors[i * 3] = (r1 - 0.5) * 26 + 1.0;
      anchors[i * 3 + 1] = (r2 - 0.5) * 14 + 0.4;
      anchors[i * 3 + 2] = -7.8 - r3 * 9.5;

      const angle = r4 * Math.PI * 2;
      drifts[i * 2] = Math.cos(angle);
      drifts[i * 2 + 1] = Math.sin(angle) * 0.45;

      phases[i] = r5 * Math.PI * 2;
      lengths[i] = 5.0 + r6 * 3.0; // 5-8px capsule dash length
      alphas[i] = 0.3 + seededRandom(i * 19.7 + 7.0) * 0.2; // 30-50% opacity
    }

    base.setAttribute('aAnchor', new THREE.InstancedBufferAttribute(anchors, 3));
    base.setAttribute('aDrift', new THREE.InstancedBufferAttribute(drifts, 2));
    base.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phases, 1));
    base.setAttribute('aLength', new THREE.InstancedBufferAttribute(lengths, 1));
    base.setAttribute('aAlpha', new THREE.InstancedBufferAttribute(alphas, 1));

    const initialUniforms = {
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(1440, 900) },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uColor: { value: new THREE.Color('#ff6b4a') },
    };

    return { geometry: base, uniforms: initialUniforms };
  }, [count]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const identity = new THREE.Matrix4();
    for (let i = 0; i < count; i += 1) {
      mesh.setMatrixAt(i, identity);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [count, geometry]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    if (!paused) {
      timeRef.current += delta;
    }

    resolutionRef.current.set(Math.max(1, size.width), Math.max(1, size.height));
    const mat = shaderMatRef.current;
    if (mat) {
      mat.uniforms.uTime.value = timeRef.current;
      mat.uniforms.uResolution.value.copy(resolutionRef.current);
      mat.uniforms.uPointer.value.set(pointerRef.current.x, pointerRef.current.y);
      mat.uniforms.uColor.value.copy(hueRef.current);
    }
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, undefined, count]}
      frustumCulled={false}
      renderOrder={-1}
    >
      <shaderMaterial
        ref={shaderMatRef}
        vertexShader={VERTEX_SHADER}
        fragmentShader={FRAGMENT_SHADER}
        transparent
        depthWrite={false}
        depthTest
        uniforms={uniforms}
      />
    </instancedMesh>
  );
}
