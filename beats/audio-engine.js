// FBM Toaster Beats — Synchronized 16-Step Web Audio API Engine
// Key: C Minor / Dorian (C, D, Eb, F, G, Bb) so every trait harmonizes seamlessly.

const NOTE_FREQ = {
  F1: 43.65, G1: 49.00, Ab1: 51.91, Bb1: 58.27,
  C2: 65.41, D2: 73.42, Eb2: 77.78, F2: 87.31, G2: 98.00, Ab2: 103.83, Bb2: 116.54,
  C3: 130.81, D3: 146.83, Eb3: 155.56, F3: 174.61, G3: 196.00, Ab3: 207.65, Bb3: 233.08,
  C4: 261.63, D4: 293.66, Eb4: 311.13, F4: 349.23, G4: 392.00, Ab4: 415.30, Bb4: 466.16,
  C5: 523.25, D5: 587.33, Eb5: 622.25, F5: 698.46, G5: 783.99, Bb5: 932.33,
};

// Vowel formant frequency pairs (F1, F2) for realistic robotic/talkbox vocal synthesis
const VOWELS = {
  ah: [730, 1090],
  oh: [570, 840],
  ee: [270, 2290],
  oo: [300, 870],
  eh: [530, 1840],
};

export class ToasterAudioEngine {
  constructor({ onStep } = {}) {
    this.ctx = null;
    this.masterGain = null;
    this.compressor = null;
    this.masterAnalyser = null;
    this.delayNode = null;
    this.delayFeedback = null;
    this.delayWet = null;
    this.noiseBuffer = null;
    this.distortionCurve = null;

    this.slotGains = [];
    this.slotAnalysers = [];
    this.slotFreqBuffers = [];
    this.slotPulse = [0, 0, 0, 0, 0];

    this.slots = [null, null, null, null, null];
    this.muted = [false, false, false, false, false];
    this.soloed = [false, false, false, false, false];

    this.bpm = 118;
    this.isPlaying = false;
    this.currentStep = 0;
    this.stepCount = 0;
    this.barCount = 0;
    this.nextNoteTime = 0;
    this._wallStart = 0;
    this._ctxStart = 0;
    this.timerId = null;
    this.onStep = onStep || null;

    this.lookaheadMs = 25;
    this.scheduleAheadSec = 0.11;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();

      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -14;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 4.5;
      this.compressor.attack.value = 0.004;
      this.compressor.release.value = 0.16;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.88;

      this.masterAnalyser = this.ctx.createAnalyser();
      this.masterAnalyser.fftSize = 256;
      this.masterAnalyser.smoothingTimeConstant = 0.78;

      // Dotted-8th stereo-ish echo send for synth/vocal/glitch polish
      this.delayNode = this.ctx.createDelay(1.0);
      this.delayNode.delayTime.value = (60 / this.bpm) * 0.75;
      this.delayFeedback = this.ctx.createGain();
      this.delayFeedback.gain.value = 0.32;
      const delayFilter = this.ctx.createBiquadFilter();
      delayFilter.type = "lowpass";
      delayFilter.frequency.value = 2800;
      this.delayWet = this.ctx.createGain();
      this.delayWet.gain.value = 0.24;

      this.delayNode.connect(delayFilter);
      delayFilter.connect(this.delayFeedback);
      this.delayFeedback.connect(this.delayNode);
      delayFilter.connect(this.delayWet);
      this.delayWet.connect(this.compressor);

      this.compressor.connect(this.masterGain);
      this.masterGain.connect(this.masterAnalyser);
      this.masterAnalyser.connect(this.ctx.destination);

      // 5 per-slot buses with individual Analysers
      for (let i = 0; i < 5; i++) {
        const g = this.ctx.createGain();
        g.gain.value = 1.0;
        const an = this.ctx.createAnalyser();
        an.fftSize = 128;
        an.smoothingTimeConstant = 0.74;
        g.connect(an);
        an.connect(this.compressor);
        this.slotGains.push(g);
        this.slotAnalysers.push(an);
        this.slotFreqBuffers.push(new Uint8Array(an.frequencyBinCount));
      }

      // Pre-generate white noise buffer (1.5s)
      const len = Math.floor(this.ctx.sampleRate * 1.5);
      this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

      // Pre-generate warm saturation curve
      this.distortionCurve = this._makeDistortionCurve(32);
    }

    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _makeDistortionCurve(amount) {
    const n = 256;
    const curve = new Float32Array(n);
    const deg = Math.PI / 180;
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / n - 1;
      curve[i] = ((3 + amount) * x * 20 * deg) / (Math.PI + amount * Math.abs(x));
    }
    return curve;
  }

  setBpm(bpm) {
    this.bpm = Math.max(95, Math.min(140, Math.round(bpm)));
    if (this.delayNode && this.ctx) {
      this.delayNode.delayTime.setTargetAtTime((60 / this.bpm) * 0.75, this.ctx.currentTime, 0.05);
    }
  }

  setSlot(index, traitId) {
    if (index < 0 || index >= 5) return;
    this.slots[index] = traitId || null;
    if (!traitId) {
      this.muted[index] = false;
      this.soloed[index] = false;
    }
    this._syncSlotGains();
  }

  setMuted(index, val) {
    this.muted[index] = !!val;
    this._syncSlotGains();
  }

  setSoloed(index, val) {
    this.soloed[index] = !!val;
    this._syncSlotGains();
  }

  _isSlotAudible(index) {
    if (!this.slots[index]) return false;
    const anySolo = this.soloed.some((s, i) => s && this.slots[i]);
    if (anySolo) return this.soloed[index] && !this.muted[index];
    return !this.muted[index];
  }

  _syncSlotGains() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < 5; i++) {
      const target = this._isSlotAudible(i) ? 1.0 : 0.0;
      this.slotGains[i].gain.setTargetAtTime(target, now, 0.02);
    }
  }

  start() {
    this.ensureContext();
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.currentStep = 0;
    this._ctxStart = this.ctx.currentTime;
    this._wallStart = performance.now() / 1000;
    this.nextNoteTime = this._nowSec() + 0.04;
    this._syncSlotGains();
    this.timerId = window.setInterval(() => this._scheduler(), this.lookaheadMs);
  }

  stop() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  toggle() {
    if (this.isPlaying) this.stop();
    else this.start();
    return this.isPlaying;
  }

  _nowSec() {
    if (!this.ctx) return 0;
    const ctxElapsed = this.ctx.currentTime - this._ctxStart;
    const wallElapsed = performance.now() / 1000 - this._wallStart;
    // Use sample-accurate AudioContext time whenever hardware audio clock is advancing
    return ctxElapsed > 0.01 ? this.ctx.currentTime : this._ctxStart + wallElapsed;
  }

  _scheduler() {
    if (!this.ctx || !this.isPlaying) return;
    const stepDur = 60.0 / this.bpm / 4.0;
    const nowSec = this._nowSec();
    while (this.nextNoteTime < nowSec + this.scheduleAheadSec) {
      const step = this.currentStep;
      const bar = this.barCount;
      const t = this.nextNoteTime;

      this._scheduleStep(step, bar, t, stepDur);

      // Schedule UI callback tightly near visual playback time
      const delayMs = Math.max(0, (t - nowSec) * 1000);
      if (this.onStep) {
        const stepCopy = step;
        window.setTimeout(() => {
          if (this.isPlaying) this.onStep(stepCopy);
        }, delayMs);
      }

      this.nextNoteTime += stepDur;
      this.currentStep = (this.currentStep + 1) % 16;
      if (this.currentStep === 0) this.barCount = (this.barCount + 1) % 4;
      this.stepCount++;
    }
  }

  _scheduleStep(step, bar, t, dur) {
    for (let i = 0; i < 5; i++) {
      const traitId = this.slots[i];
      if (!traitId || !this._isSlotAudible(i)) continue;
      const dest = this.slotGains[i];
      const hitEnergy = this._triggerTrait(traitId, step, bar, t, dur, dest);
      if (hitEnergy > 0) {
        const delayMs = Math.max(0, (t - this._nowSec()) * 1000);
        const slotIdx = i;
        window.setTimeout(() => {
          this.slotPulse[slotIdx] = Math.max(this.slotPulse[slotIdx], hitEnergy);
        }, delayMs);
      }
    }
  }

  getSlotSpectrum(index) {
    if (!this.slotAnalysers[index]) return null;
    const buf = this.slotFreqBuffers[index];
    this.slotAnalysers[index].getByteFrequencyData(buf);
    return buf;
  }

  decayPulses(dt) {
    const rate = Math.exp(-dt * 9.5);
    for (let i = 0; i < 5; i++) {
      this.slotPulse[i] *= rate;
      if (this.slotPulse[i] < 0.005) this.slotPulse[i] = 0;
    }
  }

  getState() {
    return {
      initialized: !!this.ctx,
      contextState: this.ctx ? this.ctx.state : "uninitialized",
      isPlaying: this.isPlaying,
      bpm: this.bpm,
      currentStep: this.currentStep,
      stepCount: this.stepCount,
      slots: [...this.slots],
    };
  }

  // =========================================================================
  // 15 MUSICAL SYNTHESIZER PATTERNS (All locked to C minor / Dorian)
  // =========================================================================
  _triggerTrait(traitId, step, bar, t, dur, dest) {
    switch (traitId) {
      // --- DRUMS ---
      case "drums-crispy": {
        let e = 0;
        if (step === 0 || step === 6 || step === 8 || step === 10) {
          this._kick(t, dest, 150, 46, 0.24, 0.85);
          e = 1.0;
        }
        if (step === 4 || step === 12) {
          this._snare(t, dest, 0.16, 0.65);
          e = Math.max(e, 0.85);
        }
        if (step % 2 === 0 || step === 15) {
          this._hat(t, dest, step % 4 === 2 ? 0.055 : 0.032, step % 4 === 2 ? 0.22 : 0.13);
          e = Math.max(e, 0.25);
        }
        return e;
      }

      case "drums-arcade": {
        let e = 0;
        if (step === 0 || step === 3 || step === 10) {
          this._kick(t, dest, 185, 52, 0.19, 0.82);
          e = 1.0;
        }
        if (step === 4 || step === 12 || step === 15) {
          this._snare(t, dest, step === 15 ? 0.09 : 0.15, step === 15 ? 0.35 : 0.68);
          e = Math.max(e, 0.85);
        }
        if (step === 14) {
          this._hat(t, dest, 0.16, 0.25);
          e = Math.max(e, 0.45);
        } else if (step % 2 === 0) {
          this._hat(t, dest, 0.03, 0.15);
          e = Math.max(e, 0.22);
        }
        return e;
      }

      case "drums-808": {
        let e = 0;
        if (step === 0 || step === 7 || step === 10) {
          this._kick(t, dest, 120, 38, 0.42, 0.92);
          e = 1.0;
        }
        if (step === 4 || step === 12) {
          this._clap(t, dest, 0.62);
          e = Math.max(e, 0.85);
        }
        // Trap hat rolls on 11, 14, 15
        if (step === 11 || step === 14 || step === 15) {
          this._hat(t, dest, 0.025, 0.18);
          this._hat(t + dur * 0.5, dest, 0.025, 0.14);
          e = Math.max(e, 0.4);
        } else if (step % 2 === 0) {
          this._hat(t, dest, 0.03, 0.14);
          e = Math.max(e, 0.2);
        }
        return e;
      }

      // --- BASS ---
      case "bass-sub": {
        const pat = [
          "C2", null, "C2", null, "Eb2", null, "F2", null,
          "G1", null, "G1", null, "Bb1", null, "G1", "Bb1"
        ];
        const note = pat[step];
        if (!note) return 0;
        this._subBass(t, dest, NOTE_FREQ[note], dur * 1.6, 0.62);
        return step % 4 === 0 ? 0.9 : 0.55;
      }

      case "bass-acid": {
        const pat = [
          "C2", null, "C3", "Bb1", null, "C2", "Eb2", null,
          "F2", null, "G2", null, "Bb1", "C2", null, "G1"
        ];
        const note = pat[step];
        if (!note) return 0;
        const accent = step === 0 || step === 2 || step === 10;
        this._acidBass(t, dest, NOTE_FREQ[note], dur * 1.15, accent ? 0.64 : 0.48, accent);
        return accent ? 0.95 : 0.6;
      }

      case "bass-cyber": {
        const pat = [
          "C2", null, null, null, "C2", null, "Eb2", null,
          "G1", null, null, "Bb1", null, null, "F1", null
        ];
        const note = pat[step];
        if (!note) return 0;
        this._cyberGrowl(t, dest, NOTE_FREQ[note], dur * 2.4, 0.55);
        return 0.9;
      }

      // --- SYNTH ---
      case "synth-arp": {
        const pat = [
          "C4", "Eb4", "G4", "Bb4", "C5", "Bb4", "G4", "Eb4",
          "F4", "Ab4", "C5", "Eb5", "D5", "C5", "Bb4", "G4"
        ];
        const note = pat[step];
        this._pluckSynth(t, dest, NOTE_FREQ[note], dur * 0.9, 0.28);
        return step % 4 === 0 ? 0.65 : 0.35;
      }

      case "synth-diner": {
        // Lush Cm9 -> Abmaj7 -> Fm9 -> G7sus4 stabs
        const chords = {
          0: ["C4", "Eb4", "G4", "Bb4"],
          6: ["Ab3", "C4", "Eb4", "G4"],
          10: ["F3", "Ab3", "C4", "Eb4"],
          14: ["G3", "C4", "D4", "F4"],
        };
        const ch = chords[step];
        if (!ch) return 0;
        this._chordStab(t, dest, ch.map((n) => NOTE_FREQ[n]), dur * 2.6, 0.24);
        return 0.85;
      }

      case "synth-pyrite": {
        const pat = [
          "G4", null, "Bb4", null, "C5", null, "Eb5", "D5",
          null, "C5", null, "G4", "F4", null, "Eb4", null
        ];
        const note = pat[step];
        if (!note) return 0;
        this._fmBell(t, dest, NOTE_FREQ[note], dur * 2.1, 0.25);
        return 0.72;
      }

      // --- GLITCH ---
      case "glitch-404": {
        if (step === 3 || step === 7 || step === 11 || step === 13 || step === 14 || step === 15) {
          this._glitchStutter(t, dest, step, dur);
          return step >= 13 ? 0.9 : 0.65;
        }
        return 0;
      }

      case "glitch-bitcrush": {
        const pat = [
          null, "C5", null, null, null, "G5", "Eb5", null,
          null, null, "Bb5", null, "F5", null, "C5", "G4"
        ];
        const note = pat[step];
        if (!note) return 0;
        this._bitcrushBleep(t, dest, NOTE_FREQ[note], dur * 0.65, 0.22);
        return 0.62;
      }

      case "glitch-pop": {
        if (step === 2 || step === 6 || step === 9 || step === 14) {
          this._toastPop(t, dest, step === 14);
          return step === 14 ? 0.95 : 0.58;
        }
        return 0;
      }

      // --- VOCAL / HOOK ---
      case "vocal-robot": {
        const pat = [
          { n: "C3", v: "oh", d: 1.8 }, null, null, { n: "Eb3", v: "ah", d: 1.2 },
          null, null, { n: "G3", v: "ee", d: 1.5 }, null,
          { n: "F3", v: "oo", d: 1.6 }, null, { n: "Eb3", v: "eh", d: 1.2 }, null,
          { n: "C3", v: "ah", d: 2.2 }, null, null, null
        ];
        const ev = pat[step];
        if (!ev) return 0;
        this._formantVox(t, dest, NOTE_FREQ[ev.n], VOWELS[ev.v], dur * ev.d, 0.42);
        return 0.85;
      }

      case "vocal-choir": {
        if (step === 0 || step === 8) {
          const notes = step === 0
            ? [NOTE_FREQ.C3, NOTE_FREQ.Eb3, NOTE_FREQ.G3]
            : [NOTE_FREQ.F3, NOTE_FREQ.Ab3, NOTE_FREQ.C4];
          const vowel = step === 0 ? VOWELS.oo : VOWELS.ah;
          this._choirPad(t, dest, notes, vowel, dur * 7.6, 0.26);
          return 0.72;
        }
        return 0;
      }

      case "vocal-talkbox": {
        const pat = [
          null, null, { n: "G3", v1: "oo", v2: "ah" }, null,
          { n: "Bb3", v1: "oh", v2: "ee" }, null, { n: "C4", v1: "ah", v2: "eh" }, null,
          null, { n: "Bb3", v1: "eh", v2: "oo" }, { n: "G3", v1: "oo", v2: "ah" }, null,
          { n: "F3", v1: "oh", v2: "ah" }, null, { n: "Eb3", v1: "ah", v2: "oo" }, null
        ];
        const ev = pat[step];
        if (!ev) return 0;
        this._talkboxRiff(t, dest, NOTE_FREQ[ev.n], VOWELS[ev.v1], VOWELS[ev.v2], dur * 1.45, 0.36);
        return 0.78;
      }
    }
    return 0;
  }

  // =========================================================================
  // SYNTHESIS PRIMITIVES
  // =========================================================================
  _kick(t, dest, startHz, endHz, decay, gainVal) {
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(startHz, t);
    osc.frequency.exponentialRampToValueAtTime(endHz, t + 0.055);
    osc.frequency.exponentialRampToValueAtTime(endHz * 0.78, t + decay);

    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gainVal, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0008, t + decay);

    osc.connect(g);
    g.connect(dest);
    osc.start(t);
    osc.stop(t + decay + 0.02);
  }

  _snare(t, dest, decay, gainVal) {
    // Noise snap
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1850;
    bp.Q.value = 0.85;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(gainVal, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + decay);
    noise.connect(bp);
    bp.connect(ng);
    ng.connect(dest);
    noise.start(t);
    noise.stop(t + decay + 0.02);

    // Body tone
    const osc = this.ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(215, t);
    osc.frequency.exponentialRampToValueAtTime(110, t + 0.07);
    const og = this.ctx.createGain();
    og.gain.setValueAtTime(gainVal * 0.55, t);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    osc.connect(og);
    og.connect(dest);
    osc.start(t);
    osc.stop(t + 0.1);
  }

  _clap(t, dest, gainVal) {
    [0, 0.011, 0.022].forEach((offset, idx) => {
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 1450;
      bp.Q.value = 1.1;
      const g = this.ctx.createGain();
      const d = idx === 2 ? 0.14 : 0.03;
      g.gain.setValueAtTime(gainVal * (idx === 2 ? 0.9 : 0.55), t + offset);
      g.gain.exponentialRampToValueAtTime(0.001, t + offset + d);
      noise.connect(bp);
      bp.connect(g);
      g.connect(dest);
      noise.start(t + offset);
      noise.stop(t + offset + d + 0.02);
    });
  }

  _hat(t, dest, decay, gainVal) {
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const hp = this.ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 7200;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gainVal, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + decay);
    noise.connect(hp);
    hp.connect(g);
    g.connect(dest);
    noise.start(t);
    noise.stop(t + decay + 0.015);
  }

  _subBass(t, dest, freq, dur, gainVal) {
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    osc1.type = "sawtooth";
    osc2.type = "sine";
    osc1.frequency.setValueAtTime(freq, t);
    osc2.frequency.setValueAtTime(freq, t);

    const flt = this.ctx.createBiquadFilter();
    flt.type = "lowpass";
    flt.frequency.setValueAtTime(520, t);
    flt.frequency.exponentialRampToValueAtTime(160, t + dur);
    flt.Q.value = 2.5;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(gainVal, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);

    osc1.connect(flt);
    osc2.connect(flt);
    flt.connect(g);
    g.connect(dest);

    osc1.start(t);
    osc2.start(t);
    osc1.stop(t + dur + 0.02);
    osc2.stop(t + dur + 0.02);
  }

  _acidBass(t, dest, freq, dur, gainVal, accent) {
    const osc = this.ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(freq, t);

    const flt = this.ctx.createBiquadFilter();
    flt.type = "lowpass";
    flt.Q.value = accent ? 9.5 : 5.5;
    flt.frequency.setValueAtTime(accent ? 2200 : 1200, t);
    flt.frequency.exponentialRampToValueAtTime(190, t + dur);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(gainVal, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);

    osc.connect(flt);
    flt.connect(g);
    g.connect(dest);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  _cyberGrowl(t, dest, freq, dur, gainVal) {
    const o1 = this.ctx.createOscillator();
    const o2 = this.ctx.createOscillator();
    o1.type = "sawtooth";
    o2.type = "sawtooth";
    o1.frequency.setValueAtTime(freq, t);
    o2.frequency.setValueAtTime(freq * 1.008, t);

    const shaper = this.ctx.createWaveShaper();
    shaper.curve = this.distortionCurve;

    const flt = this.ctx.createBiquadFilter();
    flt.type = "lowpass";
    flt.Q.value = 3.5;
    flt.frequency.setValueAtTime(180, t);
    flt.frequency.exponentialRampToValueAtTime(1150, t + dur * 0.35);
    flt.frequency.exponentialRampToValueAtTime(200, t + dur);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(gainVal, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);

    o1.connect(shaper);
    o2.connect(shaper);
    shaper.connect(flt);
    flt.connect(g);
    g.connect(dest);
    o1.start(t);
    o2.start(t);
    o1.stop(t + dur + 0.03);
    o2.stop(t + dur + 0.03);
  }

  _pluckSynth(t, dest, freq, dur, gainVal) {
    const osc = this.ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(freq, t);

    const flt = this.ctx.createBiquadFilter();
    flt.type = "lowpass";
    flt.frequency.setValueAtTime(3600, t);
    flt.frequency.exponentialRampToValueAtTime(420, t + dur);
    flt.Q.value = 2.0;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(gainVal, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);

    osc.connect(flt);
    flt.connect(g);
    g.connect(dest);
    g.connect(this.delayNode);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  _chordStab(t, dest, freqs, dur, gainVal) {
    const flt = this.ctx.createBiquadFilter();
    flt.type = "lowpass";
    flt.frequency.setValueAtTime(2600, t);
    flt.frequency.exponentialRampToValueAtTime(650, t + dur);
    flt.Q.value = 1.4;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(gainVal, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);

    flt.connect(g);
    g.connect(dest);
    g.connect(this.delayNode);

    freqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      osc.type = idx % 2 === 0 ? "sawtooth" : "triangle";
      osc.frequency.setValueAtTime(f, t);
      osc.detune.setValueAtTime(idx % 2 === 0 ? -6 : 6, t);
      osc.connect(flt);
      osc.start(t);
      osc.stop(t + dur + 0.03);
    });
  }

  _fmBell(t, dest, freq, dur, gainVal) {
    const carrier = this.ctx.createOscillator();
    const mod = this.ctx.createOscillator();
    const modGain = this.ctx.createGain();
    const g = this.ctx.createGain();

    carrier.type = "sine";
    mod.type = "sine";
    carrier.frequency.setValueAtTime(freq, t);
    mod.frequency.setValueAtTime(freq * 3.5, t);

    modGain.gain.setValueAtTime(freq * 1.8, t);
    modGain.gain.exponentialRampToValueAtTime(1, t + dur * 0.7);

    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(gainVal, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);

    mod.connect(modGain);
    modGain.connect(carrier.frequency);
    carrier.connect(g);
    g.connect(dest);
    g.connect(this.delayNode);

    carrier.start(t);
    mod.start(t);
    carrier.stop(t + dur + 0.02);
    mod.stop(t + dur + 0.02);
  }

  _glitchStutter(t, dest, step, dur) {
    const bursts = step >= 13 ? 3 : 2;
    for (let b = 0; b < bursts; b++) {
      const bt = t + (b * dur) / bursts;
      const osc = this.ctx.createOscillator();
      osc.type = "square";
      const hz = [660, 1320, 880, 1760, 523.25][(step + b) % 5];
      osc.frequency.setValueAtTime(hz, bt);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.16, bt);
      g.gain.exponentialRampToValueAtTime(0.001, bt + dur / bursts * 0.75);
      osc.connect(g);
      g.connect(dest);
      osc.start(bt);
      osc.stop(bt + dur / bursts);
    }
  }

  _bitcrushBleep(t, dest, freq, dur, gainVal) {
    const osc = this.ctx.createOscillator();
    osc.type = "square";
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.setValueAtTime(freq * 1.5, t + dur * 0.45);
    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = freq * 1.5;
    bp.Q.value = 2.4;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gainVal, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(bp);
    bp.connect(g);
    g.connect(dest);
    g.connect(this.delayNode);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  _toastPop(t, dest, bigDing) {
    // Metallic spring ping + toaster click
    const osc = this.ctx.createOscillator();
    osc.type = "triangle";
    const base = bigDing ? 1567.98 : 1046.5;
    osc.frequency.setValueAtTime(base * 0.72, t);
    osc.frequency.exponentialRampToValueAtTime(base, t + 0.025);
    const g = this.ctx.createGain();
    const d = bigDing ? 0.34 : 0.14;
    g.gain.setValueAtTime(bigDing ? 0.34 : 0.24, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + d);
    osc.connect(g);
    g.connect(dest);
    g.connect(this.delayNode);
    osc.start(t);
    osc.stop(t + d + 0.02);
  }

  _formantVox(t, dest, freq, [f1, f2], dur, gainVal) {
    const osc = this.ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(freq, t);

    const flt1 = this.ctx.createBiquadFilter();
    flt1.type = "bandpass";
    flt1.frequency.setValueAtTime(f1, t);
    flt1.Q.value = 6.5;

    const flt2 = this.ctx.createBiquadFilter();
    flt2.type = "bandpass";
    flt2.frequency.setValueAtTime(f2, t);
    flt2.Q.value = 8.0;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(gainVal, t + 0.02);
    g.gain.setValueAtTime(gainVal * 0.85, t + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);

    osc.connect(flt1);
    osc.connect(flt2);
    flt1.connect(g);
    flt2.connect(g);
    g.connect(dest);
    g.connect(this.delayNode);

    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  _choirPad(t, dest, freqs, [f1, f2], dur, gainVal) {
    const flt1 = this.ctx.createBiquadFilter();
    flt1.type = "bandpass";
    flt1.frequency.setValueAtTime(f1, t);
    flt1.Q.value = 4.5;

    const flt2 = this.ctx.createBiquadFilter();
    flt2.type = "bandpass";
    flt2.frequency.setValueAtTime(f2, t);
    flt2.Q.value = 5.5;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(gainVal, t + dur * 0.25);
    g.gain.linearRampToValueAtTime(gainVal * 0.8, t + dur * 0.78);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);

    flt1.connect(g);
    flt2.connect(g);
    g.connect(dest);

    freqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(f, t);
      osc.detune.setValueAtTime((idx - 1) * 9, t);
      osc.connect(flt1);
      osc.connect(flt2);
      osc.start(t);
      osc.stop(t + dur + 0.04);
    });
  }

  _talkboxRiff(t, dest, freq, [f1a, f2a], [f1b, f2b], dur, gainVal) {
    const osc = this.ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(freq * 0.96, t);
    osc.frequency.exponentialRampToValueAtTime(freq, t + 0.04);

    const flt1 = this.ctx.createBiquadFilter();
    flt1.type = "bandpass";
    flt1.frequency.setValueAtTime(f1a, t);
    flt1.frequency.exponentialRampToValueAtTime(f1b, t + dur * 0.75);
    flt1.Q.value = 6.0;

    const flt2 = this.ctx.createBiquadFilter();
    flt2.type = "bandpass";
    flt2.frequency.setValueAtTime(f2a, t);
    flt2.frequency.exponentialRampToValueAtTime(f2b, t + dur * 0.75);
    flt2.Q.value = 7.0;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(gainVal, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);

    osc.connect(flt1);
    osc.connect(flt2);
    flt1.connect(g);
    flt2.connect(g);
    g.connect(dest);
    g.connect(this.delayNode);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }
}
