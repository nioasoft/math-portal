import { GameMode, GameTopic } from './game-engine';

export interface HighScore {
    score: number;
    streak: number;
    correctCount: number;
    date: string;
}

export interface GameStats {
    totalGamesPlayed: number;
    totalCorrect: number;
    totalWrong: number;
    highScores: {
        [key: string]: HighScore; // key = `${topic}-${mode}`
    };
}

const STORAGE_KEY = 'math-game-stats';

// Get default stats
function getDefaultStats(): GameStats {
    return {
        totalGamesPlayed: 0,
        totalCorrect: 0,
        totalWrong: 0,
        highScores: {}
    };
}

const count = (value: unknown): number => (typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : 0);

/** Stored data may be old or hand-edited; keep what is usable instead of crashing. */
function sanitizeStats(raw: unknown): GameStats {
    if (typeof raw !== 'object' || raw === null) return getDefaultStats();
    const stats = raw as Partial<GameStats>;
    const highScores: GameStats['highScores'] = {};
    for (const [key, value] of Object.entries(stats.highScores ?? {})) {
        if (typeof value === 'object' && value !== null && Number.isFinite(value.score)) highScores[key] = value;
    }
    return {
        totalGamesPlayed: count(stats.totalGamesPlayed),
        totalCorrect: count(stats.totalCorrect),
        totalWrong: count(stats.totalWrong),
        highScores,
    };
}

// Load stats from localStorage
export function loadStats(): GameStats {
    if (typeof window === 'undefined') {
        return getDefaultStats();
    }

    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            return sanitizeStats(JSON.parse(stored));
        }
    } catch (e) {
        console.error('Failed to load game stats:', e);
    }

    return getDefaultStats();
}

// Save stats to localStorage
export function saveStats(stats: GameStats): void {
    if (typeof window === 'undefined') return;

    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
    } catch (e) {
        console.error('Failed to save game stats:', e);
    }
}

// Get high score for a specific topic and mode
export function getHighScore(topic: GameTopic, mode: GameMode): HighScore | null {
    const stats = loadStats();
    const key = `${topic}-${mode}`;
    return stats.highScores[key] || null;
}

// Update high score if the new score is higher
export function updateHighScore(
    topic: GameTopic,
    mode: GameMode,
    score: number,
    streak: number,
    correctCount: number,
    wrongCount: number = 0
): boolean {
    const stats = loadStats();
    const key = `${topic}-${mode}`;
    const current = stats.highScores[key];

    const isNewHighScore = score > (current?.score ?? 0);

    if (isNewHighScore) {
        stats.highScores[key] = {
            score,
            streak,
            correctCount,
            date: new Date().toISOString()
        };
    }

    // Update total stats
    stats.totalGamesPlayed++;
    stats.totalCorrect += correctCount;
    stats.totalWrong += wrongCount;

    saveStats(stats);
    return isNewHighScore;
}

// Clear all stats (for testing/reset)
export function clearStats(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(STORAGE_KEY);
}

// ============ 3D Games extensions ============

const KEY_3D_BEST_PREFIX = 'tirgul.games3d.best.';
const KEY_3D_RECORD_PREFIX = 'tirgul.games3d.record.';
const KEY_MUTE = 'tirgul.games3d.muted';
const KEY_VOLUME = 'tirgul.games3d.volume';

export interface Game3DRecord {
  bestScore: number;
  bestAccuracy: number;
  bestStreak: number;
  totalPlays: number;
}

function safeRead(key: string): string | null {
    try {
        if (typeof localStorage === 'undefined') return null;
        return localStorage.getItem(key);
    } catch {
        return null;
    }
}

function safeWrite(key: string, value: string): void {
    try {
        if (typeof localStorage === 'undefined') return;
        localStorage.setItem(key, value);
    } catch {
        // Silently ignore quota/permission errors — UX should not break
    }
}

// ============ Worksheet preferences (reuse safeRead/safeWrite) ============

const KEY_WORKSHEET_PREFIX = 'tirgul.worksheet.';

export function getWorksheetPref(key: string): string | null {
    return safeRead(KEY_WORKSHEET_PREFIX + key);
}

export function setWorksheetPref(key: string, value: string): void {
    safeWrite(KEY_WORKSHEET_PREFIX + key, value);
}

export function getGame3DBestScore(gameId: string): number {
    const raw = safeRead(KEY_3D_BEST_PREFIX + gameId);
    if (!raw) return 0;
    const n = Number(raw);
    return Number.isFinite(n) && n >= 0 ? n : 0;
}

export function setGame3DBestScore(gameId: string, score: number): void {
    if (!Number.isFinite(score) || score < 0) return;
    safeWrite(KEY_3D_BEST_PREFIX + gameId, String(Math.floor(score)));
}

export function getMutePreference(): boolean {
    return safeRead(KEY_MUTE) === '1';
}

export function setMutePreference(muted: boolean): void {
    safeWrite(KEY_MUTE, muted ? '1' : '0');
}

export function getGame3DRecord(gameId: string): Game3DRecord {
    const raw = safeRead(KEY_3D_RECORD_PREFIX + gameId);
    if (!raw) return { bestScore: 0, bestAccuracy: 0, bestStreak: 0, totalPlays: 0 };
    try {
        const parsed = JSON.parse(raw) as Game3DRecord;
        return {
            bestScore: Number.isFinite(parsed.bestScore) ? parsed.bestScore : 0,
            bestAccuracy: Number.isFinite(parsed.bestAccuracy) ? parsed.bestAccuracy : 0,
            bestStreak: Number.isFinite(parsed.bestStreak) ? parsed.bestStreak : 0,
            totalPlays: Number.isFinite(parsed.totalPlays) ? parsed.totalPlays : 0,
        };
    } catch {
        return { bestScore: 0, bestAccuracy: 0, bestStreak: 0, totalPlays: 0 };
    }
}

export function setGame3DRecord(gameId: string, record: Game3DRecord): void {
    safeWrite(KEY_3D_RECORD_PREFIX + gameId, JSON.stringify(record));
}

export function getAudioVolumePreference(): number {
    const raw = safeRead(KEY_VOLUME);
    if (!raw) return 1;
    const n = Number(raw);
    return Number.isFinite(n) && n >= 0 && n <= 1 ? n : 1;
}

export function setAudioVolumePreference(volume: number): void {
    safeWrite(KEY_VOLUME, String(Math.max(0, Math.min(1, volume))));
}

// ============ Audio preference store ============

export interface AudioPrefs {
    muted: boolean;
    volume: number;
}

// Server snapshot: localStorage doesn't exist there. React swaps in the real
// values right after hydration, so SSR markup can't mismatch the client.
const SERVER_AUDIO_PREFS: AudioPrefs = { muted: false, volume: 1 };

// `useSyncExternalStore` compares snapshots by identity, so the object is rebuilt
// only when a stored value actually changes.
let audioCacheKey = '';
let audioSnapshot: AudioPrefs = SERVER_AUDIO_PREFS;
const audioListeners = new Set<() => void>();

/** Client snapshot — always reflects localStorage, but identity-stable when unchanged. */
export function getAudioPrefs(): AudioPrefs {
    const muted = getMutePreference();
    const volume = getAudioVolumePreference();
    const key = `${muted ? 1 : 0}|${volume}`;
    if (key !== audioCacheKey) {
        audioCacheKey = key;
        audioSnapshot = { muted, volume };
    }
    return audioSnapshot;
}

export function getServerAudioPrefs(): AudioPrefs {
    return SERVER_AUDIO_PREFS;
}

export function subscribeAudioPrefs(listener: () => void): () => void {
    audioListeners.add(listener);
    return () => {
        audioListeners.delete(listener);
    };
}

/** Single write path for mute/volume so every subscribed component stays in sync. */
export function setAudioPrefs(patch: Partial<AudioPrefs>): void {
    if (patch.muted !== undefined) setMutePreference(patch.muted);
    if (patch.volume !== undefined) setAudioVolumePreference(patch.volume);
    audioListeners.forEach((listener) => listener());
}
