import { STORAGE_KEYS } from '../config/constants';

export type ComedySfxName =
  | 'punch'
  | 'heavySlam'
  | 'dramaticSting'
  | 'tramBell'
  | 'jump'
  | 'uiClick'
  | 'crateSmash';

export interface AudioPersistedState {
  muted: boolean;
  volume: number;
}

export function loadAudioState(storage?: Storage): AudioPersistedState {
  try {
    const store = storage ?? (typeof localStorage !== 'undefined' ? localStorage : undefined);
    if (!store) return { muted: false, volume: 0.7 };
    const raw = store.getItem(STORAGE_KEYS.audio);
    if (!raw) return { muted: false, volume: 0.7 };
    const parsed = JSON.parse(raw) as Partial<AudioPersistedState>;
    return {
      muted: Boolean(parsed.muted),
      volume:
        typeof parsed.volume === 'number' && Number.isFinite(parsed.volume)
          ? Math.max(0, Math.min(1, parsed.volume))
          : 0.7,
    };
  } catch {
    return { muted: false, volume: 0.7 };
  }
}

export function saveAudioState(state: AudioPersistedState, storage?: Storage): void {
  try {
    const store = storage ?? (typeof localStorage !== 'undefined' ? localStorage : undefined);
    if (!store) return;
    store.setItem(STORAGE_KEYS.audio, JSON.stringify(state));
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * Autoplay-safe procedural Web Audio synthesizer with a 1930s Jongno Swing-Trot
 * lookahead BGM sequencer (25ms tick, 100ms lookahead) and comedy SFX palette.
 */
export class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muted: boolean;
  private volume: number;
  private unlocked = false;
  private bgmTrack = 'jongno_swing';
  private schedulerTimer: number | null = null;
  private nextStepTime = 0;
  private stepIndex = 0;
  private bgmRunning = false;

  // 16-step 1930s Jongno Swing-Trot pattern (A minor / C major pentatonic vintage groove)
  private readonly bassLine = [45, 0, 48, 0, 52, 0, 50, 0, 45, 0, 43, 0, 40, 0, 43, 44];
  private readonly leadLine = [69, 0, 72, 74, 76, 0, 74, 72, 69, 0, 67, 64, 67, 0, 69, 0];
  private readonly chordRoots = [57, 0, 0, 0, 60, 0, 0, 0, 53, 0, 0, 0, 52, 0, 55, 0];

  constructor(storage?: Storage) {
    const saved = loadAudioState(storage);
    this.muted = saved.muted;
    this.volume = saved.volume;
  }

  getState(): { unlocked: boolean; muted: boolean; bgmTrack: string; volume: number } {
    return {
      unlocked: this.unlocked,
      muted: this.muted,
      bgmTrack: this.bgmTrack,
      volume: this.volume,
    };
  }

  isMuted(): boolean {
    return this.muted;
  }

  unlock(): void {
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : this.volume;
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().then(() => {
          this.unlocked = this.ctx?.state === 'running';
          if (this.unlocked && !this.bgmRunning) {
            this.startBgm();
          }
        }).catch(() => {
          // Headless autoplay block; stay silent with zero errors
        });
      } else if (this.ctx.state === 'running') {
        this.unlocked = true;
        if (!this.bgmRunning) {
          this.startBgm();
        }
      }
    } catch {
      // Never throw in restricted audio environments
    }
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    saveAudioState({ muted: this.muted, volume: this.volume });
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.02);
    }
    if (!this.muted) {
      this.unlock();
      this.playSfx('uiClick');
    }
    return this.muted;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    saveAudioState({ muted: this.muted, volume: this.volume });
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.02);
    }
  }

  private startBgm(): void {
    if (!this.ctx || this.bgmRunning) return;
    this.bgmRunning = true;
    this.nextStepTime = this.ctx.currentTime + 0.05;
    this.schedulerTimer = window.setInterval(() => this.scheduleSteps(), 25);
  }

  stop(): void {
    if (this.schedulerTimer !== null) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    this.bgmRunning = false;
  }

  private scheduleSteps(): void {
    if (!this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    const lookahead = 0.1;
    const bpm = 114;
    const eighthSec = 60 / bpm / 2;

    if (this.nextStepTime < this.ctx.currentTime - 0.2) {
      this.nextStepTime = this.ctx.currentTime + 0.05;
    }

    while (this.nextStepTime < this.ctx.currentTime + lookahead) {
      const idx = this.stepIndex % 16;
      const swingOffset = idx % 2 === 1 ? eighthSec * 0.22 : 0;
      const t = this.nextStepTime + swingOffset;

      if (!this.muted) {
        this.scheduleSwingStep(idx, t, eighthSec);
      }

      this.nextStepTime += eighthSec;
      this.stepIndex++;
    }
  }

  private scheduleSwingStep(idx: number, t: number, stepLen: number): void {
    if (!this.ctx || !this.masterGain) return;

    // Walking upright bass
    const bassMidi = this.bassLine[idx];
    if (bassMidi > 0) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(midiToHz(bassMidi), t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + stepLen * 1.4);
      osc.connect(gain).connect(this.masterGain);
      osc.start(t);
      osc.stop(t + stepLen * 1.5);
    }

    // Swung accordion/brass chord stab
    const chordRoot = this.chordRoots[idx];
    if (chordRoot > 0) {
      const intervals = [0, 3, 7];
      for (const semi of intervals) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(midiToHz(chordRoot + semi), t);
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1150, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.026, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t + stepLen * 1.7);
        osc.connect(filter).connect(gain).connect(this.masterGain);
        osc.start(t);
        osc.stop(t + stepLen * 1.8);
      }
    }

    // Retro comic swing lead melody
    const leadMidi = this.leadLine[idx];
    if (leadMidi > 0) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(midiToHz(leadMidi), t);
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1600, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.045, t + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.001, t + stepLen * 1.1);
      osc.connect(filter).connect(gain).connect(this.masterGain);
      osc.start(t);
      osc.stop(t + stepLen * 1.2);
    }

    // Brushed swing hi-hat tick on offbeats
    if (idx % 2 === 1) {
      this.playNoiseBurst(t, 0.035, 5200, 0.025);
    }
  }

  private playNoiseBurst(t: number, duration: number, freq: number, level: number): void {
    if (!this.ctx || !this.masterGain) return;
    const bufferSize = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq, t);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(level, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    src.connect(filter).connect(gain).connect(this.masterGain);
    src.start(t);
    src.stop(t + duration);
  }

  playSfx(name: ComedySfxName): void {
    if (this.muted || !this.ctx || !this.masterGain || this.ctx.state !== 'running') {
      return;
    }
    const t = this.ctx.currentTime;
    switch (name) {
      case 'punch': {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(190, t);
        osc.frequency.exponentialRampToValueAtTime(48, t + 0.11);
        gain.gain.setValueAtTime(0.32, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
        osc.connect(gain).connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 0.13);
        this.playNoiseBurst(t, 0.08, 1200, 0.24);
        break;
      }
      case 'heavySlam': {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, t);
        osc.frequency.exponentialRampToValueAtTime(34, t + 0.24);
        gain.gain.setValueAtTime(0.34, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
        osc.connect(gain).connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 0.26);
        this.playNoiseBurst(t, 0.16, 700, 0.3);
        break;
      }
      case 'dramaticSting': {
        // Bold "사딸라!" brass power chord sting
        const notes = [57, 64, 69, 73];
        for (const n of notes) {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(midiToHz(n), t);
          const filter = this.ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(2600, t);
          filter.frequency.exponentialRampToValueAtTime(800, t + 0.48);
          gain.gain.setValueAtTime(0.001, t);
          gain.gain.linearRampToValueAtTime(0.11, t + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.52);
          osc.connect(filter).connect(gain).connect(this.masterGain);
          osc.start(t);
          osc.stop(t + 0.54);
        }
        this.playNoiseBurst(t, 0.14, 1500, 0.2);
        break;
      }
      case 'tramBell': {
        for (const offset of [0, 0.16]) {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(1320, t + offset);
          gain.gain.setValueAtTime(0.11, t + offset);
          gain.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.28);
          osc.connect(gain).connect(this.masterGain);
          osc.start(t + offset);
          osc.stop(t + offset + 0.3);
        }
        break;
      }
      case 'jump': {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220, t);
        osc.frequency.exponentialRampToValueAtTime(520, t + 0.12);
        gain.gain.setValueAtTime(0.16, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
        osc.connect(gain).connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 0.14);
        break;
      }
      case 'crateSmash': {
        this.playNoiseBurst(t, 0.19, 900, 0.32);
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(140, t);
        osc.frequency.exponentialRampToValueAtTime(42, t + 0.15);
        gain.gain.setValueAtTime(0.22, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
        osc.connect(gain).connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 0.18);
        break;
      }
      case 'uiClick': {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(660, t);
        osc.frequency.exponentialRampToValueAtTime(880, t + 0.055);
        gain.gain.setValueAtTime(0.12, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
        osc.connect(gain).connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 0.07);
        break;
      }
    }
  }
}
