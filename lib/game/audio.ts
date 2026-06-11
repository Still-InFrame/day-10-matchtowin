// Fully synthesized soundscape: oscillators and filtered noise, no audio assets to
// source or license. Everything routes through one master gain so mute is a single knob.
// The AudioContext is created on the ENTER gesture (autoplay policy) via unlock().

class ManorAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private muted = false;
  private heartbeat: ReturnType<typeof setInterval> | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  unlock() {
    if (this.ctx) {
      void this.ctx.resume();
      return;
    }
    this.ctx = new AudioContext();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 1;
    this.master.connect(this.ctx.destination);

    // 2s of looped brown noise is the whole ambient bed: filtered to a low rumble with a
    // slow swell so the silence never feels dead.
    const len = this.ctx.sampleRate * 2;
    this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.5;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 110;
    const g = this.ctx.createGain();
    g.gain.value = 0.05;
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 0.02;
    lfo.connect(lfoGain).connect(g.gain);
    src.connect(lp).connect(g).connect(this.master);
    src.start();
    lfo.start();
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(m ? 0 : 1, this.ctx.currentTime, 0.02);
    }
  }

  private tone(opts: {
    type?: OscillatorType;
    from: number;
    to?: number;
    dur: number;
    gain: number;
    delay?: number;
    glideDur?: number;
  }) {
    if (!this.ctx || !this.master) return;
    const t0 = this.ctx.currentTime + (opts.delay ?? 0);
    const osc = this.ctx.createOscillator();
    osc.type = opts.type ?? 'sine';
    osc.frequency.setValueAtTime(opts.from, t0);
    if (opts.to !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(1, opts.to), t0 + (opts.glideDur ?? opts.dur));
    }
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(opts.gain, t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + opts.dur);
    osc.connect(g).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + opts.dur + 0.05);
  }

  private noise(opts: { dur: number; gain: number; filter?: number; type?: BiquadFilterType; delay?: number }) {
    if (!this.ctx || !this.master || !this.noiseBuffer) return;
    const t0 = this.ctx.currentTime + (opts.delay ?? 0);
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = opts.type ?? 'lowpass';
    f.frequency.value = opts.filter ?? 800;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(opts.gain, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + opts.dur);
    src.connect(f).connect(g).connect(this.master);
    src.start(t0, Math.random());
    src.stop(t0 + opts.dur + 0.05);
  }

  play(
    name:
      | 'shimmer'
      | 'clunk'
      | 'buzz'
      | 'trap'
      | 'crack'
      | 'tick'
      | 'creak'
      | 'slam'
      | 'chord'
      | 'wind',
  ) {
    if (!this.ctx) return;
    switch (name) {
      case 'shimmer':
        // a sigil waking: small ascending bell triad
        this.tone({ from: 880, dur: 0.35, gain: 0.05 });
        this.tone({ from: 1320, dur: 0.4, gain: 0.04, delay: 0.05 });
        this.tone({ from: 1760, dur: 0.5, gain: 0.03, delay: 0.1 });
        return;
      case 'clunk':
        // a lock breaking: deep thud + brief metal ring
        this.tone({ from: 110, to: 55, dur: 0.28, gain: 0.5 });
        this.noise({ dur: 0.08, gain: 0.25, filter: 300 });
        this.tone({ from: 392, dur: 0.5, gain: 0.04, delay: 0.04 });
        return;
      case 'buzz':
        // wrong pair: two detuned squares beating against each other
        this.tone({ type: 'square', from: 150, dur: 0.3, gain: 0.06 });
        this.tone({ type: 'square', from: 157, dur: 0.3, gain: 0.06 });
        return;
      case 'trap':
        // the manor bites: snap + falling boom
        this.noise({ dur: 0.12, gain: 0.5, filter: 2500, type: 'highpass' });
        this.tone({ from: 220, to: 35, dur: 0.55, gain: 0.55, glideDur: 0.4 });
        return;
      case 'crack':
        // a dead sigil: dull, unrewarding
        this.noise({ dur: 0.12, gain: 0.2, filter: 500 });
        this.tone({ from: 180, to: 120, dur: 0.15, gain: 0.12 });
        return;
      case 'tick':
        this.tone({ from: 660, dur: 0.05, gain: 0.12 });
        this.tone({ from: 330, dur: 0.09, gain: 0.08, delay: 0.01 });
        return;
      case 'creak':
        // door easing open
        this.noise({ dur: 0.7, gain: 0.12, filter: 600, type: 'bandpass' });
        this.tone({ type: 'sawtooth', from: 70, to: 130, dur: 0.6, gain: 0.025, glideDur: 0.5 });
        return;
      case 'slam':
        // lockdown: the building closes its jaws
        this.tone({ from: 70, to: 28, dur: 1.2, gain: 0.85, glideDur: 0.9 });
        this.noise({ dur: 0.35, gain: 0.5, filter: 250 });
        this.tone({ from: 220, dur: 1.6, gain: 0.06, delay: 0.08 });
        return;
      case 'chord':
        // escape: the only warm sound in the game
        this.tone({ from: 261.6, dur: 1.4, gain: 0.07 });
        this.tone({ from: 329.6, dur: 1.4, gain: 0.06, delay: 0.08 });
        this.tone({ from: 392.0, dur: 1.6, gain: 0.06, delay: 0.16 });
        this.tone({ from: 523.2, dur: 1.8, gain: 0.04, delay: 0.26 });
        return;
      case 'wind':
        // surrender: a long cold exhale
        this.noise({ dur: 2.4, gain: 0.22, filter: 420 });
        this.tone({ from: 160, to: 80, dur: 2.2, gain: 0.03, glideDur: 2.0 });
        return;
    }
  }

  startHeartbeat() {
    if (this.heartbeat || !this.ctx) return;
    const thump = () => {
      this.tone({ from: 58, to: 40, dur: 0.12, gain: 0.4 });
      this.tone({ from: 52, to: 38, dur: 0.1, gain: 0.25, delay: 0.18 });
    };
    thump();
    this.heartbeat = setInterval(thump, 860);
  }

  stopHeartbeat() {
    if (this.heartbeat) {
      clearInterval(this.heartbeat);
      this.heartbeat = null;
    }
  }
}

export const audio = new ManorAudio();
