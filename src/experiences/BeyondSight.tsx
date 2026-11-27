import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight, BookOpen, Headphones, Moon, Pause, Play, Radar, Volume2, VolumeX, Waves } from 'lucide-react';
import { asset, srcSet } from '../library';
import { ExperienceDialog } from './ExperienceControls';
import { soundscapes, type Soundscape } from './soundscapes';
import { SpatialPlayer, StereoPlayer } from './spatial-player';

export function BeyondSight({ environment, onEnvironment, onExit }: { environment?: string; onEnvironment: (id: string) => void; onExit: () => void }) {
  const routeEntry = soundscapes.find(item => item.id === environment) ?? soundscapes[0];
  const [entry, setEntry] = useState(routeEntry);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [volume, setVolume] = useState(.55);
  const [muted, setMuted] = useState(false);
  const [guided, setGuided] = useState(false);
  const [visual, setVisual] = useState(false);
  const [dim, setDim] = useState(false);
  const [dialog, setDialog] = useState<'environments' | 'info'>();
  const [error, setError] = useState('');
  const [time, setTime] = useState(0);
  const [position, setPosition] = useState({ name: '', x: 0 });
  const spatial = typeof AudioContext === 'function' && typeof PannerNode === 'function';
  const audio = useRef<SpatialPlayer | StereoPlayer | undefined>(undefined);
  const active = useRef<string | undefined>(undefined);
  const attempt = useRef(0);
  const cue = spatial ? entry.guidance[Math.min(2, Math.floor(time / 28))]
    : 'Listen for changes within the original stereo recording.';

  useEffect(() => {
    const pause = () => { if (document.hidden) pauseAudio(); };
    const devicesChanged = () => {
      // Browser audio routing is platform-dependent. Pause on a reported device change.
      if (audio.current?.active) pauseAudio();
    };
    document.addEventListener('visibilitychange', pause);
    window.addEventListener('pagehide', pauseAudio);
    navigator.mediaDevices?.addEventListener?.('devicechange', devicesChanged);
    return () => {
      attempt.current++;
      document.removeEventListener('visibilitychange', pause);
      window.removeEventListener('pagehide', pauseAudio);
      navigator.mediaDevices?.removeEventListener?.('devicechange', devicesChanged);
      audio.current?.close();
      audio.current = undefined;
      window.speechSynthesis?.cancel();
    };
  }, []);

  useEffect(() => { audio.current?.setVolume(muted ? 0 : volume); }, [muted, volume]);

  useEffect(() => {
    if (routeEntry.id !== entry.id) choose(routeEntry, false);
  }, [routeEntry]);

  function pauseAudio() {
    attempt.current++;
    audio.current?.pause();
    window.speechSynthesis?.cancel();
    setLoading(false);
    setPlaying(false);
  }

  async function play(sound = entry) {
    setError('');
    setStarted(true);
    setLoading(true);
    const id = ++attempt.current;
    try {
      if (!audio.current) {
        const player = spatial ? new SpatialPlayer() : new StereoPlayer();
        audio.current = player;
        if (player instanceof SpatialPlayer) player.context.onstatechange = () => {
          if (player.context.state === 'interrupted') pauseAudio();
        };
      }
      const player = audio.current;
      player.setVolume(muted ? 0 : volume);
      if (active.current === sound.id && player.loaded) {
        await player.resume();
      } else {
        setPosition({ name: '', x: 0 });
        setTime(0);
        await player.select(sound, () => {
          if (id !== attempt.current) return;
          active.current = sound.id;
          setPlaying(true);
          setLoading(false);
        }, setTime, (name, x) => setPosition({ name, x }));
      }
      if (id === attempt.current) setPlaying(player.active);
    } catch {
      if (id === attempt.current) {
        const stillPlaying = active.current === sound.id && Boolean(audio.current?.active);
        if (!stillPlaying) audio.current?.pause();
        setPlaying(stillPlaying);
        setError(stillPlaying ? 'A recording layer is unavailable. The available ambience is still audible.' :
          'This environment could not load. Check your connection or try a previously played environment.');
      }
    } finally {
      if (id === attempt.current) setLoading(false);
    }
  }

  function choose(sound: Soundscape, updateRoute = true) {
    if (sound.id === entry.id) { setDialog(undefined); return; }
    setEntry(sound); setDialog(undefined); setError(''); setTime(0); setPosition({ name: '', x: 0 });
    if (updateRoute) onEnvironment(sound.id);
    window.speechSynthesis?.cancel();
    if (playing || loading) void play(sound);
  }

  return <main id="main-content" className={`sound-scene${dim ? ' sound-scene--dim' : ''}${started ? ' sound-scene--active' : ''}`}>
    <div className="sound-photography"><img src={asset(`soundscapes/${entry.id}-960.webp`)} srcSet={srcSet(`soundscapes/${entry.id}`, [960, 1920])}
      sizes="100vw" style={{ objectPosition: entry.photoPosition }} alt="" /></div>
    <div className="sound-shade" />
    {!started ? <div className="sound-intro">
      <p className="eyebrow"><span /> EYECON. / Listening</p><h1 tabIndex={-1}>Beyond <em>Sight.</em></h1>
      <p className="sound-tagline">Close your eyes. The world doesn’t disappear.</p>
      <p>Explore direction, distance and movement through recorded environments. Headphones help reveal the spatial details.</p>
      <div className="local-action-row"><button className="primary-button" type="button" onClick={() => void play()}><Headphones size={19} aria-hidden="true" /> Start experience</button>
        <button className="experience-button glass" type="button" onClick={() => setDialog('environments')}><Waves size={18} aria-hidden="true" /> Choose environment</button></div>
      <p className="sound-context">{entry.name} · {entry.place}</p>
    </div> : <div className="sound-active-content">
      <p className="eyebrow">{entry.place}</p><h1 tabIndex={-1}>{entry.name}</h1>
      {!spatial && <p className="sound-capability glass">Stereo recording · spatial cues unavailable in this browser</p>}
      {guided && <div className="sound-guidance glass">
        <p aria-live="polite">{cue}</p>
        {'speechSynthesis' in window && <button type="button" onClick={() => {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance(cue);
          const local = window.speechSynthesis.getVoices().find(voice => voice.localService && voice.lang.startsWith('en'));
          if (local) { utterance.voice = local; utterance.rate = .92; window.speechSynthesis.speak(utterance); }
          else setError('A local English narration voice is unavailable. The same guidance is shown on screen.');
        }}>Read cue aloud · device voice</button>}
      </div>}
      {visual && <div className="sound-map glass" aria-label="Authored sound source positions">
        <div className="sound-map-plane"><span className="sound-listener">You</span>
          {entry.accents.map((source, index) => <span key={source.name} className={position.name === source.name ? 'sound-map-source sound-map-source--active' : 'sound-map-source'}
            style={{ '--position': `${50 + (position.name === source.name ? position.x : source.x) * 9}%`,
              '--lane': index } as React.CSSProperties}>{source.name}</span>)}
        </div><p>Positions are arranged for this listening scene.</p>
      </div>}
    </div>}
    {started && <div className="sound-toolbar glass">
      <button type="button" aria-label="Exit Beyond Sight" onClick={onExit}><ArrowLeft aria-hidden="true" /></button>
      <button type="button" aria-label={playing || loading ? 'Pause sound' : 'Play sound'} onClick={() => playing || loading ? pauseAudio() : void play()}>
        {playing || loading ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}</button>
      <button type="button" aria-label="Choose environment" onClick={() => setDialog('environments')}><Waves aria-hidden="true" /></button>
      <button type="button" aria-label={muted ? 'Unmute audio' : 'Mute audio'} aria-pressed={muted} onClick={() => setMuted(!muted)}>
        {muted ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}</button>
      <label className="sound-volume"><span className="sr-only">Master volume</span><input type="range" min="0" max="1" step=".01" value={volume}
        onChange={event => setVolume(event.currentTarget.valueAsNumber)} /></label>
      {spatial && <button type="button" aria-label="Show sound sources" aria-pressed={visual} onClick={() => setVisual(!visual)}><Radar aria-hidden="true" /></button>}
      <button type="button" aria-label="Dim the interface" aria-pressed={dim} onClick={() => setDim(!dim)}><Moon aria-hidden="true" /></button>
      <button type="button" aria-label="Listening information" onClick={() => setDialog('info')}><BookOpen aria-hidden="true" /></button>
      <div className="sound-mode" role="group" aria-label="Listening mode">
        <button type="button" aria-pressed={!guided} onClick={() => { setGuided(false); window.speechSynthesis?.cancel(); }}>Pure immersion</button>
        <button type="button" aria-pressed={guided} onClick={() => setGuided(true)}>Guided</button>
      </div>
    </div>}
    {loading && <p className="sound-status glass" role="status">Opening recording…</p>}
    {error && <p className="sound-status glass" role="alert">{error}</p>}
    {dialog === 'environments' && <ExperienceDialog title="Choose an environment" sheet onClose={() => setDialog(undefined)}>
      <ul className="experience-perspectives sound-choices">{soundscapes.map(sound => <li key={sound.id}>
        <button className="perspective-row" type="button" aria-current={entry.id === sound.id ? 'true' : undefined} onClick={() => choose(sound)}>
          <img className="row-thumbnail" src={asset(`soundscapes/${sound.id}-960.webp`)} alt="" width="52" height="52" loading="lazy" />
          <span className="row-text"><strong>{sound.name}</strong><small>{sound.place}</small></span><ArrowUpRight size={15} aria-hidden="true" />
        </button>
      </li>)}</ul>
    </ExperienceDialog>}
    {dialog === 'info' && <ExperienceDialog title="About the listening scene" onClose={() => setDialog(undefined)}>
      <p>Recorded ambience plays alongside separately placed sounds. Headphones make the left, right and distance cues easier to hear. Position and motion are authored.</p>
      <p>Beyond Sight is an exploration of listening. Guided mode offers text cues and an optional local device voice. Individual hearing and lived experience vary.</p>
      <ul className="credit-list">
        <li><a href={`${import.meta.env.BASE_URL}credits/phase4-audio-india.txt`} target="_blank" rel="noreferrer">India recording credits</a></li>
        <li><a href={`${import.meta.env.BASE_URL}credits/phase4-audio-nature.txt`} target="_blank" rel="noreferrer">Nature recording and photo credits</a></li>
        <li><a href={`${import.meta.env.BASE_URL}credits/phase4-photos-india.txt`} target="_blank" rel="noreferrer">India photo credits</a></li>
      </ul>
    </ExperienceDialog>}
  </main>;
}
