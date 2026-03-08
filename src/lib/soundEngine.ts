// Web Audio API-based industrial sound effects for elevator simulator
// All sounds are synthesized procedurally — no external files needed

let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let motorOsc: OscillatorNode | null = null;
let motorGain: GainNode | null = null;
let ambientNode: { stop: () => void } | null = null;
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

// Helper: create noise buffer
const createNoiseBuffer = (ctx: AudioContext, duration: number, envelope?: (pos: number) => number) => {
  const len = ctx.sampleRate * duration;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    const pos = i / len;
    const env = envelope ? envelope(pos) : 1;
    data[i] = (Math.random() * 2 - 1) * env;
  }
  return buf;
};

export const soundEngine = {
  get isEnabled() { return enabled; },
  setEnabled(v: boolean) {
    enabled = v;
    if (!v) {
      this.stopMotor();
      this.stopAmbient();
    }
  },

  /** Kontaktör çekme sesi — metalik "clack" */
  contactorPull() {
    if (!enabled) return;
    const { ctx, master } = getCtx();
    const t = ctx.currentTime;

    // Impact noise burst
    const buf = createNoiseBuffer(ctx, 0.08, (p) => Math.exp(-p * 8));
    const src = ctx.createBufferSource();
    src.buffer = buf;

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

    // Secondary resonance (metallic ring)
    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.value = 4200;
    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.08, t);
    g2.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    osc2.connect(g2).connect(master);
    osc2.start(t);
    osc2.stop(t + 0.15);
  },

  /** Kontaktör bırakma sesi — daha yumuşak "click" + yay geri dönüşü */
  contactorRelease() {
    if (!enabled) return;
    const { ctx, master } = getCtx();
    const t = ctx.currentTime;

    const buf = createNoiseBuffer(ctx, 0.05, (p) => Math.exp(-p * 12));
    const src = ctx.createBufferSource();
    src.buffer = buf;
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

    // Spring return ping
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1200, t + 0.03);
    osc.frequency.exponentialRampToValueAtTime(600, t + 0.1);
    const sg = ctx.createGain();
    sg.gain.setValueAtTime(0.06, t + 0.03);
    sg.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    osc.connect(sg).connect(master);
    osc.start(t + 0.03);
    osc.stop(t + 0.15);
  },

  /** Kapı açılma sesi — motor + sürtünme + mekanik */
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
    const lp1 = ctx.createBiquadFilter();
    lp1.type = 'lowpass';
    lp1.frequency.value = 350;
    osc.connect(lp1).connect(og).connect(master);
    osc.start(t);
    osc.stop(t + duration);

    // Sliding noise (rail friction)
    const buf = createNoiseBuffer(ctx, duration, (p) => Math.sin(p * Math.PI) * 0.12);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1200;
    src.connect(lp).connect(master);
    src.start(t);

    // Belt/chain rattle
    const rattleOsc = ctx.createOscillator();
    rattleOsc.type = 'triangle';
    rattleOsc.frequency.value = 45;
    const rattleLfo = ctx.createOscillator();
    rattleLfo.frequency.value = 12;
    const rattleLfoG = ctx.createGain();
    rattleLfoG.gain.value = 15;
    rattleLfo.connect(rattleLfoG).connect(rattleOsc.frequency);
    const rg = ctx.createGain();
    rg.gain.setValueAtTime(0, t);
    rg.gain.linearRampToValueAtTime(0.03, t + 0.2);
    rg.gain.setValueAtTime(0.03, t + duration - 0.3);
    rg.gain.linearRampToValueAtTime(0, t + duration);
    rattleOsc.connect(rg).connect(master);
    rattleOsc.start(t);
    rattleLfo.start(t);
    rattleOsc.stop(t + duration);
    rattleLfo.stop(t + duration);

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

  /** Kapı kapanma sesi + kilit kavrama */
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
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 350;
    osc.connect(lp).connect(og).connect(master);
    osc.start(t);
    osc.stop(t + duration);

    // Latch click at end (door lock engaging)
    setTimeout(() => {
      if (!enabled) return;
      const t2 = ctx.currentTime;
      // Metal clank
      const buf = createNoiseBuffer(ctx, 0.04, (p) => Math.exp(-p * 15));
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

      // Lock bolt thunk
      const lockOsc = ctx.createOscillator();
      lockOsc.frequency.setValueAtTime(220, t2);
      lockOsc.frequency.exponentialRampToValueAtTime(80, t2 + 0.04);
      const lg = ctx.createGain();
      lg.gain.setValueAtTime(0.2, t2);
      lg.gain.exponentialRampToValueAtTime(0.001, t2 + 0.06);
      lockOsc.connect(lg).connect(master);
      lockOsc.start(t2);
      lockOsc.stop(t2 + 0.08);
    }, (duration - 0.02) * 1000);
  },

  /** Motor çalışma sesi — VVVF frekans rampalı sürekli loop */
  startMotor(targetFreq = 55) {
    if (!enabled) return;
    if (motorOsc) return;
    const { ctx, master } = getCtx();
    const t = ctx.currentTime;

    // Main motor tone
    motorOsc = ctx.createOscillator();
    motorOsc.type = 'sawtooth';
    motorOsc.frequency.setValueAtTime(20, t);
    motorOsc.frequency.linearRampToValueAtTime(targetFreq, t + 1.5); // VVVF ramp up

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(200, t);
    lp.frequency.linearRampToValueAtTime(400, t + 1.5);

    motorGain = ctx.createGain();
    motorGain.gain.setValueAtTime(0, t);
    motorGain.gain.linearRampToValueAtTime(0.06, t + 0.5);

    // Vibration LFO
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 7;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 3;
    lfo.connect(lfoGain).connect(motorOsc.frequency);
    lfo.start(t);

    // Higher harmonic (motor whine)
    const whine = ctx.createOscillator();
    whine.type = 'sine';
    whine.frequency.setValueAtTime(40, t);
    whine.frequency.linearRampToValueAtTime(targetFreq * 2, t + 1.5);
    const whineGain = ctx.createGain();
    whineGain.gain.setValueAtTime(0, t);
    whineGain.gain.linearRampToValueAtTime(0.015, t + 1);
    const whineFilter = ctx.createBiquadFilter();
    whineFilter.type = 'bandpass';
    whineFilter.frequency.value = 200;
    whineFilter.Q.value = 3;
    whine.connect(whineFilter).connect(whineGain).connect(master);
    whine.start(t);

    // Mechanical vibration (rumble)
    const rumble = ctx.createOscillator();
    rumble.type = 'triangle';
    rumble.frequency.value = 25;
    const rumbleGain = ctx.createGain();
    rumbleGain.gain.setValueAtTime(0, t);
    rumbleGain.gain.linearRampToValueAtTime(0.02, t + 0.8);
    const rumbleLfo = ctx.createOscillator();
    rumbleLfo.frequency.value = 3;
    const rumbleLfoG = ctx.createGain();
    rumbleLfoG.gain.value = 5;
    rumbleLfo.connect(rumbleLfoG).connect(rumble.frequency);
    rumble.connect(rumbleGain).connect(master);
    rumble.start(t);
    rumbleLfo.start(t);

    motorOsc.connect(lp).connect(motorGain).connect(master);
    motorOsc.start(t);

    // Store refs for cleanup
    (motorOsc as any)._lfo = lfo;
    (motorOsc as any)._whine = whine;
    (motorOsc as any)._whineGain = whineGain;
    (motorOsc as any)._rumble = rumble;
    (motorOsc as any)._rumbleLfo = rumbleLfo;
    (motorOsc as any)._rumbleGain = rumbleGain;
  },

  /** Motor durdurma — VVVF ramp down */
  stopMotor() {
    if (!motorOsc || !motorGain || !audioCtx) return;
    const t = audioCtx.currentTime;

    // Ramp down frequency
    motorOsc.frequency.linearRampToValueAtTime(20, t + 0.6);
    motorGain.gain.linearRampToValueAtTime(0, t + 0.6);

    const refs = motorOsc as any;
    if (refs._whineGain) refs._whineGain.gain.linearRampToValueAtTime(0, t + 0.4);
    if (refs._rumbleGain) refs._rumbleGain.gain.linearRampToValueAtTime(0, t + 0.5);

    const osc = motorOsc;
    setTimeout(() => {
      try { osc.stop(); } catch {}
      try { refs._lfo?.stop(); } catch {}
      try { refs._whine?.stop(); } catch {}
      try { refs._rumble?.stop(); } catch {}
      try { refs._rumbleLfo?.stop(); } catch {}
    }, 700);
    motorOsc = null;
    motorGain = null;
  },

  /** Fren açma sesi — yay gevşeme + elektromanyetik */
  brakeRelease() {
    if (!enabled) return;
    const { ctx, master } = getCtx();
    const t = ctx.currentTime;

    // Spring release
    const osc = ctx.createOscillator();
    osc.frequency.setValueAtTime(300, t);
    osc.frequency.exponentialRampToValueAtTime(80, t + 0.12);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.25, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    osc.connect(g).connect(master);
    osc.start(t);
    osc.stop(t + 0.2);

    // Electromagnetic hum (coil energizing)
    const coilOsc = ctx.createOscillator();
    coilOsc.type = 'sine';
    coilOsc.frequency.value = 100; // 50Hz * 2 = mains hum
    const coilG = ctx.createGain();
    coilG.gain.setValueAtTime(0, t);
    coilG.gain.linearRampToValueAtTime(0.04, t + 0.05);
    coilG.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    coilOsc.connect(coilG).connect(master);
    coilOsc.start(t);
    coilOsc.stop(t + 0.35);

    // Pad separation sound
    const buf = createNoiseBuffer(ctx, 0.15, (p) => Math.exp(-p * 6) * 0.15);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 3000;
    src.connect(hp).connect(master);
    src.start(t + 0.02);
  },

  /** Fren kapama sesi — yay geri itme + disk temas */
  brakeEngage() {
    if (!enabled) return;
    const { ctx, master } = getCtx();
    const t = ctx.currentTime;

    // Spring snap
    const osc = ctx.createOscillator();
    osc.frequency.setValueAtTime(60, t);
    osc.frequency.exponentialRampToValueAtTime(200, t + 0.06);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.3, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    osc.connect(g).connect(master);
    osc.start(t);
    osc.stop(t + 0.12);

    // Disc contact thud
    const thud = ctx.createOscillator();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(150, t + 0.02);
    thud.frequency.exponentialRampToValueAtTime(50, t + 0.08);
    const tg = ctx.createGain();
    tg.gain.setValueAtTime(0.15, t + 0.02);
    tg.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    thud.connect(tg).connect(master);
    thud.start(t + 0.02);
    thud.stop(t + 0.12);

    // Metallic resonance
    const ring = ctx.createOscillator();
    ring.type = 'sine';
    ring.frequency.value = 3200;
    const rg = ctx.createGain();
    rg.gain.setValueAtTime(0.03, t + 0.02);
    rg.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    ring.connect(rg).connect(master);
    ring.start(t + 0.02);
    ring.stop(t + 0.25);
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

    const g = ctx.createGain();
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 4;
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

  /** Halat rüzgar sesi — kabin hareket ederken */
  ropeWind() {
    if (!enabled) return;
    const { ctx, master } = getCtx();
    const t = ctx.currentTime;

    const buf = createNoiseBuffer(ctx, 0.5, (p) => Math.sin(p * Math.PI) * 0.04);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 800;
    bp.Q.value = 2;
    src.connect(bp).connect(master);
    src.start(t);
  },

  /** Hidrolik pompa sesi */
  hydraulicPump(durationMs = 3000) {
    if (!enabled) return;
    const { ctx, master } = getCtx();
    const t = ctx.currentTime;
    const dur = durationMs / 1000;

    // Pump motor
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = 35;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 200;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.05, t + 0.3);
    g.gain.setValueAtTime(0.05, t + dur - 0.3);
    g.gain.linearRampToValueAtTime(0, t + dur);
    osc.connect(lp).connect(g).connect(master);
    osc.start(t);
    osc.stop(t + dur);

    // Pulsing fluid sound
    const pumpLfo = ctx.createOscillator();
    pumpLfo.frequency.value = 6;
    const noise = ctx.createBufferSource();
    noise.buffer = createNoiseBuffer(ctx, dur, () => 0.03);
    const noiseBp = ctx.createBiquadFilter();
    noiseBp.type = 'bandpass';
    noiseBp.frequency.value = 400;
    noiseBp.Q.value = 4;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0, t);
    ng.gain.linearRampToValueAtTime(1, t + 0.3);
    pumpLfo.connect(ctx.createGain()).connect(ng.gain);
    noise.connect(noiseBp).connect(ng).connect(master);
    noise.start(t);
    pumpLfo.start(t);
    pumpLfo.stop(t + dur);
  },

  /** Valf açılma/kapanma sesi */
  valveClick() {
    if (!enabled) return;
    const { ctx, master } = getCtx();
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(500, t);
    osc.frequency.exponentialRampToValueAtTime(150, t + 0.03);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.2, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    osc.connect(g).connect(master);
    osc.start(t);
    osc.stop(t + 0.06);
  },

  /** Kısa devre ark sesi */
  arcFlash() {
    if (!enabled) return;
    const { ctx, master } = getCtx();
    const t = ctx.currentTime;

    const buf = createNoiseBuffer(ctx, 0.3, (p) => {
      const burst = p < 0.1 ? 1 : Math.exp(-(p - 0.1) * 8);
      return burst * 0.4;
    });
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 2000;
    const g = ctx.createGain();
    g.gain.value = 0.8;
    src.connect(hp).connect(g).connect(master);
    src.start(t);

    // Electric crackle
    const crackle = ctx.createOscillator();
    crackle.type = 'sawtooth';
    crackle.frequency.value = 60;
    const cg = ctx.createGain();
    cg.gain.setValueAtTime(0.15, t);
    cg.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    crackle.connect(cg).connect(master);
    crackle.start(t);
    crackle.stop(t + 0.25);
  },

  /** Makine dairesi ortam sesi — sürekli background loop */
  startAmbient() {
    if (!enabled) return;
    if (ambientNode) return;
    const { ctx, master } = getCtx();
    const t = ctx.currentTime;

    // Low frequency room hum (ventilation, transformer)
    const hum = ctx.createOscillator();
    hum.type = 'sine';
    hum.frequency.value = 50; // Mains hum
    const humG = ctx.createGain();
    humG.gain.value = 0.012;

    // Second harmonic
    const hum2 = ctx.createOscillator();
    hum2.type = 'sine';
    hum2.frequency.value = 100;
    const hum2G = ctx.createGain();
    hum2G.gain.value = 0.008;

    // Ventilation fan noise
    const ventLen = ctx.sampleRate * 4;
    const ventBuf = ctx.createBuffer(1, ventLen, ctx.sampleRate);
    const ventData = ventBuf.getChannelData(0);
    for (let i = 0; i < ventLen; i++) {
      ventData[i] = (Math.random() * 2 - 1) * 0.015;
    }
    const ventSrc = ctx.createBufferSource();
    ventSrc.buffer = ventBuf;
    ventSrc.loop = true;
    const ventBp = ctx.createBiquadFilter();
    ventBp.type = 'lowpass';
    ventBp.frequency.value = 600;

    // Random clicks/ticks (building settling, relay ticks)
    const tickInterval = setInterval(() => {
      if (!enabled || !audioCtx) { clearInterval(tickInterval); return; }
      if (Math.random() > 0.15) return; // sparse
      const tt = audioCtx.currentTime;
      const tickBuf = createNoiseBuffer(audioCtx, 0.015, (p) => Math.exp(-p * 30));
      const tickSrc = audioCtx.createBufferSource();
      tickSrc.buffer = tickBuf;
      const tickG = audioCtx.createGain();
      tickG.gain.value = 0.02 + Math.random() * 0.03;
      const tickBpf = audioCtx.createBiquadFilter();
      tickBpf.type = 'bandpass';
      tickBpf.frequency.value = 2000 + Math.random() * 3000;
      tickBpf.Q.value = 10;
      tickSrc.connect(tickBpf).connect(tickG).connect(master);
      tickSrc.start(tt);
    }, 800);

    hum.connect(humG).connect(master);
    hum2.connect(hum2G).connect(master);
    ventSrc.connect(ventBp).connect(master);
    hum.start(t);
    hum2.start(t);
    ventSrc.start(t);

    ambientNode = {
      stop() {
        clearInterval(tickInterval);
        try { hum.stop(); } catch {}
        try { hum2.stop(); } catch {}
        try { ventSrc.stop(); } catch {}
      }
    };
  },

  /** Ortam sesini durdur */
  stopAmbient() {
    if (ambientNode) {
      ambientNode.stop();
      ambientNode = null;
    }
  },

  /** Kuyu rüzgar sesi (kabin hareket ederken) */
  shaftWind(speed: number) {
    if (!enabled) return;
    const { ctx, master } = getCtx();
    const t = ctx.currentTime;
    const dur = 0.3;

    const buf = createNoiseBuffer(ctx, dur, (p) => Math.sin(p * Math.PI) * 0.03 * Math.min(speed, 2));
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 300 + speed * 200;
    bp.Q.value = 1;
    src.connect(bp).connect(master);
    src.start(t);
  },

  /** Aşırı yük alarmı */
  overloadAlarm() {
    if (!enabled) return;
    const { ctx, master } = getCtx();
    const t = ctx.currentTime;

    // Intermittent beeps
    for (let i = 0; i < 5; i++) {
      const osc = ctx.createOscillator();
      osc.type = 'square';
      osc.frequency.value = 1200;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.15, t + i * 0.3);
      g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.3 + 0.15);
      osc.connect(g).connect(master);
      osc.start(t + i * 0.3);
      osc.stop(t + i * 0.3 + 0.2);
    }
  },

  setVolume(v: number) {
    if (masterGain) masterGain.gain.value = Math.max(0, Math.min(1, v));
  },

  // ===== Panel Lab Sound Effects =====

  /** Multimetre süreklilik bip sesi — kısa keskin beep */
  multimeterBeep() {
    if (!enabled) return;
    const { ctx, master } = getCtx();
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 2400;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.2, t);
    g.gain.setValueAtTime(0.2, t + 0.15);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    osc.connect(g).connect(master);
    osc.start(t);
    osc.stop(t + 0.22);
  },

  /** Multimetre "açık devre" sesi — kısa düşük ton */
  multimeterOpen() {
    if (!enabled) return;
    const { ctx, master } = getCtx();
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 400;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.1, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    osc.connect(g).connect(master);
    osc.start(t);
    osc.stop(t + 0.1);
  },

  /** Multimetre kademe tıklaması — mod değiştirirken */
  multimeterClick() {
    if (!enabled) return;
    const { ctx, master } = getCtx();
    const t = ctx.currentTime;

    const buf = createNoiseBuffer(ctx, 0.012, (p) => Math.exp(-p * 30));
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 5000;
    bp.Q.value = 12;
    const g = ctx.createGain();
    g.gain.value = 0.25;
    src.connect(bp).connect(g).connect(master);
    src.start(t);
  },

  /** Multimetre prob bağlantı sesi — metal temas tıkı */
  multimeterProbeTouch() {
    if (!enabled) return;
    const { ctx, master } = getCtx();
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(3500, t);
    osc.frequency.exponentialRampToValueAtTime(1500, t + 0.02);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.03);
    osc.connect(g).connect(master);
    osc.start(t);
    osc.stop(t + 0.04);

    // Metallic scratch
    const buf = createNoiseBuffer(ctx, 0.025, (p) => Math.exp(-p * 20) * 0.08);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 4000;
    src.connect(hp).connect(master);
    src.start(t);
  },

  /** Sigorta atma sesi — patlama + ark */
  fuseBlown() {
    if (!enabled) return;
    const { ctx, master } = getCtx();
    const t = ctx.currentTime;

    // Sharp pop
    const buf = createNoiseBuffer(ctx, 0.06, (p) => p < 0.05 ? 1 : Math.exp(-(p - 0.05) * 15));
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    g.gain.value = 0.5;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 3000;
    bp.Q.value = 2;
    src.connect(bp).connect(g).connect(master);
    src.start(t);

    // Electric crackle after
    const crk = ctx.createOscillator();
    crk.type = 'sawtooth';
    crk.frequency.value = 80;
    const cg = ctx.createGain();
    cg.gain.setValueAtTime(0.08, t + 0.05);
    cg.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    crk.connect(cg).connect(master);
    crk.start(t + 0.05);
    crk.stop(t + 0.2);
  },

  /** Termik röle trip sesi — mekanik snap */
  thermalTrip() {
    if (!enabled) return;
    const { ctx, master } = getCtx();
    const t = ctx.currentTime;

    // Mechanical snap
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, t);
    osc.frequency.exponentialRampToValueAtTime(200, t + 0.04);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.35, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
    osc.connect(g).connect(master);
    osc.start(t);
    osc.stop(t + 0.08);

    // Plastic click
    const buf = createNoiseBuffer(ctx, 0.03, (p) => Math.exp(-p * 25));
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 6000;
    bp.Q.value = 8;
    const ng = ctx.createGain();
    ng.gain.value = 0.2;
    src.connect(bp).connect(ng).connect(master);
    src.start(t + 0.01);
  },

  /** Şalter açma/kapama sesi — ağır mekanik geçiş */
  breakerToggle() {
    if (!enabled) return;
    const { ctx, master } = getCtx();
    const t = ctx.currentTime;

    // Heavy mechanical thunk
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(250, t);
    osc.frequency.exponentialRampToValueAtTime(50, t + 0.08);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.45, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    osc.connect(g).connect(master);
    osc.start(t);
    osc.stop(t + 0.15);

    // Impact noise
    const buf = createNoiseBuffer(ctx, 0.06, (p) => Math.exp(-p * 10));
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 2000;
    bp.Q.value = 3;
    const ng = ctx.createGain();
    ng.gain.value = 0.3;
    src.connect(bp).connect(ng).connect(master);
    src.start(t);

    // Metallic ring-out
    const ring = ctx.createOscillator();
    ring.type = 'sine';
    ring.frequency.value = 3800;
    const rg = ctx.createGain();
    rg.gain.setValueAtTime(0.05, t + 0.02);
    rg.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    ring.connect(rg).connect(master);
    ring.start(t + 0.02);
    ring.stop(t + 0.35);
  },

  /** VFD fan sesi — sürekli cooling fan */
  vfdFanBurst(durationMs = 1500) {
    if (!enabled) return;
    const { ctx, master } = getCtx();
    const t = ctx.currentTime;
    const dur = durationMs / 1000;

    const buf = createNoiseBuffer(ctx, dur, (p) => {
      const env = Math.sin(p * Math.PI);
      return env * 0.06;
    });
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1500;
    bp.Q.value = 1.5;
    src.connect(bp).connect(master);
    src.start(t);

    // Fan motor whine
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(180, t);
    osc.frequency.linearRampToValueAtTime(320, t + dur * 0.3);
    osc.frequency.linearRampToValueAtTime(280, t + dur);
    const fg = ctx.createGain();
    fg.gain.setValueAtTime(0, t);
    fg.gain.linearRampToValueAtTime(0.025, t + 0.2);
    fg.gain.setValueAtTime(0.025, t + dur - 0.2);
    fg.gain.linearRampToValueAtTime(0, t + dur);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 600;
    osc.connect(lp).connect(fg).connect(master);
    osc.start(t);
    osc.stop(t + dur);
  },

  /** Pano arıza alarmı — sürekli uyarı sireni */
  panelFaultAlarm(durationMs = 3000) {
    if (!enabled) return;
    const { ctx, master } = getCtx();
    const t = ctx.currentTime;
    const dur = durationMs / 1000;

    // Two-tone siren
    const osc = ctx.createOscillator();
    osc.type = 'square';
    // Alternate between 800Hz and 1200Hz
    const lfo = ctx.createOscillator();
    lfo.type = 'square';
    lfo.frequency.value = 3; // 3 Hz switching
    const lfoG = ctx.createGain();
    lfoG.gain.value = 200; // ±200Hz modulation
    lfo.connect(lfoG).connect(osc.frequency);
    osc.frequency.value = 1000;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.1, t + 0.1);
    g.gain.setValueAtTime(0.1, t + dur - 0.2);
    g.gain.linearRampToValueAtTime(0, t + dur);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2500;

    osc.connect(lp).connect(g).connect(master);
    osc.start(t);
    lfo.start(t);
    osc.stop(t + dur);
    lfo.stop(t + dur);
  },

  /** Teşhis tamamlama sesi — başarı melodisi */
  diagnosticComplete() {
    if (!enabled) return;
    const { ctx, master } = getCtx();
    const t = ctx.currentTime;

    // Rising success tones: C5 → E5 → G5
    [523, 659, 784].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const g = ctx.createGain();
      const start = t + i * 0.12;
      g.gain.setValueAtTime(0.18, start);
      g.gain.exponentialRampToValueAtTime(0.001, start + 0.25);
      osc.connect(g).connect(master);
      osc.start(start);
      osc.stop(start + 0.3);
    });
  },

  /** Ölçüm tamamlama sesi — kısa onay tonu */
  measurementDone() {
    if (!enabled) return;
    const { ctx, master } = getCtx();
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 1800;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.1, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    osc.connect(g).connect(master);
    osc.start(t);
    osc.stop(t + 0.12);
  },
};
