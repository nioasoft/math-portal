import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as THREE from 'three';
import { createSceneEngine } from '../engine/SceneEngine';
import type { Game3D } from '../types';

class FakeRenderer {
  domElement = document.createElement('canvas');
  setSize = vi.fn();
  setPixelRatio = vi.fn();
  render = vi.fn();
  dispose = vi.fn();
  getPixelRatio = vi.fn(() => 1);
}

function makeGame(): Game3D {
  return {
    meta: {
      id: 'test',
      i18nKey: 'test',
      topic: 'misc',
      difficulty: 1,
      gradeRange: [1, 6],
      estimatedSeconds: 30,
      supportedModes: ['practice'],
    },
    init() {
      return {
        onFrame: vi.fn(),
        dispose: vi.fn(),
      };
    },
  };
}

beforeEach(() => {
  vi.useFakeTimers();
  let rafId = 0;
  const callbacks = new Map<number, FrameRequestCallback>();
  (globalThis as any).__rafCallbacks = callbacks;
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
    rafId++;
    callbacks.set(rafId, cb);
    return rafId;
  });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => callbacks.delete(id));
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function step(times = 1): void {
  for (let i = 0; i < times; i++) {
    const cbs = (globalThis as any).__rafCallbacks as Map<number, FrameRequestCallback>;
    const entries = Array.from(cbs.entries());
    cbs.clear();
    entries.forEach(([, cb]) => cb(performance.now()));
  }
}

describe('SceneEngine', () => {
  it('start() calls game.init() and begins rendering', async () => {
    const initSpy = vi.fn(makeGame().init);
    const game: Game3D = { ...makeGame(), init: initSpy };
    const engine = createSceneEngine({
      canvas: document.createElement('canvas'),
      renderer: new FakeRenderer() as unknown as THREE.WebGLRenderer,
      locale: 'en', isRTL: false, t: (k) => k,
    });
    await engine.start(game);
    expect(initSpy).toHaveBeenCalledOnce();
    step(2);
    const renderer = engine._debug().renderer as unknown as FakeRenderer;
    expect(renderer.render).toHaveBeenCalled();
  });

  it('onFrame is called each tick with positive dt', async () => {
    const onFrame = vi.fn();
    const game: Game3D = {
      ...makeGame(),
      init: () => ({ onFrame, dispose: vi.fn() }),
    };
    const engine = createSceneEngine({
      canvas: document.createElement('canvas'),
      renderer: new FakeRenderer() as unknown as THREE.WebGLRenderer,
      locale: 'en', isRTL: false, t: (k) => k,
    });
    await engine.start(game);
    step(3);
    expect(onFrame).toHaveBeenCalled();
    const [dt] = onFrame.mock.calls[0];
    expect(dt).toBeGreaterThanOrEqual(0);
  });

  it('pause() stops onFrame calls', async () => {
    const onFrame = vi.fn();
    const game: Game3D = {
      ...makeGame(),
      init: () => ({ onFrame, dispose: vi.fn() }),
    };
    const engine = createSceneEngine({
      canvas: document.createElement('canvas'),
      renderer: new FakeRenderer() as unknown as THREE.WebGLRenderer,
      locale: 'en', isRTL: false, t: (k) => k,
    });
    await engine.start(game);
    step(1);
    const before = onFrame.mock.calls.length;
    engine.pause();
    step(5);
    expect(onFrame.mock.calls.length).toBe(before);
  });

  it('resume() restarts onFrame calls', async () => {
    const onFrame = vi.fn();
    const game: Game3D = {
      ...makeGame(),
      init: () => ({ onFrame, dispose: vi.fn() }),
    };
    const engine = createSceneEngine({
      canvas: document.createElement('canvas'),
      renderer: new FakeRenderer() as unknown as THREE.WebGLRenderer,
      locale: 'en', isRTL: false, t: (k) => k,
    });
    await engine.start(game);
    engine.pause();
    onFrame.mockClear();
    engine.resume();
    step(2);
    expect(onFrame).toHaveBeenCalled();
  });

  it('dispose() calls game.dispose and stops loop', async () => {
    const disposeSpy = vi.fn();
    const onFrame = vi.fn();
    const game: Game3D = {
      ...makeGame(),
      init: () => ({ onFrame, dispose: disposeSpy }),
    };
    const engine = createSceneEngine({
      canvas: document.createElement('canvas'),
      renderer: new FakeRenderer() as unknown as THREE.WebGLRenderer,
      locale: 'en', isRTL: false, t: (k) => k,
    });
    await engine.start(game);
    engine.dispose();
    expect(disposeSpy).toHaveBeenCalledOnce();
    onFrame.mockClear();
    step(3);
    expect(onFrame).not.toHaveBeenCalled();
  });

  it('completion callback fires when game calls ctx.complete', async () => {
    const onComplete = vi.fn();
    const game: Game3D = {
      ...makeGame(),
      init: (ctx) => {
        setTimeout(() => ctx.complete({ totalPoints: 5, accuracy: 1, durationSec: 1 }), 0);
        return { dispose: vi.fn() };
      },
    };
    const engine = createSceneEngine({
      canvas: document.createElement('canvas'),
      renderer: new FakeRenderer() as unknown as THREE.WebGLRenderer,
      locale: 'en', isRTL: false, t: (k) => k,
      onComplete,
    });
    await engine.start(game);
    vi.runAllTimers();
    expect(onComplete).toHaveBeenCalledWith(expect.objectContaining({ totalPoints: 5 }));
  });

  it('dispose() frees GPU resources a game left in the scene', async () => {
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const texture = new THREE.Texture();
    const material = new THREE.MeshBasicMaterial({ map: texture });
    const geometryDispose = vi.spyOn(geometry, 'dispose');
    const materialDispose = vi.spyOn(material, 'dispose');
    const textureDispose = vi.spyOn(texture, 'dispose');

    const game: Game3D = {
      ...makeGame(),
      init: (ctx) => {
        ctx.scene.add(new THREE.Mesh(geometry, material));
        return { dispose: vi.fn() };
      },
    };
    const engine = createSceneEngine({
      canvas: document.createElement('canvas'),
      renderer: new FakeRenderer() as unknown as THREE.WebGLRenderer,
      locale: 'en', isRTL: false, t: (k) => k,
    });
    await engine.start(game);
    engine.dispose();

    expect(geometryDispose).toHaveBeenCalledOnce();
    expect(materialDispose).toHaveBeenCalledOnce();
    expect(textureDispose).toHaveBeenCalledOnce();
    expect(engine._debug().scene.children).toHaveLength(0);
  });
});

describe('SceneEngine — lifecycle and framing', () => {
  function build(over: Partial<Parameters<typeof createSceneEngine>[0]> = {}) {
    const renderer = new FakeRenderer();
    const engine = createSceneEngine({
      canvas: document.createElement('canvas'),
      renderer: renderer as unknown as THREE.WebGLRenderer,
      locale: 'en', isRTL: false, t: (k) => k,
      ...over,
    });
    return { engine, renderer };
  }

  it('does not start a game the player already left', async () => {
    const { engine } = build();
    const init = vi.fn(makeGame().init);
    const started = engine.start({ ...makeGame(), init });
    engine.dispose();
    await started;
    expect(init).not.toHaveBeenCalled();
  });

  it('stays stopped behind the summary when the window gets focus', async () => {
    const { engine } = build();
    const onFrame = vi.fn();
    let finish = (): void => {};
    await engine.start({
      ...makeGame(),
      init: (ctx) => {
        finish = () => ctx.complete({ totalPoints: 1, accuracy: 1, durationSec: 1 });
        return { onFrame, dispose: vi.fn() };
      },
    });
    finish();
    window.dispatchEvent(new Event('focus'));
    step(2);
    expect(onFrame).not.toHaveBeenCalled();
    engine.dispose();
  });

  it('redraws when resized while paused', async () => {
    const { engine, renderer } = build();
    await engine.start(makeGame());
    engine.pause();
    renderer.render.mockClear();
    engine.resize(400, 300);
    expect(renderer.render).toHaveBeenCalledOnce();
    engine.dispose();
  });

  it('isolates arithmetic in right-to-left languages only', async () => {
    for (const isRTL of [true, false]) {
      const { engine } = build({ isRTL, t: () => '85 − 19' });
      let text = '';
      await engine.start({
        ...makeGame(),
        init: (ctx) => {
          text = ctx.t('x');
          return { dispose: vi.fn() };
        },
      });
      expect(text).toBe(isRTL ? '\u206685 − 19\u2069' : '85 − 19');
      engine.dispose();
    }
  });

  it('frames the scene in the area between the prompt and the buttons', async () => {
    const canvas = document.createElement('canvas');
    Object.defineProperty(canvas, 'clientWidth', { value: 400 });
    Object.defineProperty(canvas, 'clientHeight', { value: 800 });
    const { engine } = build({ canvas });
    let camera!: THREE.PerspectiveCamera;
    await engine.start({
      ...makeGame(),
      init: (ctx) => {
        camera = ctx.camera as THREE.PerspectiveCamera;
        return { dispose: vi.fn() };
      },
    });
    engine.setInsets({ top: 100, bottom: 200 });
    expect(camera.aspect).toBeCloseTo(400 / 500);
    expect(camera.view).toMatchObject({ fullHeight: 500, offsetY: -100, height: 800 });

    // The HUD can never squeeze the scene below half the canvas.
    engine.setInsets({ top: 400, bottom: 400 });
    expect(camera.aspect).toBeCloseTo(1);

    engine.setInsets({ top: 0, bottom: 0 });
    expect(camera.aspect).toBeCloseTo(0.5);
    engine.dispose();
  });
});
