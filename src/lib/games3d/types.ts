import * as THREE from 'three';

// =========== Topic & metadata ============

export type GameTopic3D =
  | 'geometry'
  | 'arithmetic'
  | 'fractions'
  | 'percentage'
  | 'decimals'
  | 'ratio'
  | 'series'
  | 'units'
  | 'wordProblems'
  | 'misc';

export type GameMode3D = 'practice' | 'quiz';

export interface AssetManifest {
  textures?: Record<string, string>;
  models?: Record<string, string>;
  audio?: Record<string, string>;
}

export interface GameMeta {
  id: string;
  i18nKey: string;
  topic: GameTopic3D;
  difficulty: 1 | 2 | 3 | 4 | 5;
  gradeRange: [number, number];
  /** Other games' copy this one reads; the page sends only the game's own block otherwise. */
  sharedCopy?: string[];
  estimatedSeconds: number;
  assets?: AssetManifest;
  supportedModes: GameMode3D[];
}

// =========== Game contract ============

export interface Game3D {
  meta: GameMeta;
  init(ctx: SceneContext): GameInstance;
}

export interface GameInstance {
  onFrame?(dt: number, elapsed: number): void;
  onResize?(width: number, height: number): void;
  onPause?(): void;
  onResume?(): void;
  onQualityDowngrade?(level: 'low'): void;
  dispose(): void;
}

// =========== SceneContext ============

export interface SceneContext {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  input: InputAdapter;
  audio: AudioManager;
  assets: AssetCache;
  locale: string;
  isRTL: boolean;
  mode: GameMode3D;
  prefersReducedMotion: boolean;
  score: ScoreController;
  feedback: FeedbackController;
  /** Persistent question prompt — stays on screen until replaced/cleared. */
  prompt: PromptController;
  /** On-screen HTML control buttons (−/+, Check, Reset, …) rendered by the React overlay. */
  controls: ControlsController;
  /** Reward/progress channel surfaced to the HUD (stars, streak, progress). */
  status: StatusController;
  /**
   * In-game translator, scoped to the `games3d` i18n namespace. Games are vanilla
   * TS and cannot use the React `useTranslations` hook directly, so the localized
   * function is threaded through from the shell.
   */
  t: (key: string, params?: Record<string, string | number>) => string;
  complete(summary: CompleteSummary): void;
  presets: {
    camera: CameraPresetsAPI;
    lighting: LightingPresetsAPI;
  };
  debug: DebugAPI | null;
}

export interface CompleteSummary {
  totalPoints: number;
  accuracy: number;
  durationSec: number;
  streak?: number;
}

// =========== Controllers ============

export interface ScoreController {
  add(points: number): void;
  set(value: number): void;
  reset(): void;
  get(): number;
}

export type FeedbackKind = 'correct' | 'wrong' | 'hint';

export interface FeedbackEvent {
  kind: FeedbackKind;
  message?: string;
  at: number;
}

export interface FeedbackController {
  correct(message?: string): void;
  wrong(message?: string): void;
  hint(message: string): void;
}

/**
 * Persistent prompt channel — unlike {@link FeedbackController}, the text set
 * here stays on screen until replaced or cleared (not auto-dismissed).
 */
export interface PromptController {
  set(text: string): void;
  clear(): void;
}

// =========== Status / reward channel ============

/**
 * Lightweight game-status snapshot surfaced to the React HUD (stars earned,
 * current streak, progress through a set of questions). All fields optional so a
 * game can set just the parts it tracks.
 */
export interface GameStatus {
  stars?: number;
  maxStars?: number;
  streak?: number;
  progress?: { current: number; total: number };
}

/**
 * Persistent status channel — like {@link PromptController}, what's set here
 * stays on screen until replaced or cleared.
 */
export interface StatusController {
  set(status: GameStatus): void;
  clear(): void;
}

// =========== Controls (HTML overlay buttons) ============

/**
 * A single on-screen control button. Games declare these via {@link ControlsController};
 * the React overlay renders them as real, accessible, touch-friendly HTML buttons.
 */
export interface ControlButton {
  id: string;
  /** Already-translated text or a short symbol like '+' / '−'. */
  label: string;
  onPress: () => void;
  variant?: 'default' | 'confirm' | 'reset';
  disabled?: boolean;
}

export interface ControlsController {
  set(buttons: ControlButton[]): void;
  clear(): void;
}

// =========== Input ============

export type Unsubscribe = () => void;

export interface PointerInfo {
  /** −1 (left) .. 1 (right) across the part of the canvas the HUD leaves free. */
  x: number;
  /** −1 (bottom) .. 1 (top) of that free part; beyond ±1 under the HUD. */
  y: number;
  pixelX: number;
  pixelY: number;
  picked: THREE.Object3D | null;
}

export type InputEventMap = {
  tap: PointerInfo;
  hover: PointerInfo;
  dragStart: PointerInfo;
  drag: PointerInfo;
  dragEnd: PointerInfo;
  pinch: number;
  rotate: number;
  key: string;
};

export interface InputAdapter {
  on<K extends keyof InputEventMap>(
    event: K,
    handler: (payload: InputEventMap[K]) => void
  ): Unsubscribe;
  pickAt(x: number, y: number): THREE.Intersection[];
}

// =========== Audio ============

export type SharedSfxKey = 'success' | 'fail' | 'click' | 'pop' | 'whoosh' | 'tick' | 'levelUp' | 'streak';

export interface AudioManager {
  play(key: SharedSfxKey): void;
  play(key: string, url: string): void;
  playPitched(key: SharedSfxKey, pitchRange?: number): void;
  playBGM(key: string, url: string, opts?: { volume?: number }): void;
  stopBGM(opts?: { fadeMs?: number }): void;
  getVolume(): number;
  setVolume(volume: number): void;
  isMuted(): boolean;
  setMuted(muted: boolean): void;
  preload(key: string, url: string): Promise<void>;
  /** Stop all playback and close the AudioContext. Browsers cap live contexts (~6). */
  dispose(): void;
}

// =========== Assets ============

export interface AssetCache {
  texture(key: string): THREE.Texture;
  model(key: string): THREE.Object3D;
  has(key: string): boolean;
}

// =========== Presets ============

export interface DisposableLook {
  dispose(): void;
}

export interface CameraPresetsAPI {
  orbit(target: THREE.Vector3, distance: number, opts?: { yaw?: number; pitch?: number }): void;
  topDown(target: THREE.Vector3, distance: number): void;
  side(target: THREE.Vector3, distance: number): void;
  locked(position: THREE.Vector3, lookAt: THREE.Vector3): void;
  /**
   * World units around the look-at point that must stay on screen, measured across
   * the view. With both given, the camera also moves in
   * (to a point) so that area fills the view. Holds for every later preset call and for resizes.
   */
  fit(extent: { halfWidth?: number; halfHeight?: number }): void;
}

export interface LightingPresetsAPI {
  daylight(scene: THREE.Scene): DisposableLook;
  soft(scene: THREE.Scene): DisposableLook;
  dramatic(scene: THREE.Scene): DisposableLook;
  night(scene: THREE.Scene): DisposableLook;
}

// =========== Debug ============

export interface DebugAPI {
  logTrackedResources(): void;
}

// =========== Performance ============

export type QualityLevel = 'high' | 'medium' | 'low';

export interface PerformanceSample {
  fps: number;
  timestamp: number;
}
