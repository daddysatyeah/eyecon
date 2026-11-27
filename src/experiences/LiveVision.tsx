import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight, BookOpen, Camera, Copy, Eye, FlipHorizontal2, Maximize, Minimize, Scan, Settings2, SlidersHorizontal, SplitSquareHorizontal } from 'lucide-react';
import qrcode from 'qrcode-generator';
import { asset } from '../library';
import { useMedia } from '../useMedia';
import type { Frame } from '../vision/model';
import { livePerspectives, studioCompatibility } from './compatibility';
import { ExperienceDialog, LocalDivider, ModelAdjustment, PerspectiveNotes, PerspectiveRow } from './ExperienceControls';
import { localFrameScene, openLocalRenderer } from './local-renderer';
import { liveConnectionUrl } from './routes';

type Facing = 'environment' | 'user';
type Resolution = 'auto' | '720' | '1080';
type Rate = 'auto' | '30' | '60';
type CameraState = 'idle' | 'requesting' | 'running' | 'interrupted' | 'error';
type LabMode = 'native' | 'minimal' | 'full' | 'direct' | 'quiet' | 'bare' | 'canvas' | 'optimized';
type Metrics = { fps: number; width: number; height: number; engine: string; input: MediaTrackSettings;
  diagnostics?: string };

function videoConstraints(resolution: Resolution, rate: Rate, edge = resolution === '1080' ? 1920 : 1280): MediaTrackConstraints {
  return { width: { ideal: edge }, height: { ideal: Math.round(edge * 9 / 16) },
    frameRate: { ideal: rate === '60' ? 60 : 30, max: 60 } };
}

export function cameraMessage(error: unknown) {
  const name = error instanceof Error ? error.name : '';
  if (name === 'NotAllowedError' || name === 'SecurityError') return 'Camera permission is unavailable. Allow Camera for EYECON in browser settings, then try again.';
  if (name === 'NotFoundError' || name === 'OverconstrainedError') return 'This camera could not be found. Try the other camera or check your device settings.';
  if (name === 'NotReadableError' || name === 'AbortError') return 'The camera could be busy. Close other apps or browser tabs using it, then try again.';
  return 'The camera could not start. Reopen this page in your browser and try again.';
}

function CameraConnection() {
  const target = liveConnectionUrl();
  const [notice, setNotice] = useState('');
  let symbol: { size: number; path: string } | undefined;
  if (target) {
    const code = qrcode(0, 'M');
    code.addData(target);
    code.make();
    const count = code.getModuleCount();
    const squares = [];
    for (let row = 0; row < count; row++) {
      for (let column = 0; column < count; column++) {
        if (code.isDark(row, column)) squares.push(`M${column + 4} ${row + 4}h1v1h-1z`);
      }
    }
    symbol = { size: count + 8, path: squares.join('') };
  }
  return <main id="main-content" className="connection-scene">
    <div className="connection-content">
      <p className="eyebrow"><span /> EYECON.</p>
      <h1 tabIndex={-1}>Live <em>Vision.</em></h1>
      <p>See the world through your phone’s camera. Open Live Vision on your phone and tap <strong>Start camera</strong>. No app installation required.</p>
      {symbol && target ? <div className="connection-actions">
        <svg viewBox={`0 0 ${symbol.size} ${symbol.size}`} role="img" aria-label="QR code for the mobile Live Vision link" shapeRendering="crispEdges">
          <rect width={symbol.size} height={symbol.size} fill="white" /><path d={symbol.path} />
        </svg>
        <div><button className="primary-button" type="button" onClick={async () => {
          try { await navigator.clipboard.writeText(target); setNotice('Mobile link copied.'); }
          catch { setNotice('Select and copy the mobile link below.'); }
        }}><Copy size={16} aria-hidden="true" /> Copy mobile link</button><a className="connection-link" href={target}>{target}</a></div>
      </div> : <div className="connection-local">
        <h2>Local preview</h2>
        <p>For a phone connection, serve this build over trusted HTTPS on a network address your phone can reach. Open the same site on the phone and choose Live.</p>
      </div>}
      <p className="connection-mirror">Live Mirror is unavailable. Cross-device pairing needs verified signalling and device testing.</p>
      <span className="sr-only" role="status">{notice}</span>
    </div>
    <div className="phone-preview" aria-hidden="true"><img src={asset('scarlet-gilia-1280.webp')} alt="" />
      <span className="phone-aperture" /><span className="phone-preview-name">Live Vision</span><span className="phone-shutter" /></div>
  </main>;
}

export function LiveVision(props: { onExit: () => void; onCapture: (image: Blob) => void }) {
  const phone = useMedia('(pointer: coarse) and ((max-width: 900px) or (max-height: 650px))');
  return phone ? <MobileCamera {...props} /> : <CameraConnection />;
}

function MobileCamera({ onExit, onCapture }: { onExit: () => void; onCapture: (image: Blob) => void }) {
  const labPage = /\/camera-lab(?:-optimized)?\.html$/.test(location.pathname);
  const requestedDiagnostic = new URLSearchParams(location.search).get('camera-check');
  const [labMode, setLabMode] = useState<LabMode>(requestedDiagnostic === 'canvas' || requestedDiagnostic === 'direct' ? requestedDiagnostic : 'full');
  const diagnosticMode = labPage || Boolean(requestedDiagnostic);
  const mode = diagnosticMode ? labMode : 'full';
  const native = mode === 'native';
  const build = document.querySelector<HTMLScriptElement>('script[type="module"][src*="/assets/"]')?.src.split('/').pop() ?? 'development';
  const [cameraState, setCameraState] = useState<CameraState>('idle');
  const [facing, setFacing] = useState<Facing>('environment');
  const [resolution, setResolution] = useState<Resolution>('auto');
  const [rate, setRate] = useState<Rate>('auto');
  const [index, setIndex] = useState(0);
  const [parameter, setParameter] = useState(0);
  const [comparison, setComparison] = useState(false);
  const [split, setSplit] = useState(50);
  const [hold, setHold] = useState(false);
  const [dialog, setDialog] = useState<'perspective' | 'quality' | 'science'>();
  const qualityOpen = useRef(false);
  qualityOpen.current = dialog === 'quality';
  const [message, setMessage] = useState('');
  const [metrics, setMetrics] = useState<Metrics>();
  const latestMetrics = useRef<Metrics | undefined>(undefined);
  const [capturePending, setCapturePending] = useState(false);
  const [source, setSource] = useState<MediaStream>();
  const [fullscreen, setFullscreen] = useState(Boolean(document.fullscreenElement));
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const stream = useRef<MediaStream | undefined>(undefined);
  const releaseEvents = useRef<(() => void) | undefined>(undefined);
  const sequence = useRef(0);
  const item = livePerspectives[index];
  const settings = useRef({ rate, resolution });
  const frame = useRef<Frame>({ effect: 'reference', parameter: 0, comparison: 'single', split: .5, reveal: false, scene: localFrameScene });
  settings.current = { rate, resolution };
  frame.current = { effect: item.effect, parameter, comparison: comparison ? 'split' : 'single', split: split / 100, reveal: hold, scene: localFrameScene };

  function stop() {
    sequence.current++;
    releaseEvents.current?.();
    releaseEvents.current = undefined;
    stream.current?.getTracks().forEach(track => track.stop());
    stream.current = undefined;
    if (video.current) {
      video.current.pause();
      video.current.srcObject = null;
    }
  }

  useEffect(() => {
    const interrupt = () => {
      stop();
      setSource(undefined);
      setMetrics(undefined);
      setCapturePending(false);
      setCameraState(previous => previous === 'idle' || previous === 'error' ? previous : 'interrupted');
    };
    const background = () => { if (document.hidden) interrupt(); };
    document.addEventListener('visibilitychange', background);
    const updateFullscreen = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', updateFullscreen);
    window.addEventListener('pagehide', interrupt);
    return () => {
      document.removeEventListener('visibilitychange', background);
      document.removeEventListener('fullscreenchange', updateFullscreen);
      window.removeEventListener('pagehide', interrupt);
      stop();
    };
  }, []);

  async function start(target = facing) {
    stop();
    setSource(undefined);
    setMetrics(undefined);
    latestMetrics.current = undefined;
    setCapturePending(false);
    setMessage('');
    setFacing(target);
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      setCameraState('error');
      setMessage(!window.isSecureContext ? 'Open EYECON over trusted HTTPS to use the camera.' : 'This browser does not expose a camera to EYECON. Open the page directly in a current mobile browser.');
      return;
    }
    const request = sequence.current;
    setCameraState('requesting');
    try {
      const media = await navigator.mediaDevices.getUserMedia({ audio: false, video: {
        ...videoConstraints(resolution, rate), facingMode: { ideal: target },
      } });
      if (request !== sequence.current || document.hidden || !video.current) {
        media.getTracks().forEach(track => track.stop());
        return;
      }
      const track = media.getVideoTracks()[0];
      if (!track) {
        media.getTracks().forEach(item => item.stop());
        throw new DOMException('Camera has no video track', 'NotFoundError');
      }
      const actual = track.getSettings().facingMode;
      setFacing(actual === 'user' || actual === 'environment' ? actual : target);
      if (actual && actual !== target) setMessage('The device kept its available camera.');
      stream.current = media;
      const ended = () => {
        stop(); setSource(undefined); setMetrics(undefined); setCameraState('interrupted');
      };
      const muted = () => { setCameraState('interrupted'); setMetrics(undefined); };
      const unmuted = () => { if (stream.current === media && !document.hidden) setCameraState('running'); };
      track.addEventListener('ended', ended);
      track.addEventListener('mute', muted);
      track.addEventListener('unmute', unmuted);
      releaseEvents.current = () => {
        track.removeEventListener('ended', ended);
        track.removeEventListener('mute', muted);
        track.removeEventListener('unmute', unmuted);
      };
      video.current.srcObject = media;
      await video.current.play();
      if (request !== sequence.current) return;
      setSource(media);
      setCameraState(track.muted ? 'interrupted' : 'running');
    } catch (error) {
      if (request !== sequence.current) return;
      stop();
      setMessage(cameraMessage(error));
      setCameraState('error');
    }
  }

  useEffect(() => {
    const element = video.current;
    const host = stage.current;
    if (!source || !element || !host || cameraState !== 'running') return;
    let pipeline = native ? undefined : openLocalRenderer(host, mode === 'canvas', undefined,
      { redefineTexture: mode === 'direct', previewOnly: mode === 'minimal', specialize: mode === 'optimized' });
    let callback = 0;
    let watchdog = 0;
    const videoCallback = typeof element.requestVideoFrameCallback === 'function';
    let active = true;
    let nextFrameAt = -Infinity;
    let lastMediaTime = -1;
    let lastCallbackMediaTime = -1;
    let scheduler = 'video callback';
    let sample = performance.now();
    let lastVideoFrameAt = sample;
    let lastCounterAdvance = sample;
    let rendered = 0;
    let callbacks = 0;
    let animationFrames = 0;
    let peakAnimationGap = 0;
    let lastAnimationFrame = 0;
    let presented = 0;
    let submittedUpload = 0;
    let submittedDraw = 0;
    let peakUpload = 0;
    let engineFailures = 0;
    const gl = labPage && pipeline?.engine === 'WebGL2' ? pipeline.canvas.getContext('webgl2') : null;
    const timer = gl?.getExtension('EXT_disjoint_timer_query_webgl2');
    let gpuQuery: WebGLQuery | null = null;
    let gpuDrawMs: number | undefined;
    let adaptive = 1;
    let captureEdge = 1280;
    let policy = '';
    let slowSamples = 0;
    let width = host.clientWidth;
    let height = host.clientHeight;
    const resize = new ResizeObserver(() => { width = host.clientWidth; height = host.clientHeight; });
    resize.observe(host);
    const changeEngine = () => {
      if (pipeline?.engine !== 'WebGL2') return;
      engineFailures++;
      if (gpuQuery) gl?.deleteQuery(gpuQuery);
      gpuQuery = null;
      gpuDrawMs = undefined;
      pipeline.canvas.removeEventListener('webglcontextlost', changeEngine);
      pipeline.close();
      pipeline = openLocalRenderer(host, true);
    };
    pipeline?.canvas.addEventListener('webglcontextlost', changeEngine, { once: true });
    const track = source.getVideoTracks()[0];
    let camera = track.getSettings();
    let decodedFrames = element.getVideoPlaybackQuality?.().totalVideoFrames ?? 0;
    let presentedAtSample: number | undefined;
    let decodedAtSample = decodedFrames;
    function onVideoFrame(now: number, data: VideoFrameCallbackMetadata) {
      if (!active) return;
      callback = element!.requestVideoFrameCallback(onVideoFrame);
      callbacks++;
      presented = data.presentedFrames;
      presentedAtSample ??= presented - 1;
      if (data.mediaTime === lastCallbackMediaTime) return;
      lastCallbackMediaTime = data.mediaTime;
      const healthy = scheduler === 'video callback' || now - lastVideoFrameAt < 120;
      lastVideoFrameAt = now;
      if (healthy && !native) draw(data.mediaTime, 'video callback');
    }

    function pollVideo(now: number) {
      if (!active) return;
      watchdog = requestAnimationFrame(pollVideo);
      if (diagnosticMode) {
        animationFrames++;
        if (lastAnimationFrame) peakAnimationGap = Math.max(peakAnimationGap, now - lastAnimationFrame);
        lastAnimationFrame = now;
      }
      if (native) return;
      if (videoCallback && scheduler === 'video callback' && now - lastVideoFrameAt < 250) return;
      const count = element!.getVideoPlaybackQuality?.().totalVideoFrames ?? 0;
      const advanced = count > decodedFrames;
      decodedFrames = count;
      if (advanced) lastCounterAdvance = now;
      if (advanced || now - lastCounterAdvance >= 180) {
        draw(element!.currentTime, advanced ? 'playback counter' : 'media clock');
      }
    }

    function draw(mediaTime: number, clock: string) {
      if (!pipeline) return;
      const { rate, resolution } = settings.current;
      const requested = rate === '60' ? 60 : 30;
      const renderLimit = pipeline.engine === 'Canvas 2D' ? Math.min(30, requested) : requested;
      const limit = clock === 'media clock' ? Math.min(renderLimit, camera.frameRate || renderLimit) : renderLimit;
      const nextPolicy = `${rate}:${resolution}`;
      if (policy !== nextPolicy) {
        policy = nextPolicy; adaptive = 1; captureEdge = 1280; slowSamples = 0; nextFrameAt = -Infinity;
        camera = track.getSettings();
      }
      // At the requested cadence, every newly delivered camera frame is eligible.
      // Faster sources use a media-clock deadline so callback jitter cannot compound.
      if (clock !== scheduler) {
        scheduler = clock;
        nextFrameAt = Number.isFinite(nextFrameAt) ? mediaTime + 1 / limit : -Infinity;
      }
      const nativeCadence = clock === 'video callback' && camera.frameRate != null && camera.frameRate <= limit;
      const due = nativeCadence || mediaTime + .003 >= nextFrameAt;
      if (!document.hidden && width && height && !element!.paused && !track.muted && element!.readyState >= 2 &&
          mediaTime !== lastMediaTime && due) {
        try {
          const edge = pipeline.engine === 'Canvas 2D' ? 520 : resolution === '1080' ? 1920 : 1280;
          const scale = Math.min(window.devicePixelRatio || 1, edge * adaptive / Math.max(width, height));
          const uploadStart = diagnosticMode ? performance.now() : 0;
          pipeline.renderer.useVideo(element!);
          const drawStart = diagnosticMode ? performance.now() : 0;
          const measureGPU = gl && timer && pipeline.engine === 'WebGL2' && !gpuQuery && rendered === 0;
          if (measureGPU) {
            gpuQuery = gl.createQuery();
            if (gpuQuery) gl.beginQuery(timer.TIME_ELAPSED_EXT, gpuQuery);
          }
          try { pipeline.renderer.draw(frame.current, width, height, scale); }
          finally { if (measureGPU && gpuQuery) gl.endQuery(timer.TIME_ELAPSED_EXT); }
          if (diagnosticMode) {
            const upload = drawStart - uploadStart;
            submittedUpload += upload;
            peakUpload = Math.max(peakUpload, upload);
            submittedDraw += performance.now() - drawStart;
          }
          const period = 1 / limit;
          const next = nextFrameAt + period;
          nextFrameAt = next < mediaTime - period ? mediaTime + period : next;
          lastMediaTime = mediaTime;
          rendered++;
        } catch {
          if (pipeline.engine === 'WebGL2') changeEngine();
          else {
            active = false;
            stop(); setSource(undefined); setCameraState('error'); setMessage('Rendering stopped. Try again at a lower resolution.');
            return;
          }
        }
      }
    }

    const metricsTimer = window.setInterval(() => {
      if (active) {
        const now = performance.now();
        const fps = Math.round(rendered * 1000 / (now - sample));
        camera = track.getSettings();
        const { width: inputWidth, height: inputHeight, frameRate } = camera;
        const { rate, resolution } = settings.current;
        const requested = rate === '60' ? 60 : 30;
        const limit = pipeline?.engine === 'Canvas 2D' ? Math.min(30, requested) : requested;
        const playbackCount = element.getVideoPlaybackQuality?.().totalVideoFrames ?? 0;
        if (gl && timer && gpuQuery) {
          if (gl.getParameter(timer.GPU_DISJOINT_EXT)) {
            gl.deleteQuery(gpuQuery); gpuQuery = null; gpuDrawMs = undefined;
          } else if (gl.getQueryParameter(gpuQuery, gl.QUERY_RESULT_AVAILABLE)) {
            gpuDrawMs = gl.getQueryParameter(gpuQuery, gl.QUERY_RESULT) / 1e6;
            gl.deleteQuery(gpuQuery); gpuQuery = null;
          }
        }
        const perSecond = (count: number) => Math.round(count * 1000 / (now - sample));
        const snapshot = { fps, width: pipeline?.canvas.width ?? element.videoWidth, height: pipeline?.canvas.height ?? element.videoHeight,
          engine: pipeline?.engine ?? 'Native video',
          input: { width: inputWidth, height: inputHeight, frameRate },
          diagnostics: diagnosticMode ? [
            `${mode} · ${native ? 'native playback' : scheduler} · ${perSecond(callbacks)} callbacks/s · ${perSecond(Math.max(0, presented - (presentedAtSample ?? presented)))} presented/s · ${perSecond(Math.max(0, playbackCount - decodedAtSample))} playback frames/s`,
            `Video ${element.videoWidth} × ${element.videoHeight} · ready ${element.readyState} · ${element.paused ? 'paused' : track.muted ? 'muted' : 'playing'}`,
            `${perSecond(animationFrames)} animation callbacks/s · max gap ${peakAnimationGap.toFixed(1)} ms`,
            ...(native ? [] : [`${pipeline?.engine === 'Canvas 2D' ? 'Canvas source' : mode === 'direct' ? 'texImage2D' : 'texSubImage2D'} ${(submittedUpload / Math.max(1, rendered)).toFixed(1)} ms avg / ${peakUpload.toFixed(1)} ms peak · draw call ${(submittedDraw / Math.max(1, rendered)).toFixed(1)} ms avg · GPU fallbacks ${engineFailures}`]),
            ...(labPage && pipeline?.engine === 'WebGL2' ? [`GPU draw sample ${gpuDrawMs != null ? `${gpuDrawMs.toFixed(2)} ms` : timer ? 'pending' : 'unavailable'}`] : []),
          ].join(' | ') : undefined };
        latestMetrics.current = snapshot;
        if (mode !== 'quiet' && mode !== 'bare' && (!labPage || !qualityOpen.current)) setMetrics(snapshot);
        const adaptiveTarget = Math.min(limit, camera.frameRate || limit);
        if (!labPage && (resolution === 'auto' || rate === 'auto')) {
          slowSamples = fps < adaptiveTarget * .76 ? slowSamples + 1 : 0;
          if (slowSamples >= 2) {
            adaptive = Math.max(.44, adaptive * .77);
            slowSamples = 0;
            if (resolution === 'auto' && captureEdge > 640) {
              captureEdge -= 320;
              // Lower source size as well, since uploading a full-size frame can dominate the draw.
              if (Math.max(camera.width ?? 0, camera.height ?? 0) > captureEdge) {
                void track.applyConstraints?.(videoConstraints(resolution, rate, captureEdge)).catch(() => {});
              }
            }
          }
        }
        sample = now; rendered = 0; callbacks = 0;
        animationFrames = 0; peakAnimationGap = 0;
        submittedUpload = 0; submittedDraw = 0; peakUpload = 0;
        if (presentedAtSample != null) presentedAtSample = presented;
        decodedAtSample = playbackCount;
      }
    }, 1000);
    if (videoCallback) callback = element.requestVideoFrameCallback(onVideoFrame);
    watchdog = requestAnimationFrame(pollVideo);
    return () => {
      active = false;
      resize.disconnect();
      clearInterval(metricsTimer);
      cancelAnimationFrame(watchdog);
      if (videoCallback) element.cancelVideoFrameCallback(callback);
      if (gpuQuery) gl?.deleteQuery(gpuQuery);
      pipeline?.canvas.removeEventListener('webglcontextlost', changeEngine);
      pipeline?.close();
    };
  }, [cameraState, diagnosticMode, labPage, mode, native, source]);

  function requestQuality(nextResolution: Resolution, nextRate: Rate) {
    source?.getVideoTracks()[0].applyConstraints?.(videoConstraints(nextResolution, nextRate))
      .catch(() => setMessage('The device kept its current camera settings.'));
  }

  async function capture() {
    const element = video.current;
    if (!element || element.readyState < 2 || !element.videoWidth || capturePending) return;
    const request = sequence.current;
    setCapturePending(true);
    const original = document.createElement('canvas');
    try {
      original.width = element.videoWidth;
      original.height = element.videoHeight;
      original.getContext('2d')!.drawImage(element, 0, 0, original.width, original.height);
      const blob = await new Promise<Blob | null>(resolve => original.toBlob(resolve, 'image/png'));
      if (blob && request === sequence.current) onCapture(blob);
      else if (request === sequence.current) setMessage('The frame could not be saved. Try capturing again.');
    } catch {
      if (request === sequence.current) setMessage('The frame could not be read. Try capturing again.');
    } finally {
      original.width = original.height = 0;
      if (request === sequence.current) setCapturePending(false);
    }
  }

  const running = cameraState === 'running';
  return <main id="main-content" className="live-camera" data-camera-lab-mode={labPage ? mode : undefined} ref={root}>
    <video className="camera-source" ref={video} muted playsInline autoPlay aria-hidden="true" />
    <div ref={stage} className="local-camera-stage" role="img" aria-label="Local camera preview" aria-hidden={!running} data-engine={metrics?.engine} />
    {running && <div className="camera-shade" />}
    <header className="live-header">
      <button className="icon-button glass" type="button" aria-label="Exit Live Vision" onClick={onExit}><ArrowLeft aria-hidden="true" /></button>
      <h1 tabIndex={-1}>Live Vision</h1>
      <div className="live-header-tools">
        <button className="icon-button glass" type="button" aria-label={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'} onClick={async () => {
          try {
            if (document.fullscreenElement) await document.exitFullscreen();
            else if (root.current?.requestFullscreen && document.fullscreenEnabled) await root.current.requestFullscreen();
            else setMessage('Browser fullscreen is unavailable. The camera fills the browser viewport.');
          } catch { setMessage('Browser fullscreen is unavailable. The camera fills the browser viewport.'); }
        }}>{fullscreen ? <Minimize aria-hidden="true" /> : <Maximize aria-hidden="true" />}</button>
        <button className="icon-button glass" type="button" aria-label="Camera quality" onClick={() => {
          if (labPage) setMetrics(latestMetrics.current);
          setDialog('quality');
        }}><Settings2 aria-hidden="true" /></button>
      </div>
    </header>
    {!running && <div className="camera-welcome">
      <p className="eyebrow">EYECON. / Camera</p>
      <h2>{cameraState === 'interrupted' ? 'Camera paused.' : cameraState === 'requesting' ? 'Waiting for permission.' : 'Your view, reimagined.'}</h2>
      <p role={cameraState === 'error' ? 'alert' : undefined}>{message || (cameraState === 'interrupted' ? 'Resume when you are ready. EYECON pauses when you leave the page.' : 'Try a perspective on a live camera feed. Camera frames are processed locally.')}</p>
      <button type="button" className="primary-button" disabled={cameraState === 'requesting'} onClick={() => void start()}><Camera size={19} aria-hidden="true" /> {cameraState === 'interrupted' ? 'Resume camera' : cameraState === 'error' ? 'Try camera again' : 'Start camera'}</button>
      <p className="camera-safety">Use while stationary, away from traffic and hazards.</p>
    </div>}
    {running && <>
      {!native && <output className="live-rate glass" aria-label="Measured rendering rate" aria-live="off">{metrics?.fps == null ? 'Measuring FPS' : `${metrics.fps} rendered FPS`}</output>}
      {comparison && <LocalDivider value={split} onChange={setSplit} />}
      <div className="live-bottom">
        {message && <p className="live-status glass" role="status">{message}</p>}
        <div className="live-model glass">
          <button type="button" onClick={() => setDialog('perspective')}><SlidersHorizontal size={18} aria-hidden="true" />{item.name}</button>
          <button type="button" aria-label="Perspective information" onClick={() => setDialog('science')}><BookOpen size={18} aria-hidden="true" /></button>
        </div>
        <div className="live-control-row">
          <button className="icon-button glass" type="button" aria-label="Hold to reveal original" onPointerDown={event => {
            event.currentTarget.setPointerCapture(event.pointerId); setHold(true);
          }} onPointerUp={() => setHold(false)} onPointerCancel={() => setHold(false)} onLostPointerCapture={() => setHold(false)}
            onBlur={() => setHold(false)} onKeyDown={event => { if (event.key === ' ' || event.key === 'Enter') setHold(true); }}
            onKeyUp={event => { if (event.key === ' ' || event.key === 'Enter') setHold(false); }}><Eye aria-hidden="true" /></button>
          <button className="icon-button glass" type="button" aria-label="Swipe comparison" aria-pressed={comparison} onClick={() => setComparison(!comparison)}>
            {comparison ? <SplitSquareHorizontal aria-hidden="true" /> : <Scan aria-hidden="true" />}</button>
          <button className="capture-shutter" type="button" aria-label="Capture original and open in Studio" disabled={capturePending} onClick={() => void capture()}><Camera aria-hidden="true" /></button>
          <button className="icon-button glass" type="button" aria-label="Switch camera" onClick={() => void start(facing === 'environment' ? 'user' : 'environment')}><FlipHorizontal2 aria-hidden="true" /></button>
        </div>
      </div>
    </>}
    {dialog === 'perspective' && <ExperienceDialog title="Camera perspectives" sheet onClose={() => setDialog(undefined)}>
      <ul className="experience-perspectives">{livePerspectives.map((entry, position) => <li key={entry.id}><PerspectiveRow item={entry} current={position === index} onSelect={() => {
        setIndex(position); setParameter(entry.adjustment?.initial ?? 0);
      }} /></li>)}</ul>
      {item.adjustment && <ModelAdjustment adjustment={item.adjustment} value={parameter} onChange={setParameter} />}
      <p className="camera-depth-note">Myopia and hyperopia need reliable, registered distance data. <a href="#vision/myopia">Myopia in Explore</a> <a href="#vision/hyperopia">Hyperopia in Explore</a></p>
      <button type="button" className="primary-button" onClick={() => setDialog(undefined)}>Back to camera <ArrowUpRight size={16} aria-hidden="true" /></button>
    </ExperienceDialog>}
    {dialog === 'science' && <ExperienceDialog title={item.name} onClose={() => setDialog(undefined)}><PerspectiveNotes perspective={item} note={studioCompatibility(item).note} /></ExperienceDialog>}
    {dialog === 'quality' && <ExperienceDialog title="Camera quality" sheet onClose={() => setDialog(undefined)}>
      {diagnosticMode && <p>Build {build}</p>}
      {labPage && <div className="local-form-row"><label htmlFor="camera-lab-mode">Test pipeline</label><select id="camera-lab-mode" value={mode} onChange={event => {
        setLabMode(event.currentTarget.value as LabMode);
        latestMetrics.current = undefined; setMetrics(undefined);
      }}><option value="native">Native video</option><option value="minimal">Minimal WebGL2</option><option value="full">Full WebGL2</option><option value="direct">Full WebGL2, direct upload</option><option value="quiet">Full WebGL2, no metrics updates</option><option value="bare">Full WebGL2, less compositing</option><option value="canvas">Canvas 2D</option><option value="optimized">Per-perspective WebGL2</option></select></div>}
      <div className="local-form-row"><label htmlFor="resolution">Resolution target</label><select id="resolution" value={resolution} onChange={event => {
        const value = event.currentTarget.value as Resolution;
        setResolution(value);
        requestQuality(value, rate);
      }}><option value="auto">Auto</option><option value="720">720p</option><option value="1080">1080p</option></select></div>
      <div className="local-form-row"><label htmlFor="camera-rate">Frame rate target</label><select id="camera-rate" value={rate} onChange={event => {
        const value = event.currentTarget.value as Rate;
        setRate(value);
        requestQuality(resolution, value);
      }}><option value="auto">Auto</option><option value="30">30 FPS</option><option value="60">60 FPS</option></select></div>
      <p>{metrics ? `${metrics.engine} · ${metrics.width} × ${metrics.height} rendered` : 'Device capability and available light affect the delivered resolution and cadence.'}</p>
      {metrics?.input.width && metrics.input.height && <p>Camera reports {metrics.input.width} × {metrics.input.height}{metrics.input.frameRate ? ` · ${Math.round(metrics.input.frameRate)} FPS` : ''}</p>}
      {diagnosticMode && <p>{metrics ? `${native ? '' : `${metrics.fps} render submissions/s | `}${metrics.diagnostics}` : 'Camera diagnostics will appear after capture starts.'}</p>}
      <p className="camera-safety">Use while stationary, away from traffic and hazards.</p>
    </ExperienceDialog>}
  </main>;
}
