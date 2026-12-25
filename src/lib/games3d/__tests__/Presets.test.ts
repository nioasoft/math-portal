import { describe, it, expect } from 'vitest';
import * as THREE from 'three';
import { createCameraPresets } from '../engine/CameraPresets';
import { createLightingPresets } from '../engine/LightingPresets';

describe('CameraPresets', () => {
  it('orbit() positions camera at distance from target on a tilted angle', () => {
    const camera = new THREE.PerspectiveCamera();
    const presets = createCameraPresets(camera);
    const target = new THREE.Vector3(1, 2, 3);
    presets.orbit(target, 10);
    expect(camera.position.distanceTo(target)).toBeCloseTo(10, 3);
  });

  it('topDown() looks straight down', () => {
    const camera = new THREE.PerspectiveCamera();
    const presets = createCameraPresets(camera);
    const target = new THREE.Vector3(0, 0, 0);
    presets.topDown(target, 5);
    expect(camera.position.y).toBeCloseTo(5, 3);
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    expect(forward.y).toBeCloseTo(-1, 1);
  });

  it('locked() sets exact position and lookAt', () => {
    const camera = new THREE.PerspectiveCamera();
    const presets = createCameraPresets(camera);
    const pos = new THREE.Vector3(1, 1, 1);
    const look = new THREE.Vector3(0, 0, 0);
    presets.locked(pos, look);
    expect(camera.position.equals(pos)).toBe(true);
  });
});

describe('CameraPresets.fit', () => {
  const visibleHalfWidth = (camera: THREE.PerspectiveCamera) =>
    Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * camera.position.z * camera.aspect;

  it('backs away on a narrow screen until the declared width fits, and re-fits on resize', () => {
    const camera = new THREE.PerspectiveCamera(60, 2);
    const presets = createCameraPresets(camera);
    presets.fit({ halfWidth: 5 });
    presets.locked(new THREE.Vector3(0, 0, 8), new THREE.Vector3());
    expect(camera.position.z).toBeCloseTo(8); // already wide enough

    camera.aspect = 0.5;
    presets.refit();
    expect(visibleHalfWidth(camera)).toBeGreaterThanOrEqual(5);
  });

  it('moves in when both extents are known, but only to a point', () => {
    const camera = new THREE.PerspectiveCamera(60, 2);
    const presets = createCameraPresets(camera);
    presets.locked(new THREE.Vector3(0, 0, 10), new THREE.Vector3());
    presets.fit({ halfWidth: 1, halfHeight: 1 });
    expect(camera.position.z).toBeLessThan(10);
    expect(camera.position.z).toBeGreaterThan(7);
  });
});

describe('LightingPresets', () => {
  it('daylight() adds at least one ambient and one directional light', () => {
    const scene = new THREE.Scene();
    const presets = createLightingPresets();
    presets.daylight(scene);
    const ambients = scene.children.filter((c) => c instanceof THREE.AmbientLight);
    const directionals = scene.children.filter((c) => c instanceof THREE.DirectionalLight);
    expect(ambients.length).toBeGreaterThanOrEqual(1);
    expect(directionals.length).toBeGreaterThanOrEqual(1);
  });

  it('soft() adds hemisphere light', () => {
    const scene = new THREE.Scene();
    const presets = createLightingPresets();
    presets.soft(scene);
    const hemi = scene.children.find((c) => c instanceof THREE.HemisphereLight);
    expect(hemi).toBeDefined();
  });

  it('dramatic() adds spot light', () => {
    const scene = new THREE.Scene();
    const presets = createLightingPresets();
    presets.dramatic(scene);
    const spot = scene.children.find((c) => c instanceof THREE.SpotLight);
    expect(spot).toBeDefined();
  });
});
