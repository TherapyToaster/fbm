// Mr. Toasty's Beats — Synchronized 16-Step Web Audio API Engine (25 Loops, 3 Vibes, Lossless WAV Export)

const BASE_NOTE_FREQ = {
  F1: 43.65, G1: 49.00, Ab1: 51.91, Bb1: 58.27,
  C2: 65.41, D2: 73.42, Eb2: 77.78, F2: 87.31, G2: 98.00, Ab2: 103.83, Bb2: 116.54,
  C3: 130.81, D3: 146.83, Eb3: 155.56, F3: 174.61, G3: 196.00, Ab3: 207.65, Bb3: 233.08,
  C4: 261.63, D4: 293.66, Eb4: 311.13, F4: 349.23, G4: 392.00, Ab4: 415.30, Bb4: 466.16,
  C5: 523.25, D5: 587.33, Eb5: 622.25, F5: 698.46, G5: 783.99, Ab5: 830.61, Bb5: 932.33,
};

// 3 Musical Scale / Vibe Modes that transpose & re-voice every melodic loop live
export const VIBES = {
  "dark-arcade": {
    id: "dark-arcade",
    label: "Dark Arcade (C Min)",
    short: "C MIN",
    transposeSemitones: 0,
    degreeAdjust: {},
  },
  "diner-funk": {
    id: "diner-funk",
    label: "Diner Funk (F Dor)",
    short: "F DOR",
    transposeSemitones: 5, // C -> F
    degreeAdjust: { Ab: 1 }, // raise b6 to natural 6 for bright Dorian funk
  },
  hyperglitch: {
    id: "hyperglitch",
    label: "404 Hyperglitch (D Phr)",
    short: "D PHR",
    transposeSemitones: 2, // C -> D
    degreeAdjust: { D: -1 }, // flatten 2nd to b2 for dark cyberpunk Phrygian
  },
};

// Vowel formant frequency pairs (F1, F2) for robotic/talkbox/vocoder synthesis
const VOWELS = {
  ah: [730, 1090],
  oh: [570, 840],
  ee: [270, 2290],
  oo: [300, 870],
  eh: [530, 1840],
};

function encodeWavFromAudioBuffer(buffer) {
  const numChannels = Math.min(2, buffer.numberOfChannels);
  const sampleRate = buffer.sampleRate;
  const length = buffer.length;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = length * blockAlign;
  const arrayBuf = new ArrayBuffer(44 + dataSize);
  const view = new DataView(arrayBuf);

  function writeStr(offset, str) {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  }

  writeStr(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true); // 16-bit
  writeStr(36, "data");
  view.setUint32(40, dataSize, true);

  const channels = [];
  for (let c = 0; c < numChannels; c++) {
    channels.push(buffer.getChannelData(c));
  }

  let offset = 44;
  for (let i = 0; i < length; i++) {
    for (let c = 0; c < numChannels; c++) {
      let s = channels[c][i];
      if (s > 1) s = 1;
      else if (s < -1) s = -1;
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      offset += 2;
    }
  }
  return new Blob([arrayBuf], { type: "audio/wav" });
}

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

    // Active render target pointers (live AudioContext normally, OfflineAudioContext during WAV export)
    this._actx = null;
    this._noiseBuf = null;
    this._distCurve = null;
    this._delaySend = null;

    this.slotGains = [];
    this.slotAnalysers = [];
    this.slotFreqBuffers = [];
    this.slotPulse = [0, 0, 0, 0, 0];

    this.slots = [null, null, null, null, null];
    this.muted = [false, false, false, false, false];
    this.soloed = [false, false, false, false, false];

    this.bpm = 118;
    this.vibe = "dark-arcade";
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

  _createNoiseBuffer(audioCtx) {
    const len = Math.floor(audioCtx.sampleRate * 1.5);
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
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

  _noteHz(noteName) {
    const base = BASE_NOTE_FREQ[noteName];
    if (!base) return 261.63;
    const v = VIBES[this.vibe] || VIBES["dark-arcade"];
    const pitchClass = noteName.replace(/[0-9]/g, "");
    const extra = v.degreeAdjust[pitchClass] || 0;
    const semis = v.transposeSemitones + extra;
    if (semis === 0) return base;
    return base * Math.pow(2, semis / 12);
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

      this.noiseBuffer = this._createNoiseBuffer(this.ctx);
      this.distortionCurve = this._makeDistortionCurve(32);

      this._actx = this.ctx;
      this._noiseBuf = this.noiseBuffer;
      this._distCurve = this.distortionCurve;
      this._delaySend = this.delayNode;
    }

    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setBpm(bpm) {
    this.bpm = Math.max(95, Math.min(140, Math.round(bpm)));
    if (this.delayNode && this.ctx) {
      this.delayNode.delayTime.setTargetAtTime((60 / this.bpm) * 0.75, this.ctx.currentTime, 0.05);
    }
  }

  setVibe(vibeId) {
    if (VIBES[vibeId]) {
      this.vibe = vibeId;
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
    this._actx = this.ctx;
    this._noiseBuf = this.noiseBuffer;
    this._distCurve = this.distortionCurve;
    this._delaySend = this.delayNode;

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

  // =========================================================================
  // INSTANT LOSSLESS 2-BAR WAV EXPORT VIA OfflineAudioContext (<300ms)
  // =========================================================================
  async exportLoopWav(bars = 2) {
    const activeSlots = [];
    for (let i = 0; i < 5; i++) {
      if (this._isSlotAudible(i)) activeSlots.push(this.slots[i]);
    }
    if (!activeSlots.length) {
      throw new Error("Add at least one active bot before exporting WAV.");
    }

    const sampleRate = 44100;
    const stepDur = 60.0 / this.bpm / 4.0;
    const totalSteps = bars * 16;
    const totalDur = totalSteps * stepDur;
    const totalSamples = Math.ceil(totalDur * sampleRate);

    const OfflineCtx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const offCtx = new OfflineCtx(2, totalSamples, sampleRate);

    const comp = offCtx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 18;
    comp.ratio.value = 4.5;
    comp.attack.value = 0.004;
    comp.release.value = 0.16;

    const master = offCtx.createGain();
    master.gain.value = 0.9;

    const delay = offCtx.createDelay(1.0);
    delay.delayTime.value = (60 / this.bpm) * 0.75;
    const fb = offCtx.createGain();
    fb.gain.value = 0.32;
    const dFlt = offCtx.createBiquadFilter();
    dFlt.type = "lowpass";
    dFlt.frequency.value = 2800;
    const wet = offCtx.createGain();
    wet.gain.value = 0.24;

    delay.connect(dFlt);
    dFlt.connect(fb);
    fb.connect(delay);
    dFlt.connect(wet);
    wet.connect(comp);

    comp.connect(master);
    master.connect(offCtx.destination);

    const offBus = offCtx.createGain();
    offBus.gain.value = 1.0;
    offBus.connect(comp);

    const prevCtx = this._actx;
    const prevNoise = this._noiseBuf;
    const prevDist = this._distCurve;
    const prevDelay = this._delaySend;

    try {
      this._actx = offCtx;
      this._noiseBuf = this._createNoiseBuffer(offCtx);
      this._distCurve = this._makeDistortionCurve(32);
      this._delaySend = delay;

      for (let s = 0; s < totalSteps; s++) {
        const step = s % 16;
        const bar = Math.floor(s / 16);
        const t = s * stepDur + 0.005;
        for (const traitId of activeSlots) {
          this._triggerTrait(traitId, step, bar, t, stepDur, offBus);
        }
      }
    } finally {
      this._actx = prevCtx;
      this._noiseBuf = prevNoise;
      this._distCurve = prevDist;
      this._delaySend = prevDelay;
    }

    const rendered = await offCtx.startRendering();
    return {
      blob: encodeWavFromAudioBuffer(rendered),
      durationSec: Math.round(totalDur * 10) / 10,
      sampleRate,
      bars,
    };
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
      vibe: this.vibe,
      currentStep: this.currentStep,
      stepCount: this.stepCount,
      slots: [...this.slots],
    };
  }

  // =========================================================================
  // 25 MUSICAL SYNTHESIZER PATTERNS (All scale-locked to active Vibe)
  // =========================================================================
  _triggerTrait(traitId, step, bar, t, dur, dest) {
    switch (traitId) {
      // --- DRUMS (5) ---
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

      case "drums-diner": {
        // Snappy house/funk four-on-the-floor with crisp claps & open offbeat hi-hats
        let e = 0;
        if (step % 4 === 0) {
          this._kick(t, dest, 165, 50, 0.21, 0.86);
          e = 1.0;
        }
        if (step === 4 || step === 12) {
          this._clap(t, dest, 0.68);
          this._snare(t, dest, 0.11, 0.3);
          e = Math.max(e, 0.9);
        }
        if (step % 4 === 2) {
          // Open groovy hi-hat
          this._hat(t, dest, 0.14, 0.24);
          e = Math.max(e, 0.45);
        } else if (step % 2 === 1) {
          // Ghost shaker tick
          this._hat(t, dest, 0.024, 0.09);
          e = Math.max(e, 0.18);
        }
        return e;
      }

      case "drums-crypt": {
        // Heavy dungeon taiko/tom march with metallic rimshots
        let e = 0;
        const tomHits = {
          0: { start: 135, end: 52, gain: 0.9 },
          3: { start: 112, end: 64, gain: 0.68 },
          6: { start: 150, end: 76, gain: 0.72 },
          8: { start: 130, end: 48, gain: 0.92 },
          11: { start: 105, end: 58, gain: 0.66 },
          14: { start: 165, end: 82, gain: 0.74 },
        };
        if (tomHits[step]) {
          const h = tomHits[step];
          this._taikoTom(t, dest, h.start, h.end, 0.28, h.gain);
          e = Math.max(e, h.gain);
        }
        if (step === 4 || step === 12 || (bar % 2 === 1 && step === 15)) {
          this._metalRim(t, dest, step === 15 ? 0.42 : 0.62);
          e = Math.max(e, 0.85);
        }
        return e;
      }

      // --- BASS (5) ---
      case "bass-sub": {
        const pat = [
          "C2", null, "C2", null, "Eb2", null, "F2", null,
          "G1", null, "G1", null, "Bb1", null, "G1", "Bb1"
        ];
        const note = pat[step];
        if (!note) return 0;
        this._subBass(t, dest, this._noteHz(note), dur * 1.6, 0.62);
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
        this._acidBass(t, dest, this._noteHz(note), dur * 1.15, accent ? 0.64 : 0.48, accent);
        return accent ? 0.95 : 0.6;
      }

      case "bass-cyber": {
        const pat = [
          "C2", null, null, null, "C2", null, "Eb2", null,
          "G1", null, null, "Bb1", null, null, "F1", null
        ];
        const note = pat[step];
        if (!note) return 0;
        this._cyberGrowl(t, dest, this._noteHz(note), dur * 2.4, 0.55);
        return 0.9;
      }

      case "bass-8bit": {
        // World 1-1 bouncy retro NES triangle/square bassline
        const pat = [
          "C2", null, "C3", null, "G2", null, "Eb2", "F2",
          "G2", null, "Bb2", null, "F2", null, "G2", "Bb1"
        ];
        const note = pat[step];
        if (!note) return 0;
        this._nesBass(t, dest, this._noteHz(note), dur * 0.92, 0.58);
        return step % 4 === 0 ? 0.85 : 0.55;
      }

      case "bass-reese": {
        // Deep detuned dark-arcade Pyrite Reese sub glide
        const events = {
          0: { n1: "C2", n2: "C2", len: 3.8 },
          4: { n1: "Eb2", n2: "F2", len: 3.8 },
          8: { n1: "G1", n2: "Ab1", len: 3.8 },
          12: { n1: "Bb1", n2: "G1", len: 3.8 },
        };
        const ev = events[step];
        if (!ev) return 0;
        this._reeseBass(t, dest, this._noteHz(ev.n1), this._noteHz(ev.n2), dur * ev.len, 0.56);
        return 0.92;
      }

      // --- SYNTH (5) ---
      case "synth-arp": {
        const pat = [
          "C4", "Eb4", "G4", "Bb4", "C5", "Bb4", "G4", "Eb4",
          "F4", "Ab4", "C5", "Eb5", "D5", "C5", "Bb4", "G4"
        ];
        const note = pat[step];
        this._pluckSynth(t, dest, this._noteHz(note), dur * 0.9, 0.28);
        return step % 4 === 0 ? 0.65 : 0.35;
      }

      case "synth-diner": {
        const chords = {
          0: ["C4", "Eb4", "G4", "Bb4"],
          6: ["Ab3", "C4", "Eb4", "G4"],
          10: ["F3", "Ab3", "C4", "Eb4"],
          14: ["G3", "C4", "D4", "F4"],
        };
        const ch = chords[step];
        if (!ch) return 0;
        this._chordStab(t, dest, ch.map((n) => this._noteHz(n)), dur * 2.6, 0.24);
        return 0.85;
      }

      case "synth-pyrite": {
        const pat = [
          "G4", null, "Bb4", null, "C5", null, "Eb5", "D5",
          null, "C5", null, "G4", "F4", null, "Eb4", null
        ];
        const note = pat[step];
        if (!note) return 0;
        this._fmBell(t, dest, this._noteHz(note), dur * 2.1, 0.25);
        return 0.72;
      }

      case "synth-organ": {
        // Crypt Gothic Organ — haunting dark pipe-organ / chiptune arpeggio
        const pat = [
          "C4", "G4", "Eb4", "C5", "Ab4", "Eb4", "C4", "G4",
          "F4", "C5", "Ab4", "F4", "G4", "D4", "Bb4", "G4"
        ];
        const note = pat[step];
        this._gothicOrgan(t, dest, this._noteHz(note), dur * 1.15, 0.23);
        return step % 4 === 0 ? 0.78 : 0.45;
      }

      case "synth-chiptune": {
        // Toasty Bros Chiptune — upbeat 8-bit square-wave arcade melody
        const pat = [
          "C5", null, "Eb5", "G5", null, "F5", "Eb5", null,
          "D5", "Eb5", "C5", null, "Bb4", null, "G4", "Bb4"
        ];
        const note = pat[step];
        if (!note) return 0;
        this._chiptuneLead(t, dest, this._noteHz(note), dur * 0.85, 0.22);
        return 0.72;
      }

      // --- GLITCH (5) ---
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
        this._bitcrushBleep(t, dest, this._noteHz(note), dur * 0.65, 0.22);
        return 0.62;
      }

      case "glitch-pop": {
        if (step === 2 || step === 6 || step === 9 || step === 14) {
          this._toastPop(t, dest, step === 14);
          return step === 14 ? 0.95 : 0.58;
        }
        return 0;
      }

      case "glitch-laser": {
        // No Signal Laser Zap — retro sci-fi synth zaps & frequency sweeps
        const zaps = {
          1: { start: 2200, end: 260, len: 0.14 },
          5: { start: 1600, end: 320, len: 0.12 },
          9: { start: 2800, end: 180, len: 0.18 },
          13: { start: 3200, end: 220, len: 0.15 },
          15: { start: 950, end: 2600, len: 0.14 },
        };
        const z = zaps[step];
        if (!z) return 0;
        this._laserZap(t, dest, z.start, z.end, z.len, 0.26);
        return step === 9 || step === 15 ? 0.9 : 0.65;
      }

      case "glitch-cowbell": {
        // Chrome Cowbell Glitch — syncopated metallic phonk cowbell + tape-stop stutters
        const pat = [
          "G4", null, "G4", "Bb4", null, "G4", "F4", null,
          "G4", null, "C5", null, "Bb4", "G4", null, "F4"
        ];
        const note = pat[step];
        if (!note) return 0;
        const tapeStop = step === 13 || step === 15;
        this._phonkCowbell(t, dest, this._noteHz(note), dur * (tapeStop ? 1.1 : 0.72), 0.25, tapeStop);
        return tapeStop ? 0.9 : 0.62;
      }

      // --- VOCAL / HOOK (5) ---
      case "vocal-robot": {
        const pat = [
          { n: "C3", v: "oh", d: 1.8 }, null, null, { n: "Eb3", v: "ah", d: 1.2 },
          null, null, { n: "G3", v: "ee", d: 1.5 }, null,
          { n: "F3", v: "oo", d: 1.6 }, null, { n: "Eb3", v: "eh", d: 1.2 }, null,
          { n: "C3", v: "ah", d: 2.2 }, null, null, null
        ];
        const ev = pat[step];
        if (!ev) return 0;
        this._formantVox(t, dest, this._noteHz(ev.n), VOWELS[ev.v], dur * ev.d, 0.42);
        return 0.85;
      }

      case "vocal-choir": {
        if (step === 0 || step === 8) {
          const notes = step === 0
            ? [this._noteHz("C3"), this._noteHz("Eb3"), this._noteHz("G3")]
            : [this._noteHz("F3"), this._noteHz("Ab3"), this._noteHz("C4")];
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
        this._talkboxRiff(t, dest, this._noteHz(ev.n), VOWELS[ev.v1], VOWELS[ev.v2], dur * 1.45, 0.36);
        return 0.78;
      }

      case "vocal-vocoder": {
        // Vocoder Toast Chant — rhythmic chorded robotic vocoder stabs
        const hits = {
          0: { ch: ["C3", "Eb3", "G3"], v: "oh", len: 1.4 },
          3: { ch: ["C3", "Eb3", "G3"], v: "ah", len: 1.1 },
          6: { ch: ["F3", "Ab3", "C4"], v: "eh", len: 1.5 },
          10: { ch: ["G3", "Bb3", "D4"], v: "ee", len: 1.4 },
          12: { ch: ["C3", "G3", "C4"], v: "ah", len: 2.0 },
        };
        const ev = hits[step];
        if (!ev) return 0;
        this._vocoderChant(t, dest, ev.ch.map((n) => this._noteHz(n)), VOWELS[ev.v], dur * ev.len, 0.32);
        return 0.88;
      }

      case "vocal-radio": {
        // Midnight Radio Sample — lo-fi filtered broadcast chord-vox chop with vinyl crackle
        const chops = {
          0: { ch: ["C4", "Eb4", "G4"], v: "oh", len: 2.4 },
          4: { ch: ["Bb3", "D4", "F4"], v: "ah", len: 1.6 },
          8: { ch: ["Ab3", "C4", "Eb4"], v: "oo", len: 2.5 },
          12: { ch: ["G3", "Bb3", "D4"], v: "eh", len: 2.0 },
        };
        if (step % 2 === 0) {
          this._vinylCrackle(t, dest, 0.045);
        }
        const ev = chops[step];
        if (!ev) return 0;
        this._radioChop(t, dest, ev.ch.map((n) => this._noteHz(n)), VOWELS[ev.v], dur * ev.len, 0.28);
        return 0.76;
      }
    }
    return 0;
  }

  // =========================================================================
  // SYNTHESIS PRIMITIVES (use this._actx so live + OfflineAudioContext share code)
  // =========================================================================
  _kick(t, dest, startHz, endHz, decay, gainVal) {
    const ctx = this._actx;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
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
    const ctx = this._actx;
    const noise = ctx.createBufferSource();
    noise.buffer = this._noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1850;
    bp.Q.value = 0.85;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(gainVal, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + decay);
    noise.connect(bp);
    bp.connect(ng);
    ng.connect(dest);
    noise.start(t);
    noise.stop(t + decay + 0.02);

    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(215, t);
    osc.frequency.exponentialRampToValueAtTime(110, t + 0.07);
    const og = ctx.createGain();
    og.gain.setValueAtTime(gainVal * 0.55, t);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    osc.connect(og);
    og.connect(dest);
    osc.start(t);
    osc.stop(t + 0.1);
  }

  _clap(t, dest, gainVal) {
    const ctx = this._actx;
    [0, 0.011, 0.022].forEach((offset, idx) => {
      const noise = ctx.createBufferSource();
      noise.buffer = this._noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 1450;
      bp.Q.value = 1.1;
      const g = ctx.createGain();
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
    const ctx = this._actx;
    const noise = ctx.createBufferSource();
    noise.buffer = this._noiseBuf;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 7200;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gainVal, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + decay);
    noise.connect(hp);
    hp.connect(g);
    g.connect(dest);
    noise.start(t);
    noise.stop(t + decay + 0.015);
  }

  _taikoTom(t, dest, startHz, endHz, decay, gainVal) {
    const ctx = this._actx;
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(startHz, t);
    osc.frequency.exponentialRampToValueAtTime(endHz, t + 0.08);
    osc.frequency.exponentialRampToValueAtTime(endHz * 0.85, t + decay);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(gainVal, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.001, t + decay);

    osc.connect(g);
    g.connect(dest);
    osc.start(t);
    osc.stop(t + decay + 0.02);

    // Subtle skin slap transient
    const noise = ctx.createBufferSource();
    noise.buffer = this._noiseBuf;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 950;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(gainVal * 0.35, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
    noise.connect(lp);
    lp.connect(ng);
    ng.connect(dest);
    noise.start(t);
    noise.stop(t + 0.05);
  }

  _metalRim(t, dest, gainVal) {
    const ctx = this._actx;
    [480, 745, 1180].forEach((hz, i) => {
      const osc = ctx.createOscillator();
      osc.type = i === 0 ? "triangle" : "square";
      osc.frequency.setValueAtTime(hz, t);
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 1400;
      bp.Q.value = 2.8;
      const g = ctx.createGain();
      g.gain.setValueAtTime(gainVal * (i === 0 ? 0.45 : 0.22), t);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.09);
      osc.connect(bp);
      bp.connect(g);
      g.connect(dest);
      osc.start(t);
      osc.stop(t + 0.1);
    });
  }

  _subBass(t, dest, freq, dur, gainVal) {
    const ctx = this._actx;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = "sawtooth";
    osc2.type = "sine";
    osc1.frequency.setValueAtTime(freq, t);
    osc2.frequency.setValueAtTime(freq, t);

    const flt = ctx.createBiquadFilter();
    flt.type = "lowpass";
    flt.frequency.setValueAtTime(520, t);
    flt.frequency.exponentialRampToValueAtTime(160, t + dur);
    flt.Q.value = 2.5;

    const g = ctx.createGain();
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
    const ctx = this._actx;
    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(freq, t);

    const flt = ctx.createBiquadFilter();
    flt.type = "lowpass";
    flt.Q.value = accent ? 9.5 : 5.5;
    flt.frequency.setValueAtTime(accent ? 2200 : 1200, t);
    flt.frequency.exponentialRampToValueAtTime(190, t + dur);

    const g = ctx.createGain();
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
    const ctx = this._actx;
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    o1.type = "sawtooth";
    o2.type = "sawtooth";
    o1.frequency.setValueAtTime(freq, t);
    o2.frequency.setValueAtTime(freq * 1.008, t);

    const shaper = ctx.createWaveShaper();
    shaper.curve = this._distCurve;

    const flt = ctx.createBiquadFilter();
    flt.type = "lowpass";
    flt.Q.value = 3.5;
    flt.frequency.setValueAtTime(180, t);
    flt.frequency.exponentialRampToValueAtTime(1150, t + dur * 0.35);
    flt.frequency.exponentialRampToValueAtTime(200, t + dur);

    const g = ctx.createGain();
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

  _nesBass(t, dest, freq, dur, gainVal) {
    const ctx = this._actx;
    const tri = ctx.createOscillator();
    const sq = ctx.createOscillator();
    tri.type = "triangle";
    sq.type = "square";
    tri.frequency.setValueAtTime(freq, t);
    sq.frequency.setValueAtTime(freq, t);

    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 1100;

    const sqGain = ctx.createGain();
    sqGain.gain.value = 0.22;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(gainVal, t + 0.006);
    g.gain.setValueAtTime(gainVal * 0.85, t + dur * 0.72);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);

    tri.connect(lp);
    sq.connect(sqGain);
    sqGain.connect(lp);
    lp.connect(g);
    g.connect(dest);

    tri.start(t);
    sq.start(t);
    tri.stop(t + dur + 0.02);
    sq.stop(t + dur + 0.02);
  }

  _reeseBass(t, dest, freq1, freq2, dur, gainVal) {
    const ctx = this._actx;
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    o1.type = "sawtooth";
    o2.type = "sawtooth";
    o1.frequency.setValueAtTime(freq1, t);
    o2.frequency.setValueAtTime(freq1 * 1.012, t);
    o1.frequency.exponentialRampToValueAtTime(freq2, t + dur * 0.85);
    o2.frequency.exponentialRampToValueAtTime(freq2 * 0.988, t + dur * 0.85);

    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.Q.value = 2.8;
    lp.frequency.setValueAtTime(340, t);
    lp.frequency.exponentialRampToValueAtTime(680, t + dur * 0.45);
    lp.frequency.exponentialRampToValueAtTime(220, t + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(gainVal, t + 0.03);
    g.gain.setValueAtTime(gainVal * 0.88, t + dur * 0.8);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);

    o1.connect(lp);
    o2.connect(lp);
    lp.connect(g);
    g.connect(dest);
    o1.start(t);
    o2.start(t);
    o1.stop(t + dur + 0.04);
    o2.stop(t + dur + 0.04);
  }

  _pluckSynth(t, dest, freq, dur, gainVal) {
    const ctx = this._actx;
    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(freq, t);

    const flt = ctx.createBiquadFilter();
    flt.type = "lowpass";
    flt.frequency.setValueAtTime(3600, t);
    flt.frequency.exponentialRampToValueAtTime(420, t + dur);
    flt.Q.value = 2.0;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(gainVal, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);

    osc.connect(flt);
    flt.connect(g);
    g.connect(dest);
    g.connect(this._delaySend);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  _chordStab(t, dest, freqs, dur, gainVal) {
    const ctx = this._actx;
    const flt = ctx.createBiquadFilter();
    flt.type = "lowpass";
    flt.frequency.setValueAtTime(2600, t);
    flt.frequency.exponentialRampToValueAtTime(650, t + dur);
    flt.Q.value = 1.4;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(gainVal, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);

    flt.connect(g);
    g.connect(dest);
    g.connect(this._delaySend);

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? "sawtooth" : "triangle";
      osc.frequency.setValueAtTime(f, t);
      osc.detune.setValueAtTime(idx % 2 === 0 ? -6 : 6, t);
      osc.connect(flt);
      osc.start(t);
      osc.stop(t + dur + 0.03);
    });
  }

  _fmBell(t, dest, freq, dur, gainVal) {
    const ctx = this._actx;
    const carrier = ctx.createOscillator();
    const mod = ctx.createOscillator();
    const modGain = ctx.createGain();
    const g = ctx.createGain();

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
    g.connect(this._delaySend);

    carrier.start(t);
    mod.start(t);
    carrier.stop(t + dur + 0.02);
    mod.stop(t + dur + 0.02);
  }

  _gothicOrgan(t, dest, freq, dur, gainVal) {
    const ctx = this._actx;
    const flt = ctx.createBiquadFilter();
    flt.type = "lowpass";
    flt.frequency.setValueAtTime(2400, t);
    flt.Q.value = 1.2;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(gainVal, t + 0.014);
    g.gain.setValueAtTime(gainVal * 0.85, t + dur * 0.72);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);

    flt.connect(g);
    g.connect(dest);
    g.connect(this._delaySend);

    // Classic pipe organ drawbar harmonics (1x, 2x, 3x)
    [
      { mul: 1, type: "sawtooth", amp: 0.55 },
      { mul: 2, type: "triangle", amp: 0.32 },
      { mul: 3, type: "sine", amp: 0.18 },
    ].forEach((h) => {
      const osc = ctx.createOscillator();
      const hg = ctx.createGain();
      osc.type = h.type;
      osc.frequency.setValueAtTime(freq * h.mul, t);
      hg.gain.value = h.amp;
      osc.connect(hg);
      hg.connect(flt);
      osc.start(t);
      osc.stop(t + dur + 0.03);
    });
  }

  _chiptuneLead(t, dest, freq, dur, gainVal) {
    const ctx = this._actx;
    const osc = ctx.createOscillator();
    osc.type = "square";
    osc.frequency.setValueAtTime(freq, t);

    const bp = ctx.createBiquadFilter();
    bp.type = "lowpass";
    bp.frequency.setValueAtTime(3400, t);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(gainVal, t + 0.004);
    g.gain.setValueAtTime(gainVal * 0.72, t + dur * 0.55);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);

    osc.connect(bp);
    bp.connect(g);
    g.connect(dest);
    g.connect(this._delaySend);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  _glitchStutter(t, dest, step, dur) {
    const ctx = this._actx;
    const bursts = step >= 13 ? 3 : 2;
    for (let b = 0; b < bursts; b++) {
      const bt = t + (b * dur) / bursts;
      const osc = ctx.createOscillator();
      osc.type = "square";
      const hz = [660, 1320, 880, 1760, 523.25][(step + b) % 5];
      osc.frequency.setValueAtTime(hz, bt);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.16, bt);
      g.gain.exponentialRampToValueAtTime(0.001, bt + (dur / bursts) * 0.75);
      osc.connect(g);
      g.connect(dest);
      osc.start(bt);
      osc.stop(bt + dur / bursts);
    }
  }

  _bitcrushBleep(t, dest, freq, dur, gainVal) {
    const ctx = this._actx;
    const osc = ctx.createOscillator();
    osc.type = "square";
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.setValueAtTime(freq * 1.5, t + dur * 0.45);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = freq * 1.5;
    bp.Q.value = 2.4;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gainVal, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(bp);
    bp.connect(g);
    g.connect(dest);
    g.connect(this._delaySend);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  _toastPop(t, dest, bigDing) {
    const ctx = this._actx;
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    const base = bigDing ? 1567.98 : 1046.5;
    osc.frequency.setValueAtTime(base * 0.72, t);
    osc.frequency.exponentialRampToValueAtTime(base, t + 0.025);
    const g = ctx.createGain();
    const d = bigDing ? 0.34 : 0.14;
    g.gain.setValueAtTime(bigDing ? 0.34 : 0.24, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + d);
    osc.connect(g);
    g.connect(dest);
    g.connect(this._delaySend);
    osc.start(t);
    osc.stop(t + d + 0.02);
  }

  _laserZap(t, dest, startHz, endHz, dur, gainVal) {
    const ctx = this._actx;
    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(startHz, t);
    osc.frequency.exponentialRampToValueAtTime(endHz, t + dur);

    const flt = ctx.createBiquadFilter();
    flt.type = "bandpass";
    flt.Q.value = 4.5;
    flt.frequency.setValueAtTime(startHz, t);
    flt.frequency.exponentialRampToValueAtTime(Math.max(200, endHz * 1.2), t + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(gainVal, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);

    osc.connect(flt);
    flt.connect(g);
    g.connect(dest);
    g.connect(this._delaySend);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  _phonkCowbell(t, dest, freq, dur, gainVal, tapeStop) {
    const ctx = this._actx;
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    o1.type = "square";
    o2.type = "square";
    o1.frequency.setValueAtTime(freq, t);
    o2.frequency.setValueAtTime(freq * 1.498, t);
    if (tapeStop) {
      o1.frequency.exponentialRampToValueAtTime(freq * 0.52, t + dur);
      o2.frequency.exponentialRampToValueAtTime(freq * 0.78, t + dur);
    }

    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = freq * 1.4;
    bp.Q.value = 2.6;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(gainVal, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);

    o1.connect(bp);
    o2.connect(bp);
    bp.connect(g);
    g.connect(dest);
    g.connect(this._delaySend);
    o1.start(t);
    o2.start(t);
    o1.stop(t + dur + 0.02);
    o2.stop(t + dur + 0.02);
  }

  _formantVox(t, dest, freq, [f1, f2], dur, gainVal) {
    const ctx = this._actx;
    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(freq, t);

    const flt1 = ctx.createBiquadFilter();
    flt1.type = "bandpass";
    flt1.frequency.setValueAtTime(f1, t);
    flt1.Q.value = 6.5;

    const flt2 = ctx.createBiquadFilter();
    flt2.type = "bandpass";
    flt2.frequency.setValueAtTime(f2, t);
    flt2.Q.value = 8.0;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(gainVal, t + 0.02);
    g.gain.setValueAtTime(gainVal * 0.85, t + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);

    osc.connect(flt1);
    osc.connect(flt2);
    flt1.connect(g);
    flt2.connect(g);
    g.connect(dest);
    g.connect(this._delaySend);

    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  _choirPad(t, dest, freqs, [f1, f2], dur, gainVal) {
    const ctx = this._actx;
    const flt1 = ctx.createBiquadFilter();
    flt1.type = "bandpass";
    flt1.frequency.setValueAtTime(f1, t);
    flt1.Q.value = 4.5;

    const flt2 = ctx.createBiquadFilter();
    flt2.type = "bandpass";
    flt2.frequency.setValueAtTime(f2, t);
    flt2.Q.value = 5.5;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(gainVal, t + dur * 0.25);
    g.gain.linearRampToValueAtTime(gainVal * 0.8, t + dur * 0.78);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);

    flt1.connect(g);
    flt2.connect(g);
    g.connect(dest);

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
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
    const ctx = this._actx;
    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(freq * 0.96, t);
    osc.frequency.exponentialRampToValueAtTime(freq, t + 0.04);

    const flt1 = ctx.createBiquadFilter();
    flt1.type = "bandpass";
    flt1.frequency.setValueAtTime(f1a, t);
    flt1.frequency.exponentialRampToValueAtTime(f1b, t + dur * 0.75);
    flt1.Q.value = 6.0;

    const flt2 = ctx.createBiquadFilter();
    flt2.type = "bandpass";
    flt2.frequency.setValueAtTime(f2a, t);
    flt2.frequency.exponentialRampToValueAtTime(f2b, t + dur * 0.75);
    flt2.Q.value = 7.0;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(gainVal, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);

    osc.connect(flt1);
    osc.connect(flt2);
    flt1.connect(g);
    flt2.connect(g);
    g.connect(dest);
    g.connect(this._delaySend);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  _vocoderChant(t, dest, freqs, [f1, f2], dur, gainVal) {
    const ctx = this._actx;
    const flt1 = ctx.createBiquadFilter();
    flt1.type = "bandpass";
    flt1.frequency.setValueAtTime(f1, t);
    flt1.Q.value = 7.0;

    const flt2 = ctx.createBiquadFilter();
    flt2.type = "bandpass";
    flt2.frequency.setValueAtTime(f2, t);
    flt2.Q.value = 8.5;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(gainVal, t + 0.01);
    g.gain.setValueAtTime(gainVal * 0.85, t + dur * 0.65);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);

    flt1.connect(g);
    flt2.connect(g);
    g.connect(dest);
    g.connect(this._delaySend);

    freqs.forEach((f) => {
      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(f, t);
      osc.connect(flt1);
      osc.connect(flt2);
      osc.start(t);
      osc.stop(t + dur + 0.03);
    });
  }

  _radioChop(t, dest, freqs, [f1, f2], dur, gainVal) {
    const ctx = this._actx;
    const radioBp = ctx.createBiquadFilter();
    radioBp.type = "bandpass";
    radioBp.frequency.value = (f1 + f2) * 0.55;
    radioBp.Q.value = 2.2;

    const shaper = ctx.createWaveShaper();
    shaper.curve = this._distCurve;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(gainVal, t + 0.015);
    g.gain.setValueAtTime(gainVal * 0.72, t + dur * 0.68);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);

    radioBp.connect(shaper);
    shaper.connect(g);
    g.connect(dest);
    g.connect(this._delaySend);

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? "triangle" : "sawtooth";
      osc.frequency.setValueAtTime(f, t);
      osc.detune.setValueAtTime((idx - 1) * 11, t);
      osc.connect(radioBp);
      osc.start(t);
      osc.stop(t + dur + 0.03);
    });
  }

  _vinylCrackle(t, dest, gainVal) {
    const ctx = this._actx;
    const noise = ctx.createBufferSource();
    noise.buffer = this._noiseBuf;
    const hp = ctx.createBiquadFilter();
    hp.type = "bandpass";
    hp.frequency.value = 4200;
    hp.Q.value = 1.8;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gainVal, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.018);
    noise.connect(hp);
    hp.connect(g);
    g.connect(dest);
    noise.start(t, Math.random() * 0.9, 0.025);
  }
}
