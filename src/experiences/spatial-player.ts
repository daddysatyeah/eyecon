import { asset } from '../library';
import type { Soundscape } from './soundscapes';

type Accent = Soundscape['accents'][number];
type Layer = { cue: Accent; buffer: AudioBuffer; next: number };
type AudioScene = { media: HTMLAudioElement; input: MediaElementAudioSourceNode; gain: GainNode; timer?: number; layers: Layer[]; sources: Map<AudioBufferSourceNode, () => void> };

export class StereoPlayer {
  private media?: HTMLAudioElement;
  private volume = .55;

  setVolume(value: number) {
    this.volume = value;
    if (this.media) {
      this.media.volume = value;
      this.media.muted = value === 0;
    }
  }

  async select(sound: Soundscape, onStart: () => void, onTime: (elapsed: number) => void) {
    this.close();
    const media = new Audio(asset(`audio/${sound.bed}.m4a`));
    this.media = media;
    media.loop = true;
    media.preload = 'auto';
    media.ontimeupdate = () => onTime(media.currentTime);
    this.setVolume(this.volume);
    try { await media.play(); }
    catch (error) {
      if (this.media === media) this.close();
      throw error;
    }
    if (this.media === media) onStart();
  }

  get active() { return Boolean(this.media && !this.media.paused); }
  get loaded() { return Boolean(this.media); }
  pause() { this.media?.pause(); }
  resume() { return this.media?.play(); }

  close() {
    if (!this.media) return;
    this.media.ontimeupdate = null;
    this.media.pause();
    this.media.removeAttribute('src');
    this.media.load();
    this.media = undefined;
  }
}

export class SpatialPlayer {
  readonly context = new AudioContext();
  readonly master = this.context.createGain();
  readonly limiter = this.context.createDynamicsCompressor();
  private current?: AudioScene;
  private loading?: { controller: AbortController; scene: AudioScene };
  private scenes = new Set<AudioScene>();
  private closed = false;

  constructor() {
    this.master.gain.value = 0;
    this.limiter.threshold.value = -17;
    this.limiter.knee.value = 14;
    this.limiter.ratio.value = 4;
    this.limiter.attack.value = .018;
    this.limiter.release.value = .32;
    this.master.connect(this.limiter).connect(this.context.destination);
  }

  setVolume(value: number) {
    if (!this.closed) this.master.gain.setTargetAtTime(Math.max(0, Math.min(1, value)) ** 1.65, this.context.currentTime, .07);
  }

  async select(sound: Soundscape, onStart: () => void, onTime: (elapsed: number) => void, onPosition: (name: string, x: number) => void) {
    this.loading?.controller.abort();
    const load = new AbortController();
    const media = new Audio(asset(`audio/${sound.bed}.m4a`));
    media.preload = 'auto';
    media.loop = true;
    const input = this.context.createMediaElementSource(media);
    const gain = this.context.createGain();
    gain.gain.value = 0;
    input.connect(gain).connect(this.master);
    const scene: AudioScene = { media, input, gain, layers: [], sources: new Map() };
    this.loading = { controller: load, scene };
    this.scenes.add(scene);
    media.ontimeupdate = () => { if (this.current === scene) onTime(media.currentTime); };
    const playing = Promise.all([this.context.resume(), media.play()]);
    const abort = () => this.disposeScene(scene);
    load.signal.addEventListener('abort', abort, { once: true });
    try {
      await playing;
      if (load.signal.aborted || this.closed) return;
      const previous = this.current;
      this.current = scene;
      // The established scene stays live while its replacement buffers.
      load.signal.removeEventListener('abort', abort);
      gain.gain.setTargetAtTime(.82, this.context.currentTime, .25);
      onStart();
      if (previous) {
        window.clearInterval(previous.timer);
        previous.gain.gain.setTargetAtTime(0, this.context.currentTime, .19);
        previous.timer = window.setTimeout(() => this.disposeScene(previous), 800);
      }
      const buffers = await Promise.all(sound.accents.map(async cue => {
        const response = await fetch(asset(`audio/${cue.file}.m4a`), { signal: load.signal });
        if (!response.ok) throw new Error('A positional layer is unavailable.');
        return { cue, buffer: await this.context.decodeAudioData(await response.arrayBuffer()), next: cue.at };
      }));
      if (load.signal.aborted || this.closed) return;
      scene.layers = buffers;
      let previousTime = 0;
      scene.timer = window.setInterval(() => {
        if (scene.media.paused || this.context.state !== 'running') return;
        const time = scene.media.currentTime;
        for (const layer of scene.layers) {
          if (time < previousTime) layer.next = layer.cue.at;
          if (time < layer.next) continue;
          layer.next += layer.cue.repeat;
          this.playAccent(scene, layer, onPosition);
        }
        previousTime = time;
      }, 140);
    } catch (error) {
      if (load.signal.aborted || this.closed) return;
      if (this.current !== scene) this.disposeScene(scene);
      throw error;
    } finally {
      if (this.loading?.controller === load) this.loading = undefined;
    }
  }

  private playAccent(scene: AudioScene, { cue, buffer }: Layer, onPosition: (name: string, x: number) => void) {
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    const pan = new PannerNode(this.context, {
      panningModel: 'HRTF', distanceModel: 'inverse', positionX: cue.x, positionY: 0, positionZ: cue.z,
      rolloffFactor: .72, refDistance: 1.6, maxDistance: 35,
    });
    const level = this.context.createGain();
    const time = this.context.currentTime;
    level.gain.value = 0;
    level.gain.linearRampToValueAtTime(.48, time + .32);
    const end = time + buffer.duration;
    level.gain.setValueAtTime(.48, Math.max(time + .32, end - .65));
    level.gain.linearRampToValueAtTime(0, Math.max(time + .34, end));
    if (cue.moving) {
      pan.positionX.linearRampToValueAtTime(-cue.x, end);
      pan.positionZ.linearRampToValueAtTime(cue.z * 1.7, end);
    }
    source.connect(pan).connect(level).connect(scene.gain);
    const position = () => { if (this.current === scene) onPosition(cue.name, pan.positionX.value); };
    position();
    const clock = cue.moving ? window.setInterval(position, 250) : undefined;
    const release = () => {
      clearInterval(clock);
      scene.sources.delete(source);
      source.disconnect(); pan.disconnect(); level.disconnect();
      if (this.current === scene) onPosition('', 0);
    };
    scene.sources.set(source, release);
    source.onended = release;
    source.start();
  }

  get active() { return Boolean(this.current && !this.current.media.paused); }
  get loaded() { return Boolean(this.current); }
  pause() {
    if (this.loading?.scene !== this.current) this.loading?.controller.abort();
    this.current?.media.pause();
    void this.context.suspend().catch(() => {});
  }

  resume() {
    return Promise.all([this.context.resume(), this.current?.media.play()]);
  }

  private disposeScene(scene: AudioScene) {
    window.clearInterval(scene.timer);
    window.clearTimeout(scene.timer);
    scene.sources.forEach((release, source) => { source.onended = null; try { source.stop(); } catch {} release(); });
    scene.sources.clear();
    scene.media.ontimeupdate = null;
    scene.media.pause();
    scene.media.removeAttribute('src');
    scene.media.load();
    scene.input.disconnect();
    scene.gain.disconnect();
    this.scenes.delete(scene);
  }

  close() {
    if (this.closed) return;
    this.closed = true;
    this.loading?.controller.abort();
    this.scenes.forEach(scene => this.disposeScene(scene));
    this.current = undefined;
    this.master.disconnect();
    this.limiter.disconnect();
    void this.context.close().catch(() => {});
  }
}
