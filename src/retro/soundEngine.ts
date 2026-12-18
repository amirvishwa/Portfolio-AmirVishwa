// Subtle Web Audio API retro sound engine (no external audio files)

type Listener = (muted: boolean) => void;

const MUTE_STORAGE_KEY = 'sav-os-muted';

function readInitialMuted(): boolean {
  try {
    return typeof window !== 'undefined' && window.sessionStorage.getItem(MUTE_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

class RetroSoundEngine {
  private ctx: AudioContext | null = null;
  private muted = readInitialMuted();
  private listeners = new Set<Listener>();
  private musicTimer: number | null = null;
  private musicPlaying = false;
  private musicTrack = 0;
  private musicStep = 0;
  private ambientStarted = false;
  private ambientMasterGain: GainNode | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    if (!this.ctx) {
      this.ctx = new Ctor();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public unlockAudio(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(next: boolean): void {
    this.muted = next;
    try {
      if (typeof window !== 'undefined') {
        window.sessionStorage.setItem(MUTE_STORAGE_KEY, next ? '1' : '0');
      }
    } catch {
      // ignore storage errors in restricted contexts
    }
    if (next && this.musicPlaying) {
      this.stopMusic();
    }
    if (this.ambientMasterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.ambientMasterGain.gain.cancelScheduledValues(now);
      this.ambientMasterGain.gain.setTargetAtTime(next ? 0.0001 : 1.0, now, 0.08);
    }
    this.listeners.forEach((cb) => cb(this.muted));
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  /**
   * Subtle atmospheric room tone: filtered brown/pink fan air + very low CRT/PSU hum.
   * Must only be started from explicit user interaction (START button / Enter).
   */
  public startAmbient(): void {
    if (this.ambientStarted) {
      if (this.ambientMasterGain && this.ctx && !this.muted) {
        const now = this.ctx.currentTime;
        this.ambientMasterGain.gain.cancelScheduledValues(now);
        this.ambientMasterGain.gain.setTargetAtTime(1.0, now, 0.25);
      }
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx) return;

    this.ambientStarted = true;
    const now = ctx.currentTime + 0.05;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    if (!this.muted) {
      master.gain.linearRampToValueAtTime(1.0, now + 2.2);
    }
    master.connect(ctx.destination);
    this.ambientMasterGain = master;

    // 1. Seamless 4s brownian/pink-filtered air & quiet cooling fan bed
    const durationSec = 4;
    const length = Math.floor(ctx.sampleRate * durationSec);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.03 * white) / 1.03;
      data[i] = lastOut * 2.2;
    }
    // Crossfade last 2048 samples into start so loop seam is click-free
    const fadeLen = Math.min(2048, Math.floor(length / 8));
    for (let i = 0; i < fadeLen; i++) {
      const t = i / fadeLen;
      data[i] = data[i] * t + data[length - fadeLen + i] * (1 - t);
    }

    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = buffer;
    noiseSrc.loop = true;

    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.setValueAtTime(72, now);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(340, now);
    lowpass.Q.setValueAtTime(0.65, now);

    const airGain = ctx.createGain();
    airGain.gain.setValueAtTime(0.018, now); // ~-35dB subtle room/fan air

    noiseSrc.connect(highpass);
    highpass.connect(lowpass);
    lowpass.connect(airGain);
    airGain.connect(master);
    noiseSrc.start(now);

    // 2. Barely-there warm 60Hz + 120Hz electronics/CRT power hum
    const humFilter = ctx.createBiquadFilter();
    humFilter.type = 'lowpass';
    humFilter.frequency.setValueAtTime(160, now);
    humFilter.connect(master);

    const humFund = ctx.createOscillator();
    humFund.type = 'sine';
    humFund.frequency.setValueAtTime(60, now);
    const humFundGain = ctx.createGain();
    humFundGain.gain.setValueAtTime(0.005, now);
    humFund.connect(humFundGain);
    humFundGain.connect(humFilter);
    humFund.start(now);

    const humHarm = ctx.createOscillator();
    humHarm.type = 'sine';
    humHarm.frequency.setValueAtTime(120, now);
    const humHarmGain = ctx.createGain();
    humHarmGain.gain.setValueAtTime(0.002, now);
    humHarm.connect(humHarmGain);
    humHarmGain.connect(humFilter);
    humHarm.start(now);
  }

  public isAmbientActive(): boolean {
    return this.ambientStarted && !this.muted;
  }

  /** Warm year-2000 polyphonic startup chime (~1.4s) */
  public playStartup(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + 0.03;
    const notes = [261.63, 329.63, 392.0, 493.88, 523.25]; // C4 E4 G4 B4 C5
    const master = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1850, now);

    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(0.09, now + 0.08);
    master.gain.exponentialRampToValueAtTime(0.0008, now + 1.55);

    filter.connect(master);
    master.connect(ctx.destination);

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();
      const start = now + idx * 0.095;
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, start);

      noteGain.gain.setValueAtTime(0.0001, start);
      noteGain.gain.linearRampToValueAtTime(0.28 / (idx * 0.25 + 1), start + 0.04);
      noteGain.gain.exponentialRampToValueAtTime(0.001, start + 1.25);

      osc.connect(noteGain);
      noteGain.connect(filter);
      osc.start(start);
      osc.stop(start + 1.35);
    });
  }

  /** Subtle mechanical mouse micro-switch click */
  public playClick(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(980, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.018);

    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.022);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.026);
  }

  /** Subtle vintage mechanical keydown clack */
  public playKeydown(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const jitter = (Math.random() - 0.5) * 45;

    osc.type = 'square';
    osc.frequency.setValueAtTime(390 + jitter, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.016);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(750, now);
    filter.Q.setValueAtTime(1.4, now);

    gain.gain.setValueAtTime(0.03, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.018);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.022);
  }

  /** Gentle ambient retro tracker loop for the Music Player app */
  public startMusic(trackIndex = 0): void {
    this.musicTrack = trackIndex;
    this.stopMusic();
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.musicPlaying = true;
    const patterns = [
      // Track 0: Late Night Desk (calm electric piano Rhodes-like intervals)
      [261.63, 329.63, 392.0, 493.88, 392.0, 329.63, 293.66, 349.23],
      // Track 1: 1999 Modem Dreams (soft pentatonic synth pad)
      [220.0, 261.63, 329.63, 392.0, 440.0, 392.0, 329.63, 261.63],
    ];

    const playStep = () => {
      if (!this.musicPlaying || this.muted || !this.ctx) return;
      const scale = patterns[this.musicTrack % patterns.length];
      const freq = scale[this.musicStep % scale.length];
      this.musicStep += 1;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1100, now);

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.032, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.65);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.7);
    };

    playStep();
    this.musicTimer = window.setInterval(playStep, 520);
  }

  public stopMusic(): void {
    this.musicPlaying = false;
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public isMusicPlaying(): boolean {
    return this.musicPlaying;
  }
}

export const soundEngine = new RetroSoundEngine();
