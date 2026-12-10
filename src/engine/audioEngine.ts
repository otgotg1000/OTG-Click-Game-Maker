import type { AudioTrack, GameSettings, SynthPresetId } from './types';

interface SynthSongConfig {
  bpm: number;
  notes: number[]; // MIDI frequencies in Hz
  bass: number[];
  waveform: OscillatorType;
}

const SYNTH_SONGS: Record<SynthPresetId, SynthSongConfig> = {
  menu_serenade: {
    bpm: 84,
    notes: [261.63, 329.63, 392.0, 493.88, 440.0, 392.0, 329.63, 293.66],
    bass: [130.81, 130.81, 164.81, 164.81, 174.61, 174.61, 146.83, 196.0],
    waveform: 'triangle',
  },
  agency_lounge: {
    bpm: 96,
    notes: [293.66, 349.23, 440.0, 523.25, 440.0, 392.0, 349.23, 329.63],
    bass: [146.83, 146.83, 110.0, 110.0, 130.81, 130.81, 146.83, 164.81],
    waveform: 'sine',
  },
  rehearsal_pulse: {
    bpm: 118,
    notes: [329.63, 392.0, 440.0, 523.25, 587.33, 523.25, 440.0, 392.0],
    bass: [164.81, 164.81, 196.0, 196.0, 220.0, 220.0, 196.0, 164.81],
    waveform: 'triangle',
  },
  dialogue_warm: {
    bpm: 76,
    notes: [246.94, 293.66, 369.99, 440.0, 392.0, 329.63, 293.66, 246.94],
    bass: [123.47, 123.47, 146.83, 146.83, 130.81, 130.81, 110.0, 123.47],
    waveform: 'sine',
  },
  leaderboard_fanfare: {
    bpm: 124,
    notes: [392.0, 493.88, 587.33, 783.99, 659.25, 587.33, 493.88, 587.33],
    bass: [196.0, 196.0, 246.94, 246.94, 261.63, 261.63, 220.0, 196.0],
    waveform: 'triangle',
  },
};

class OfflineAudioEngine {
  private ctx: AudioContext | null = null;
  private synthTimer: number | null = null;
  private htmlAudio: HTMLAudioElement | null = null;
  private currentTrackId: string | null = null;
  private stepIndex = 0;
  private settings: Pick<GameSettings, 'masterVolume' | 'bgmVolume' | 'sfxVolume'> = {
    masterVolume: 75,
    bgmVolume: 65,
    sfxVolume: 80,
  };

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private getBgmGain(): number {
    return Math.max(0, Math.min(1, (this.settings.masterVolume / 100) * (this.settings.bgmVolume / 100)));
  }

  private getSfxGain(): number {
    return Math.max(0, Math.min(1, (this.settings.masterVolume / 100) * (this.settings.sfxVolume / 100)));
  }

  public updateVolumes(settings: Pick<GameSettings, 'masterVolume' | 'bgmVolume' | 'sfxVolume'>): void {
    this.settings = { ...settings };
    if (this.htmlAudio) {
      this.htmlAudio.volume = this.getBgmGain();
    }
  }

  public getCurrentTrackId(): string | null {
    return this.currentTrackId;
  }

  public playTrack(track: AudioTrack): void {
    this.stop();
    this.currentTrackId = track.id;

    if (track.kind === 'uploaded' && track.dataUrl) {
      try {
        const audio = new Audio(track.dataUrl);
        audio.loop = track.loop;
        audio.volume = this.getBgmGain();
        this.htmlAudio = audio;
        void audio.play().catch(() => {});
      } catch {
        // Ignore autoplay restrictions gracefully
      }
      return;
    }

    const preset: SynthPresetId = track.synthPreset ?? 'menu_serenade';
    const song = SYNTH_SONGS[preset] ?? SYNTH_SONGS.menu_serenade;
    const stepMs = Math.round((60 / song.bpm) * 1000);
    this.stepIndex = 0;

    const triggerStep = () => {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const gainLevel = this.getBgmGain() * 0.12;
      if (gainLevel <= 0.001) return;

      const now = ctx.currentTime;
      const noteFreq = song.notes[this.stepIndex % song.notes.length];
      const bassFreq = song.bass[this.stepIndex % song.bass.length];

      // Melody voice
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = song.waveform;
      osc.frequency.setValueAtTime(noteFreq, now);
      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(gainLevel, now + 0.04);
      env.gain.exponentialRampToValueAtTime(0.0001, now + Math.min(0.65, stepMs / 1000));
      osc.connect(env);
      env.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + Math.min(0.7, stepMs / 1000 + 0.05));

      // Warm bass voice on even beats
      if (this.stepIndex % 2 === 0) {
        const bassOsc = ctx.createOscillator();
        const bassEnv = ctx.createGain();
        bassOsc.type = 'sine';
        bassOsc.frequency.setValueAtTime(bassFreq, now);
        bassEnv.gain.setValueAtTime(0.0001, now);
        bassEnv.gain.exponentialRampToValueAtTime(gainLevel * 0.75, now + 0.05);
        bassEnv.gain.exponentialRampToValueAtTime(0.0001, now + (stepMs / 1000) * 1.6);
        bassOsc.connect(bassEnv);
        bassEnv.connect(ctx.destination);
        bassOsc.start(now);
        bassOsc.stop(now + (stepMs / 1000) * 1.7);
      }

      this.stepIndex += 1;
      if (!track.loop && this.stepIndex >= song.notes.length * 2) {
        this.stop();
      }
    };

    triggerStep();
    this.synthTimer = window.setInterval(triggerStep, stepMs);
  }

  public playSfx(
    kind:
      | 'click'
      | 'success'
      | 'alert'
      | 'sfx_click'
      | 'sfx_coin'
      | 'sfx_levelup'
      | 'sfx_alert'
      | 'sfx_whoosh' = 'sfx_click',
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const gainLevel = this.getSfxGain() * 0.16;
    if (gainLevel <= 0.001) return;

    const normalized =
      kind === 'click'
        ? 'sfx_click'
        : kind === 'success'
          ? 'sfx_levelup'
          : kind === 'alert'
            ? 'sfx_alert'
            : kind;

    const scheduleTone = () => {
      try {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const env = ctx.createGain();

        if (normalized === 'sfx_click') {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(520, now);
          osc.frequency.exponentialRampToValueAtTime(720, now + 0.05);
          env.gain.setValueAtTime(0.0001, now);
          env.gain.exponentialRampToValueAtTime(gainLevel, now + 0.01);
          env.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
          osc.connect(env);
          env.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.1);
        } else if (normalized === 'sfx_coin') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(987.77, now);
          osc.frequency.setValueAtTime(1318.51, now + 0.07);
          env.gain.setValueAtTime(0.0001, now);
          env.gain.exponentialRampToValueAtTime(gainLevel, now + 0.012);
          env.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
          osc.connect(env);
          env.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.3);
        } else if (normalized === 'sfx_levelup') {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(523.25, now);
          osc.frequency.setValueAtTime(659.25, now + 0.07);
          osc.frequency.setValueAtTime(783.99, now + 0.14);
          osc.frequency.setValueAtTime(1046.5, now + 0.21);
          env.gain.setValueAtTime(0.0001, now);
          env.gain.exponentialRampToValueAtTime(gainLevel, now + 0.015);
          env.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
          osc.connect(env);
          env.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.4);
        } else if (normalized === 'sfx_whoosh') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(190, now);
          osc.frequency.exponentialRampToValueAtTime(640, now + 0.09);
          osc.frequency.exponentialRampToValueAtTime(140, now + 0.22);
          env.gain.setValueAtTime(0.0001, now);
          env.gain.exponentialRampToValueAtTime(gainLevel * 0.9, now + 0.05);
          env.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
          osc.connect(env);
          env.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.26);
        } else {
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(280, now);
          osc.frequency.linearRampToValueAtTime(190, now + 0.16);
          env.gain.setValueAtTime(0.0001, now);
          env.gain.exponentialRampToValueAtTime(gainLevel, now + 0.015);
          env.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
          osc.connect(env);
          env.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.24);
        }
      } catch {
        // Ignore AudioContext scheduling errors
      }
    };

    if (ctx.state === 'suspended') {
      void ctx
        .resume()
        .then(scheduleTone)
        .catch(() => {});
      return;
    }
    scheduleTone();
  }

  public playSfxTrack(track: AudioTrack): void {
    if (track.kind === 'uploaded' && track.dataUrl) {
      try {
        const sfxAudio = new Audio(track.dataUrl);
        sfxAudio.loop = false;
        sfxAudio.volume = this.getSfxGain();
        void sfxAudio.play().catch(() => {});
      } catch {
        // Ignore autoplay restrictions
      }
      return;
    }
    this.playSfx(track.sfxPreset ?? 'sfx_coin');
  }

  public stop(): void {
    if (this.synthTimer !== null) {
      window.clearInterval(this.synthTimer);
      this.synthTimer = null;
    }
    if (this.htmlAudio) {
      this.htmlAudio.pause();
      this.htmlAudio.currentTime = 0;
      this.htmlAudio = null;
    }
    this.currentTrackId = null;
  }
}

export const audioEngine = new OfflineAudioEngine();
