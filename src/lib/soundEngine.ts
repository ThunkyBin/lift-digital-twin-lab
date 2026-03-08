// Web Audio API-based industrial sound effects for elevator simulator
// All sounds are synthesized procedurally — no external files needed

let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let motorOsc: OscillatorNode | null = null;
let motorGain: GainNode | null = null;
let enabled = true;

const getCtx = () => {
  if (!audioCtx) {
    audioCtx = new AudioContext();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.35;
    masterGain.connect(audioCtx.destination);
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return { ctx: audioCtx, master: masterGain! };
};

export const soundEngine = {
  get isEnabled() { return enabled; },
  setEnabled(v: boolean) {
    enabled = v;
    if (!v) this.stopMotor();
  },

  /** Kontaktör çekme sesi — metalik "clack" */
  contactorPull() {
    if (!enabled) return;
    const { ctx, master } = getCtx();
    const t = ctx.currentTime;

    // Impact noise burst
    const bufferLen = ctx.sampleRate * 0.08;
    const buffer = ctx.createBuffer(1, bufferLen, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferLen; i++) {
      const env = Math.exp(-i / (ctx.sampleRate * 0.012));
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;

    // Bandpass for metallic tone
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 2800;
    bp.Q.value = 8;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.6, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);

    src.connect(bp).connect(g).connect(master);
    src.start(t);
    src.stop(t + 0.1);

    // Low thud
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(180, t);
    osc.frequency.exponentialRampToValueAtTime(60, t + 0.05);
    const og = ctx.createGain();
    og.gain.setValueAtTime(0.4, t);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
    osc.connect(og).connect(master);
    osc.start(t);
    osc.stop(t + 0.08);
  },

  /** Kontaktör bırakma sesi — daha yumuşak "click" */
  contactorRelease() {
    if (!enabled) return;
    const { ctx, master } = getCtx();
    const t = ctx.currentTime;

    const bufferLen = ctx.sampleRate * 0.05;
    const buffer = ctx.createBuffer(1, bufferLen, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.008));
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 3500;
    bp.Q.value = 5;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.3, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    src.connect(bp).connect(g).connect(master);
    src.start(t);
    src.stop(t + 0.06);
  },

  /** Kapı açılma sesi — sürtünme + motor */
  doorOpen() {
    if (!enabled) return;
    const { ctx, master } = getCtx();
    const t = ctx.currentTime;
    const duration = 1.8;

    // Door motor hum
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(120, t);
    osc.frequency.linearRampToValueAtTime(90, t + duration);
    const og = ctx.createGain();
    og.gain.setValueAtTime(0, t);
    og.gain.linearRampToValueAtTime(0.08, t + 0.1);
    og.gain.setValueAtTime(0.08, t + duration - 0.3);
    og.gain.linearRampToValueAtTime(0, t + duration);
    osc.connect(og).connect(master);
    osc.start(t);
    osc.stop(t + duration);

    // Sliding noise
    const bufferLen = ctx.sampleRate * duration;
    const buffer = ctx.createBuffer(1, bufferLen, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferLen; i++) {
      const pos = i / bufferLen;
      const env = Math.sin(pos * Math.PI) * 0.12;
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1200;
    src.connect(lp).connect(master);
    src.start(t);

    // End bump
    setTimeout(() => {
      if (!enabled) return;
      const t2 = ctx.currentTime;
      const osc2 = ctx.createOscillator();
      osc2.frequency.setValueAtTime(100, t2);
      osc2.frequency.exponentialRampToValueAtTime(40, t2 + 0.06);
      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.15, t2);
      g2.gain.exponentialRampToValueAtTime(0.001, t2 + 0.08);
      osc2.connect(g2).connect(master);
      osc2.start(t2);
      osc2.stop(t2 + 0.1);
    }, (duration - 0.05) * 1000);
  },

  /** Kapı kapanma sesi */
  doorClose() {
    if (!enabled) return;
    const { ctx, master } = getCtx();
    const t = ctx.currentTime;
    const duration = 1.5;

    // Motor
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(90, t);
    osc.frequency.linearRampToValueAtTime(130, t + duration);
    const og = ctx.createGain();
    og.gain.setValueAtTime(0, t);
    og.gain.linearRampToValueAtTime(0.07, t + 0.1);
    og.gain.setValueAtTime(0.07, t + duration - 0.2);
    og.gain.linearRampToValueAtTime(0, t + duration);
    osc.connect(og).connect(master);
    osc.start(t);
    osc.stop(t + duration);

    // Latch click at end
    setTimeout(() => {
      if (!enabled) return;
      const t2 = ctx.currentTime;
      const bufLen = ctx.sampleRate * 0.04;
      const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < bufLen; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.006));
      }
      const s = ctx.createBufferSource();
      s.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 4000;
      bp.Q.value = 6;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.5, t2);
      g.gain.exponentialRampToValueAtTime(0.001, t2 + 0.05);
      s.connect(bp).connect(g).connect(master);
      s.start(t2);
      s.stop(t2 + 0.06);
    }, (duration - 0.02) * 1000);
  },

  /** Motor çalışma sesi — sürekli loop */
  startMotor() {
    if (!enabled) return;
    if (motorOsc) return; // already running
    const { ctx, master } = getCtx();
    const t = ctx.currentTime;

    motorOsc = ctx.createOscillator();
    motorOsc.type = 'sawtooth';
    motorOsc.frequency.value = 55;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 400;

    motorGain = ctx.createGain();
    motorGain.gain.setValueAtTime(0, t);
    motorGain.gain.linearRampToValueAtTime(0.06, t + 0.5);

    // Add subtle vibration
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 7;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 3;
    lfo.connect(lfoGain).connect(motorOsc.frequency);
    lfo.start(t);

    motorOsc.connect(lp).connect(motorGain).connect(master);
    motorOsc.start(t);

    // Store lfo ref for cleanup
    (motorOsc as any)._lfo = lfo;
  },

  /** Motor durdurma */
  stopMotor() {
    if (!motorOsc || !motorGain || !audioCtx) return;
    const t = audioCtx.currentTime;
    motorGain.gain.linearRampToValueAtTime(0, t + 0.4);
    const osc = motorOsc;
    const lfo = (osc as any)._lfo as OscillatorNode;
    setTimeout(() => {
      try { osc.stop(); } catch {}
      try { lfo?.stop(); } catch {}
    }, 500);
    motorOsc = null;
    motorGain = null;
  },

  /** Fren açma sesi */
  brakeRelease() {
    if (!enabled) return;
    const { ctx, master } = getCtx();
    const t = ctx.currentTime;

    // Spring release + pneumatic hiss
    const osc = ctx.createOscillator();
    osc.frequency.setValueAtTime(300, t);
    osc.frequency.exponentialRampToValueAtTime(80, t + 0.12);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.25, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    osc.connect(g).connect(master);
    osc.start(t);
    osc.stop(t + 0.2);

    // Hiss
    const bufLen = ctx.sampleRate * 0.15;
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.04)) * 0.15;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 3000;
    src.connect(hp).connect(master);
    src.start(t + 0.02);
  },

  /** Fren kapama sesi */
  brakeEngage() {
    if (!enabled) return;
    const { ctx, master } = getCtx();
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.frequency.setValueAtTime(60, t);
    osc.frequency.exponentialRampToValueAtTime(200, t + 0.06);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.3, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    osc.connect(g).connect(master);
    osc.start(t);
    osc.stop(t + 0.12);
  },

  /** Alarm / arıza buzzeri */
  alarm(durationMs = 2000) {
    if (!enabled) return;
    const { ctx, master } = getCtx();
    const t = ctx.currentTime;
    const dur = durationMs / 1000;

    const osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.value = 880;

    // Pulsing
    const g = ctx.createGain();
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 4; // 4 Hz pulse
    const lfoG = ctx.createGain();
    lfoG.gain.value = 0.12;
    lfo.connect(lfoG).connect(g.gain);
    g.gain.setValueAtTime(0.12, t);
    g.gain.setValueAtTime(0.12, t + dur - 0.1);
    g.gain.linearRampToValueAtTime(0, t + dur);

    osc.connect(g).connect(master);
    osc.start(t);
    lfo.start(t);
    osc.stop(t + dur);
    lfo.stop(t + dur);
  },

  /** Kat varış gongu */
  floorArrival() {
    if (!enabled) return;
    const { ctx, master } = getCtx();
    const t = ctx.currentTime;

    // Two-tone chime
    [880, 660].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const g = ctx.createGain();
      const start = t + i * 0.15;
      g.gain.setValueAtTime(0.2, start);
      g.gain.exponentialRampToValueAtTime(0.001, start + 0.4);
      osc.connect(g).connect(master);
      osc.start(start);
      osc.stop(start + 0.45);
    });
  },

  setVolume(v: number) {
    if (masterGain) masterGain.gain.value = Math.max(0, Math.min(1, v));
  },
};
