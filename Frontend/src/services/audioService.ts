/**
 * Web Audio API Alert Synthesizer
 * Generates distinct sound alerts for CRITICAL, HIGH, and NORMAL events
 * with full mute/unmute management and browser audio context resume.
 */

import { RiskLevel } from '../types/contracts';

class AudioAlertService {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;
  private lastPlayed: Record<string, number> = {};

  constructor() {
    // Check localStorage for mute preference
    const saved = localStorage.getItem('crowdguard_muted');
    if (saved !== null) {
      this.muted = saved === 'true';
    }
  }

  private getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    localStorage.setItem('crowdguard_muted', String(muted));
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public playAlert(level: RiskLevel, force: boolean = false): void {
    if (this.muted && !force) return;

    // Rate-limit sounds so they don't overlap chaotically (min 3 sec interval per level unless forced)
    const now = Date.now();
    if (!force && this.lastPlayed[level] && now - this.lastPlayed[level] < 3000) {
      return;
    }
    this.lastPlayed[level] = now;

    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;

      if (level === 'CRITICAL') {
        this.playCriticalAlarm(ctx);
      } else if (level === 'HIGH') {
        this.playHighWarning(ctx);
      } else if (level === 'MODERATE') {
        this.playModerateChime(ctx);
      } else {
        this.playNormalChime(ctx);
      }
    } catch {
      // Audio context error or autoplay block
    }
  }

  private playCriticalAlarm(ctx: AudioContext): void {
    // Urgent 3-pulse alternating siren (880Hz / 660Hz)
    const now = ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      const startTime = now + i * 0.35;
      osc.frequency.setValueAtTime(880, startTime);
      osc.frequency.exponentialRampToValueAtTime(587.33, startTime + 0.15);
      osc.frequency.exponentialRampToValueAtTime(880, startTime + 0.3);

      gain.gain.setValueAtTime(0.01, startTime);
      gain.gain.linearRampToValueAtTime(0.3, startTime + 0.05);
      gain.gain.linearRampToValueAtTime(0.01, startTime + 0.32);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + 0.33);
    }
  }

  private playHighWarning(ctx: AudioContext): void {
    // Double beep warning (600Hz -> 750Hz)
    const now = ctx.currentTime;
    [0, 0.22].forEach((offset, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'square';
      const startTime = now + offset;
      const freq = idx === 0 ? 587.33 : 783.99;
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.01, startTime);
      gain.gain.linearRampToValueAtTime(0.18, startTime + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.18);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + 0.19);
    });
  }

  private playModerateChime(ctx: AudioContext): void {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(523.25, now); // C5
    osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.15); // E5

    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.15, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.3);
  }

  private playNormalChime(ctx: AudioContext): void {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, now); // A4
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.12); // A5

    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.1, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.25);
  }
}

export const audioService = new AudioAlertService();

