import * as THREE from 'three';

export function createCameraCurves(): {
  positionCurve: THREE.CatmullRomCurve3;
  targetCurve: THREE.CatmullRomCurve3;
} {
  // Authored camera path matching storyboard:
  // 1 Arrival -> 2 Cleaning -> 3 Pharmacy -> 4 Insight -> 5 Delivery
  const positionCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(-0.6, 2.2, 8.6),
      new THREE.Vector3(2.8, 1.35, 6.2),
      new THREE.Vector3(-2.1, 1.05, 5.8),
      new THREE.Vector3(1.6, 2.05, 7.2),
      new THREE.Vector3(0.0, 0.18, 5.2),
    ],
    false,
    'catmullrom',
    0.45,
  );

  const targetCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0.0, 0.2, 0.0),
      new THREE.Vector3(0.0, 0.0, 0.0),
      new THREE.Vector3(0.25, 0.15, 0.0),
      new THREE.Vector3(0.0, 0.55, 0.0),
      new THREE.Vector3(0.0, 0.0, 0.0),
    ],
    false,
    'catmullrom',
    0.45,
  );

  return { positionCurve, targetCurve };
}
