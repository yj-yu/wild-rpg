import { describe, expect, it } from 'vitest';
import { AudioEngine, loadAudioState, saveAudioState } from '../../src/engine/audio';
import { FACE_EXPRESSIONS } from '../../src/entities/characterRig';

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, value);
    },
  };
}

describe('AudioEngine & character face expressions', () => {
  it('persists audio mute & volume state cleanly under wild-rpg:audio', () => {
    const store = createMemoryStorage();
    expect(loadAudioState(store)).toEqual({ muted: false, volume: 0.7 });

    saveAudioState({ muted: true, volume: 0.45 }, store);
    expect(loadAudioState(store)).toEqual({ muted: true, volume: 0.45 });

    const engine = new AudioEngine(store);
    expect(engine.isMuted()).toBe(true);
    // Silent no-op when AudioContext is not unlocked (safe in headless QA / Node)
    expect(() => engine.playSfx('punch')).not.toThrow();
    expect(() => engine.playSfx('dramaticSting')).not.toThrow();
  });

  it('defines all 6 required comic facial expressions', () => {
    expect(FACE_EXPRESSIONS).toContain('neutral');
    expect(FACE_EXPRESSIONS).toContain('fierce');
    expect(FACE_EXPRESSIONS).toContain('shocked_goja');
    expect(FACE_EXPRESSIONS).toContain('smug_4dollar');
    expect(FACE_EXPRESSIONS).toContain('sweat');
    expect(FACE_EXPRESSIONS).toContain('dizzy');
    expect(FACE_EXPRESSIONS.length).toBeGreaterThanOrEqual(6);
  });
});
