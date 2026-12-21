"use client";

/**
 * Every sound on the invitation is made here, in the browser, with the Web Audio API.
 * Nothing is downloaded and nothing is borrowed: the effects and the music are synthesised
 * from oscillators and noise, so there is no file to license and no extra page weight.
 *
 * Browsers only allow audio after the guest touches the page, so `unlock()` is called
 * from the seal press. Until then every call is silently ignored.
 */

import type { Theme } from "@/lib/designs";

export type Sfx =
  | "hold" | "seal" | "door" | "whoosh" | "chime" | "sparkle" | "paper"
  | "light" | "tick" | "drop" | "flutter" | "rise" | "pop" | "tap";

type MusicStyle = { root: number; scale: number[]; bpm: number; bright: number };

// Scale degrees in semitones above the root. Evening themes lean on a Yaman-like colour
// (sharp fourth), daytime ones on a gentle major pentatonic, birthdays on a bright major.
const STYLES: Record<Theme, MusicStyle> = {
  mehrab: { root: 146.83, scale: [0, 2, 4, 6, 7, 9, 11], bpm: 72, bright: 0.8 },
  sitara: { root: 138.59, scale: [0, 2, 4, 6, 7, 9, 11], bpm: 64, bright: 0.65 },
  gulposh: { root: 164.81, scale: [0, 2, 4, 7, 9], bpm: 78, bright: 1 },
  saada: { root: 155.56, scale: [0, 2, 4, 7, 9], bpm: 70, bright: 0.85 },
  qufl: { root: 130.81, scale: [0, 2, 3, 7, 8], bpm: 60, bright: 0.7 },
  gulzaar: { root: 174.61, scale: [0, 2, 4, 7, 9], bpm: 74, bright: 0.95 },
  ghubbare: { root: 196.0, scale: [0, 2, 4, 5, 7, 9, 11], bpm: 104, bright: 1.2 },
};

const PREF_KEY = "dawat-sound";

class SoundEngine {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private sfxBus!: GainNode;
  private musicBus!: GainNode;
  private wet!: GainNode;
  private noise: AudioBuffer | null = null;
  private music: { timer: number; style: MusicStyle; next: number; step: number; phrase: number[]; drone: AudioNode[] } | null = null;
  private listeners = new Set<(on: boolean) => void>();
  private _on = true;

  constructor() {
    if (typeof window !== "undefined") {
      this._on = localStorage.getItem(PREF_KEY) !== "off";
      document.addEventListener("visibilitychange", () => {
        if (!this.ctx) return;
        if (document.hidden) this.ctx.suspend();
        else if (this._on) this.ctx.resume();
      });
    }
  }

  get on() {
    return this._on;
  }

  get ready() {
    return !!this.ctx && this.ctx.state === "running";
  }

  subscribe(fn: (on: boolean) => void) {
    this.listeners.add(fn);
    return () => void this.listeners.delete(fn);
  }

  setOn(on: boolean) {
    this._on = on;
    localStorage.setItem(PREF_KEY, on ? "on" : "off");
    if (this.ctx) {
      const t = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(t);
      this.master.gain.setTargetAtTime(on ? 0.9 : 0, t, 0.08);
      if (on) this.ctx.resume();
    }
    this.listeners.forEach((fn) => fn(on));
  }

  /** Must be called from a user gesture (pointerdown / click / keydown). */
  unlock() {
    if (typeof window === "undefined") return;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      this.ctx = ctx;
      this.master = ctx.createGain();
      this.master.gain.value = this._on ? 0.9 : 0;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.ratio.value = 3;
      this.master.connect(comp).connect(ctx.destination);

      // A soft hall made from decaying noise, shared by everything.
      const verb = ctx.createConvolver();
      verb.buffer = this.impulse(2.8, 2.6);
      this.wet = ctx.createGain();
      this.wet.gain.value = 0.32;
      verb.connect(this.wet).connect(this.master);

      this.sfxBus = ctx.createGain();
      this.sfxBus.gain.value = 0.55;
      this.sfxBus.connect(this.master);
      this.sfxBus.connect(verb);

      this.musicBus = ctx.createGain();
      this.musicBus.gain.value = 0;
      this.musicBus.connect(this.master);
      this.musicBus.connect(verb);
    }
    if (this.ctx.state !== "running") this.ctx.resume();
  }

  // ---------- building blocks ----------

  private impulse(seconds: number, decay: number) {
    const ctx = this.ctx!;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  }

  private noiseBuf() {
    if (!this.noise) {
      const ctx = this.ctx!;
      const len = ctx.sampleRate * 2;
      this.noise = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    return this.noise;
  }

  private env(g: GainNode, t: number, peak: number, attack: number, decay: number) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  }

  private tone(freq: number, t: number, opts: { type?: OscillatorType; peak?: number; attack?: number; decay?: number; to?: number; bus?: AudioNode; detune?: number } = {}) {
    const ctx = this.ctx!;
    const { type = "sine", peak = 0.3, attack = 0.005, decay = 0.6, to, bus = this.sfxBus, detune = 0 } = opts;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    o.detune.value = detune;
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + attack + decay);
    this.env(g, t, peak, attack, decay);
    o.connect(g).connect(bus);
    o.start(t);
    o.stop(t + attack + decay + 0.05);
  }

  private noiseHit(t: number, opts: { type?: BiquadFilterType; freq?: number; to?: number; q?: number; peak?: number; attack?: number; decay?: number; am?: number }) {
    const ctx = this.ctx!;
    const { type = "bandpass", freq = 1000, to, q = 1, peak = 0.3, attack = 0.01, decay = 0.4, am } = opts;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf();
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(freq, t);
    if (to) f.frequency.exponentialRampToValueAtTime(to, t + attack + decay);
    const g = ctx.createGain();
    this.env(g, t, peak, attack, decay);
    let out: AudioNode = g;
    if (am) {
      // Fast tremolo, used for wing flutter and paper crackle.
      const trem = ctx.createGain();
      const lfo = ctx.createOscillator();
      const depth = ctx.createGain();
      lfo.frequency.value = am;
      depth.gain.value = 0.5;
      trem.gain.value = 0.5;
      lfo.connect(depth).connect(trem.gain);
      lfo.start(t);
      lfo.stop(t + attack + decay + 0.1);
      g.connect(trem);
      out = trem;
    }
    src.connect(f).connect(g);
    out.connect(this.sfxBus);
    src.start(t, Math.random());
    src.stop(t + attack + decay + 0.1);
  }

  /** A bell: a few inharmonic partials that ring and fade. */
  private bell(freq: number, t: number, peak = 0.12, decay = 2.4) {
    [1, 2.76, 5.4, 8.93].forEach((ratio, i) =>
      this.tone(freq * ratio, t, { peak: peak / (i + 1.4), attack: 0.003, decay: decay / (i * 0.6 + 1) }),
    );
  }

  /** A plucked string, close to a santoor or harp. */
  private pluck(freq: number, t: number, peak: number, bus: AudioNode) {
    const ctx = this.ctx!;
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    const f = ctx.createBiquadFilter();
    const g = ctx.createGain();
    o1.type = "triangle";
    o2.type = "sine";
    o1.frequency.value = freq;
    o2.frequency.value = freq * 2.005;
    f.type = "lowpass";
    f.frequency.setValueAtTime(freq * 9, t);
    f.frequency.exponentialRampToValueAtTime(freq * 1.5, t + 0.9);
    this.env(g, t, peak, 0.004, 1.8);
    o1.connect(f);
    o2.connect(f);
    f.connect(g).connect(bus);
    o1.start(t);
    o2.start(t);
    o1.stop(t + 2);
    o2.stop(t + 2);
  }

  // ---------- effects ----------

  play(name: Sfx, opts: { pitch?: number } = {}) {
    if (!this.ctx || !this._on || this.ctx.state !== "running") return;
    const t = this.ctx.currentTime + 0.01;
    const p = opts.pitch ?? 1;
    switch (name) {
      case "tap":
        this.tone(1200 * p, t, { peak: 0.08, decay: 0.05 });
        break;
      case "hold":
        // A low swell that rises while the seal is pressed.
        this.tone(220, t, { type: "triangle", peak: 0.06, attack: 0.5, decay: 0.5, to: 440 });
        this.noiseHit(t, { freq: 400, to: 1800, q: 2, peak: 0.05, attack: 0.6, decay: 0.3 });
        break;
      case "seal":
        this.noiseHit(t, { type: "highpass", freq: 2500, peak: 0.35, attack: 0.001, decay: 0.09 });
        this.tone(140, t, { peak: 0.35, decay: 0.25, to: 60 });
        this.noiseHit(t + 0.05, { type: "highpass", freq: 3500, peak: 0.15, attack: 0.001, decay: 0.06 });
        break;
      case "door":
        // A wooden knock, then a long low creak as the doors swing.
        this.tone(95, t, { peak: 0.4, decay: 0.3, to: 50 });
        this.noiseHit(t, { freq: 300, q: 3, peak: 0.25, attack: 0.002, decay: 0.15 });
        this.tone(118, t + 0.12, { type: "sawtooth", peak: 0.035, attack: 0.2, decay: 0.9, to: 82 });
        this.noiseHit(t + 0.12, { freq: 900, to: 500, q: 6, peak: 0.07, attack: 0.25, decay: 0.8, am: 23 });
        break;
      case "whoosh":
        this.noiseHit(t, { freq: 300, to: 2600, q: 0.8, peak: 0.25, attack: 0.25, decay: 0.55 });
        break;
      case "chime": {
        const notes = [1, 1.25, 1.5, 2];
        notes.forEach((r, i) => this.bell(523.25 * r * p, t + i * 0.11, 0.1));
        break;
      }
      case "sparkle":
        for (let i = 0; i < 7; i++) this.tone(1800 + Math.random() * 2600, t + i * 0.07 + Math.random() * 0.04, { peak: 0.035, decay: 0.35 });
        break;
      case "paper":
        this.noiseHit(t, { type: "highpass", freq: 1800, peak: 0.12, attack: 0.04, decay: 0.35, am: 31 });
        this.noiseHit(t + 0.3, { type: "bandpass", freq: 3000, q: 0.7, peak: 0.08, attack: 0.08, decay: 0.4 });
        break;
      case "light":
        // A match strike and a warm glow.
        this.noiseHit(t, { type: "highpass", freq: 3000, peak: 0.12, attack: 0.002, decay: 0.12 });
        this.noiseHit(t + 0.05, { freq: 500, q: 0.7, peak: 0.08, attack: 0.15, decay: 0.6 });
        this.bell(784 * p, t + 0.12, 0.06, 1.8);
        break;
      case "tick":
        this.tone(1700 * p, t, { peak: 0.06, decay: 0.04 });
        this.tone(900 * p, t + 0.004, { peak: 0.04, decay: 0.03 });
        break;
      case "drop":
        this.tone(520 * p, t, { peak: 0.2, attack: 0.002, decay: 0.16, to: 1500 * p });
        break;
      case "flutter":
        this.noiseHit(t, { freq: 1100, q: 1.2, peak: 0.18, attack: 0.05, decay: 0.9, am: 17 });
        this.noiseHit(t + 0.35, { freq: 1500, q: 1.2, peak: 0.1, attack: 0.05, decay: 0.7, am: 21 });
        break;
      case "rise":
        this.noiseHit(t, { freq: 200, to: 3000, q: 1.5, peak: 0.12, attack: 1.2, decay: 0.6 });
        [0, 4, 7, 12].forEach((s, i) => this.tone(261.63 * Math.pow(2, s / 12), t + i * 0.18, { type: "triangle", peak: 0.05, attack: 0.3, decay: 1.6 }));
        break;
      case "pop":
        this.noiseHit(t, { type: "lowpass", freq: 1800, peak: 0.45, attack: 0.001, decay: 0.08 });
        this.tone(260, t, { peak: 0.2, decay: 0.12, to: 90 });
        break;
    }
  }

  // ---------- music ----------

  startMusic(theme: Theme) {
    if (!this.ctx) return;
    const style = STYLES[theme];
    if (this.music?.style === style) return;
    this.stopMusic(0.2);
    const ctx = this.ctx;
    const t = ctx.currentTime;

    // Tanpura-like drone: root and fifth, softly filtered and breathing.
    const drone: AudioNode[] = [];
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 500 * style.bright;
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.09;
    lfoGain.gain.value = 180;
    lfo.connect(lfoGain).connect(f.frequency);
    const dg = ctx.createGain();
    dg.gain.value = 0.05;
    [style.root / 2, (style.root / 2) * 1.5, style.root].forEach((fr, i) => {
      const o = ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = fr;
      o.detune.value = (i - 1) * 4;
      o.connect(f);
      o.start(t);
      drone.push(o);
    });
    f.connect(dg).connect(this.musicBus);
    lfo.start(t);
    drone.push(lfo, dg);

    this.musicBus.gain.cancelScheduledValues(t);
    this.musicBus.gain.setValueAtTime(this.musicBus.gain.value, t);
    this.musicBus.gain.linearRampToValueAtTime(0.42, t + 3);

    this.music = { timer: 0, style, next: t + 0.6, step: 0, phrase: [], drone };
    this.music.timer = window.setInterval(() => this.schedule(), 120);
  }

  private schedule() {
    const m = this.music;
    const ctx = this.ctx;
    if (!m || !ctx) return;
    const beat = 60 / m.style.bpm / 2; // eighth notes
    while (m.next < ctx.currentTime + 0.4) {
      if (m.phrase.length === 0) m.phrase = this.phrase(m.style);
      const deg = m.phrase.shift()!;
      if (deg !== -99) {
        const { scale, root } = m.style;
        const oct = Math.floor(deg / scale.length);
        const semis = scale[((deg % scale.length) + scale.length) % scale.length] + 12 * oct;
        const freq = root * 2 * Math.pow(2, semis / 12);
        const accent = m.step % 8 === 0 ? 1 : 0.7;
        this.pluck(freq, m.next + (Math.random() - 0.5) * 0.015, 0.1 * accent, this.musicBus);
        // Every so often, a soft octave echo, as a santoor player would add.
        if (Math.random() < 0.18) this.pluck(freq * 2, m.next + beat * 0.5, 0.04, this.musicBus);
      }
      // Tanpura pluck pattern under the melody, once a bar.
      if (m.step % 8 === 0) {
        const r = m.style.root;
        [r * 0.75, r, r, r * 0.5].forEach((fr, i) => this.pluck(fr, m.next + i * beat * 2, 0.035, this.musicBus));
      }
      m.next += beat;
      m.step++;
    }
  }

  /** A short melodic phrase: a gentle random walk that comes home to the tonic. */
  private phrase(style: MusicStyle) {
    const n = style.scale.length;
    const out: number[] = [];
    let d = [0, 2, 4, n][Math.floor(Math.random() * 4)];
    const len = 12 + Math.floor(Math.random() * 5);
    for (let i = 0; i < len; i++) {
      if (Math.random() < 0.22) out.push(-99);
      else out.push(d);
      const stepBy = [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)];
      d = Math.max(-2, Math.min(n + 4, d + stepBy));
    }
    out.push(n, -99, 0, -99, -99, -99, -99, -99);
    return out;
  }

  stopMusic(fade = 1.2) {
    const m = this.music;
    if (!m || !this.ctx) return;
    clearInterval(m.timer);
    const t = this.ctx.currentTime;
    this.musicBus.gain.cancelScheduledValues(t);
    this.musicBus.gain.setValueAtTime(this.musicBus.gain.value, t);
    this.musicBus.gain.linearRampToValueAtTime(0, t + fade);
    m.drone.forEach((n) => {
      if (n instanceof OscillatorNode) n.stop(t + fade + 0.1);
    });
    this.music = null;
  }
}

let engine: SoundEngine | null = null;

/** The shared sound engine (browser only). */
export function getSound() {
  if (!engine) engine = new SoundEngine();
  return engine;
}
