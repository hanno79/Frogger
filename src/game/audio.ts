// Frogger Traffic Rush - Web Audio synthesized SFX & background music.
// No binary assets: all sounds are generated procedurally.
import type { GameEvent } from "./types";

class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicTimer: ReturnType<typeof setInterval> | null = null;
  private muted = false;

  private ensure(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctor) return null;
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.3;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
    return this.ctx;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 0.3;
  }

  private blip(
    freq: number,
    duration: number,
    type: OscillatorType = "square",
    startGain = 0.4,
  ): void {
    const ctx = this.ensure();
    if (!ctx || !this.master) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(startGain, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  private sweep(from: number, to: number, duration: number): void {
    const ctx = this.ensure();
    if (!ctx || !this.master) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(from, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(to, ctx.currentTime + duration);
    gain.gain.setValueAtTime(0.4, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  play(event: GameEvent): void {
    switch (event) {
      case "jump":
        this.blip(660, 0.1, "square");
        break;
      case "carHit":
        this.sweep(300, 60, 0.35);
        break;
      case "splash":
        this.blip(200, 0.25, "sine");
        break;
      case "powerup":
        this.blip(880, 0.08);
        setTimeout(() => this.blip(1320, 0.12), 80);
        break;
      case "goal":
        this.blip(784, 0.1);
        setTimeout(() => this.blip(1047, 0.15), 100);
        break;
      case "gameover":
        this.sweep(440, 80, 0.8);
        break;
    }
  }

  // Simple looping bass-line "Traffic Rush Beat".
  startMusic(): void {
    const ctx = this.ensure();
    if (!ctx || !this.master || this.musicTimer) return;
    const notes = [196, 196, 233, 262, 233, 196, 175, 196];
    let i = 0;
    this.musicTimer = setInterval(() => {
      this.blip(notes[i % notes.length], 0.18, "triangle", 0.18);
      i += 1;
    }, 260);
  }

  stopMusic(): void {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const audioEngine = new AudioEngine();
