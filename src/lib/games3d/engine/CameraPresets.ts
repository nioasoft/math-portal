import * as THREE from 'three';
import type { CameraPresetsAPI } from '../types';

export interface CameraPresetsInstance extends CameraPresetsAPI {
  /** Re-apply the current view after the aspect ratio changed. */
  refit(): void;
}

/** How far `fit()` may move in. Any closer and round pieces near the edge look stretched. */
const CLOSEST = 0.72;
/** Breathing room around the fitted extent. */
const FIT_MARGIN = 1.04;

/**
 * Create camera preset utilities for common viewing angles and positions.
 *
 * Every preset is a direction plus a preferred distance. `fit()` declares how much
 * of the scene must stay visible. Given only a width, the camera backs away when the
 * screen is too narrow for it; given both, it frames that area, so a phone
 * never cuts the board off and a wide screen never leaves it tiny.
 */
export function createCameraPresets(camera: THREE.PerspectiveCamera): CameraPresetsInstance {
  let view: { target: THREE.Vector3; direction: THREE.Vector3; distance: number } | null = null;
  let halfWidth = 0;
  let halfHeight = 0;

  function refit(): void {
    if (!view) return;
    const slope = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
    const distance = Math.max(
      halfWidth > 0 && halfHeight > 0 ? view.distance * CLOSEST : view.distance,
      (halfHeight * FIT_MARGIN) / slope,
      (halfWidth * FIT_MARGIN) / (slope * camera.aspect)
    );
    camera.position.copy(view.target).addScaledVector(view.direction, distance);
    camera.lookAt(view.target);
  }

  function place(position: THREE.Vector3, target: THREE.Vector3): void {
    const offset = position.clone().sub(target);
    view = { target: target.clone(), distance: offset.length(), direction: offset.normalize() };
    refit();
  }

  return {
    orbit(target: THREE.Vector3, distance: number, opts?: { yaw?: number; pitch?: number }): void {
      const yaw = opts?.yaw ?? Math.PI / 4;
      const pitch = opts?.pitch ?? Math.PI / 6;
      place(
        new THREE.Vector3(
          target.x + distance * Math.cos(pitch) * Math.sin(yaw),
          target.y + distance * Math.sin(pitch),
          target.z + distance * Math.cos(pitch) * Math.cos(yaw)
        ),
        target
      );
    },

    topDown(target: THREE.Vector3, distance: number): void {
      place(new THREE.Vector3(target.x, target.y + distance, target.z + 0.0001), target);
    },

    side(target: THREE.Vector3, distance: number): void {
      place(new THREE.Vector3(target.x + distance, target.y, target.z), target);
    },

    locked(position: THREE.Vector3, lookAt: THREE.Vector3): void {
      place(position, lookAt);
    },

    fit(extent: { halfWidth?: number; halfHeight?: number }): void {
      halfWidth = extent.halfWidth ?? 0;
      halfHeight = extent.halfHeight ?? 0;
      refit();
    },

    refit,
  };
}
