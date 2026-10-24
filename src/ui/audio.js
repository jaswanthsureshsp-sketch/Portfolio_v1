/**
 * audio.js — Ambient audio manager using Web Audio API.
 * Generates a soft, icy drone procedurally (no external files needed).
 * Provides distinct procedural crystal chimes and haptic clicks for all stage interactions.
 */

export class AudioManager {
  constructor() {
    this._ctx     = null;
    this._playing = false;
    this._nodes   = [];
  }

  async init() {
    if (this._ctx) return;
    this._ctx = new (window.AudioContext || window.webkitAudioContext)();

    // Master gain
    this._masterGain = this._ctx.createGain();
    this._masterGain.gain.value = 0;
    this._masterGain.connect(this._ctx.destination);

    // ─── Drone oscillators ───
    const freqs = [55, 82.4, 110, 164.8]; // A1, E2, A2, E3
    freqs.forEach((f, i) => {
      const osc  = this._ctx.createOscillator();
      const gain = this._ctx.createGain();
      const filter = this._ctx.createBiquadFilter();

      osc.type      = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = f + Math.random() * 0.5; // slight detune

      filter.type            = 'lowpass';
      filter.frequency.value = 400;
      filter.Q.value         = 2;

      gain.gain.value = 0.04 - i * 0.008;

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this._masterGain);
      osc.start();

      this._nodes.push({ osc, gain, filter });
    });

    // ─── Subtle noise layer ───
    const bufferSize = this._ctx.sampleRate * 2;
    const noiseBuffer = this._ctx.createBuffer(1, bufferSize, this._ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1);
    const noise  = this._ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop   = true;
    const noiseFilter = this._ctx.createBiquadFilter();
    noiseFilter.type            = 'lowpass';
    noiseFilter.frequency.value = 200;
    const noiseGain = this._ctx.createGain();
    noiseGain.gain.value = 0.008;
    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this._masterGain);
    noise.start();
  }

  async play() {
    if (!this._ctx) await this.init();
    if (this._ctx.state === 'suspended') await this._ctx.resume();
    this._masterGain.gain.cancelScheduledValues(this._ctx.currentTime);
    this._masterGain.gain.linearRampToValueAtTime(1, this._ctx.currentTime + 2.0);
    this._playing = true;
  }

  pause() {
    if (!this._ctx || !this._playing) return;
    this._masterGain.gain.cancelScheduledValues(this._ctx.currentTime);
    this._masterGain.gain.linearRampToValueAtTime(0, this._ctx.currentTime + 1.0);
    this._playing = false;
  }

  toggle() {
    this._playing ? this.pause() : this.play();
    return this._playing;
  }

  async resume() {
    if (this._ctx && this._ctx.state === 'suspended') {
      try {
        await this._ctx.resume();
      } catch { /* ignore */ }
    }
  }

  get isSuspended() {
    return this._ctx && this._ctx.state === 'suspended';
  }

  /**
   * Play a subtle icy tactile click for small controls (arrows, toggles).
   */
  playClick(freq = 880) {
    if (!this._ctx || !this._playing || this._ctx.state !== 'running') return;
    try {
      const t = this._ctx.currentTime;
      const osc = this._ctx.createOscillator();
      const gain = this._ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.4, t + 0.05);
      gain.gain.setValueAtTime(0.03, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
      osc.connect(gain);
      gain.connect(this._ctx.destination);
      osc.start(t);
      osc.stop(t + 0.06);
    } catch { /* ignore audio error */ }
  }

  /**
   * Play tailored procedural crystal cues for icons, copy, and return.
   */
  playChime(type) {
    if (!this._ctx || !this._playing || this._ctx.state !== 'running') return;
    try {
      const t = this._ctx.currentTime;

      if (type === 'github') {
        const osc = this._ctx.createOscillator();
        const gain = this._ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(780, t);
        osc.frequency.exponentialRampToValueAtTime(860, t + 0.12);
        gain.gain.setValueAtTime(0.045, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
        osc.connect(gain);
        gain.connect(this._ctx.destination);
        osc.start(t);
        osc.stop(t + 0.15);
      } else if (type === 'linkedin') {
        const osc = this._ctx.createOscillator();
        const gain = this._ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(920, t);
        osc.frequency.exponentialRampToValueAtTime(1080, t + 0.12);
        gain.gain.setValueAtTime(0.045, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
        osc.connect(gain);
        gain.connect(this._ctx.destination);
        osc.start(t);
        osc.stop(t + 0.15);
      } else if (type === 'email') {
        const osc = this._ctx.createOscillator();
        const gain = this._ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(1040, t);
        osc.frequency.exponentialRampToValueAtTime(1220, t + 0.14);
        gain.gain.setValueAtTime(0.04, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
        osc.connect(gain);
        gain.connect(this._ctx.destination);
        osc.start(t);
        osc.stop(t + 0.17);
      } else if (type === 'copy') {
        // Crisp two-tone affirmative ping
        const osc1 = this._ctx.createOscillator();
        const gain1 = this._ctx.createGain();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(1046, t); // C6
        gain1.gain.setValueAtTime(0.04, t);
        gain1.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
        osc1.connect(gain1);
        gain1.connect(this._ctx.destination);
        osc1.start(t);
        osc1.stop(t + 0.09);

        const osc2 = this._ctx.createOscillator();
        const gain2 = this._ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(1318, t + 0.06); // E6
        gain2.gain.setValueAtTime(0.045, t + 0.06);
        gain2.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
        osc2.connect(gain2);
        gain2.connect(this._ctx.destination);
        osc2.start(t + 0.06);
        osc2.stop(t + 0.19);
      } else if (type === 'return') {
        // Soft descending return tone
        const osc = this._ctx.createOscillator();
        const gain = this._ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(680, t);
        osc.frequency.exponentialRampToValueAtTime(440, t + 0.22);
        gain.gain.setValueAtTime(0.04, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
        osc.connect(gain);
        gain.connect(this._ctx.destination);
        osc.start(t);
        osc.stop(t + 0.25);
      }
    } catch { /* ignore audio error */ }
  }

  get isPlaying() { return this._playing; }
}
