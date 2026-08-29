// Procedural Web Audio Focus Soundscapes for Mindful Journaling
// Runs 100% locally in the browser with zero external network dependencies

class SoundscapeEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private currentType: string = 'none';
  private activeNodes: { stop?: () => void; disconnect?: () => void }[] = [];
  private volume: number = 0.3;

  private initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setVolume(val: number) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
    }
  }

  public getVolume(): number {
    return this.volume;
  }

  public getCurrentType(): string {
    return this.currentType;
  }

  public stop() {
    this.activeNodes.forEach((node) => {
      try {
        if (node.stop) node.stop();
        if (node.disconnect) node.disconnect();
      } catch {
        // ignore
      }
    });
    this.activeNodes = [];
    this.currentType = 'none';
  }

  public play(type: 'alpha-wave' | 'rain' | 'forest-528' | 'hearth' | 'none') {
    this.stop();
    if (type === 'none') return;

    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    this.currentType = type;

    if (type === 'alpha-wave') {
      this.startAlphaWave();
    } else if (type === 'rain') {
      this.startRain();
    } else if (type === 'forest-528') {
      this.startForest528();
    } else if (type === 'hearth') {
      this.startHearth();
    }
  }

  private startAlphaWave() {
    if (!this.ctx || !this.masterGain) return;

    // Binaural Beat: Left = 216Hz, Right = 226Hz -> 10Hz Alpha Differential (Deep Relaxation & Flow)
    const merger = this.ctx.createChannelMerger(2);

    // Left Osc
    const oscL = this.ctx.createOscillator();
    oscL.type = 'sine';
    oscL.frequency.setValueAtTime(216, this.ctx.currentTime);

    const gainL = this.ctx.createGain();
    gainL.gain.setValueAtTime(0.3, this.ctx.currentTime);
    oscL.connect(gainL);
    gainL.connect(merger, 0, 0);

    // Right Osc
    const oscR = this.ctx.createOscillator();
    oscR.type = 'sine';
    oscR.frequency.setValueAtTime(226, this.ctx.currentTime);

    const gainR = this.ctx.createGain();
    gainR.gain.setValueAtTime(0.3, this.ctx.currentTime);
    oscR.connect(gainR);
    gainR.connect(merger, 0, 1);

    // Warm Low Drone for foundation
    const subOsc = this.ctx.createOscillator();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(108, this.ctx.currentTime);
    const subGain = this.ctx.createGain();
    subGain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    subOsc.connect(subGain);
    subGain.connect(merger, 0, 0);
    subGain.connect(merger, 0, 1);

    merger.connect(this.masterGain);

    oscL.start();
    oscR.start();
    subOsc.start();

    this.activeNodes.push(oscL, oscR, subOsc, gainL, gainR, subGain, merger);
  }

  private startRain() {
    if (!this.ctx || !this.masterGain) return;

    const bufferSize = 2 * this.ctx.sampleRate;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;

    // Pink Noise Generator
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      output[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
      output[i] *= 0.11;
      b6 = white * 0.115926;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    // Lowpass filter for gentle rain acoustics
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1000, this.ctx.currentTime);

    // Highpass to eliminate harsh sub-rumble
    const hpFilter = this.ctx.createBiquadFilter();
    hpFilter.type = 'highpass';
    hpFilter.frequency.setValueAtTime(200, this.ctx.currentTime);

    const rainGain = this.ctx.createGain();
    rainGain.gain.setValueAtTime(0.4, this.ctx.currentTime);

    whiteNoise.connect(filter);
    filter.connect(hpFilter);
    hpFilter.connect(rainGain);
    rainGain.connect(this.masterGain);

    whiteNoise.start();
    this.activeNodes.push(whiteNoise, filter, hpFilter, rainGain);
  }

  private startForest528() {
    if (!this.ctx || !this.masterGain) return;

    // 528Hz "Miracle/Transformation" Solfeggio frequency + 264Hz octave sub
    const osc528 = this.ctx.createOscillator();
    osc528.type = 'sine';
    osc528.frequency.setValueAtTime(528, this.ctx.currentTime);

    const oscSub = this.ctx.createOscillator();
    oscSub.type = 'triangle';
    oscSub.frequency.setValueAtTime(264, this.ctx.currentTime);

    // LFO Chorus for organic breathing shimmer
    const lfo = this.ctx.createOscillator();
    lfo.frequency.setValueAtTime(0.12, this.ctx.currentTime); // 8-second slow breath cycle
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.setValueAtTime(0.08, this.ctx.currentTime);

    const mainGain = this.ctx.createGain();
    mainGain.gain.setValueAtTime(0.22, this.ctx.currentTime);

    lfo.connect(lfoGain);
    lfoGain.connect(mainGain.gain);

    osc528.connect(mainGain);
    oscSub.connect(mainGain);
    mainGain.connect(this.masterGain);

    osc528.start();
    oscSub.start();
    lfo.start();

    this.activeNodes.push(osc528, oscSub, lfo, lfoGain, mainGain);
  }

  private startHearth() {
    if (!this.ctx || !this.masterGain) return;

    // Warm Low Rumble + Filtered noise
    const bufferSize = this.ctx.sampleRate * 2;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = (Math.random() * 2 - 1) * 0.3;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(320, this.ctx.currentTime);

    const rumble = this.ctx.createOscillator();
    rumble.type = 'sine';
    rumble.frequency.setValueAtTime(65, this.ctx.currentTime);

    const rumbleGain = this.ctx.createGain();
    rumbleGain.gain.setValueAtTime(0.2, this.ctx.currentTime);

    noise.connect(filter);
    filter.connect(this.masterGain);
    rumble.connect(rumbleGain);
    rumbleGain.connect(this.masterGain);

    noise.start();
    rumble.start();
    this.activeNodes.push(noise, filter, rumble, rumbleGain);
  }
}

export const soundscapes = new SoundscapeEngine();
