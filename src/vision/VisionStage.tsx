import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { asset, sceneImageSizes, srcSet, type Scene } from '../library';
import { createCanvas } from './canvas';
import { createGL } from './gl';
import { isDepthEffect } from './phase3-model';
import type { Frame, Renderer } from './model';

type Engine = 'WebGL2' | 'Canvas 2D';
type StageStatus = { engine?: Engine; scene?: Scene['id']; failed?: 'photo' | 'depth' | 'renderer' };

export function VisionStage({ scene, frame, preload }: { scene: Scene; frame: Frame<Scene>; preload?: Scene }) {
  const host = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const depth = useRef<HTMLImageElement>(null);
  const frameRef = useRef(frame);
  const sync = useRef<(() => void) | undefined>(undefined);
  const preloaded = useRef(new Set<string>());
  const failedDepth = useRef<string | undefined>(undefined);
  const [status, setStatus] = useState<StageStatus>({});
  const depthFile = isDepthEffect(frame.effect) ? scene.depth?.file : undefined;

  useLayoutEffect(() => {
    frameRef.current = frame;
    sync.current?.();
  }, [frame]);

  useEffect(() => {
    if (!preload || status.scene !== scene.id || !status.engine || preloaded.current.has(preload.id)) return;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (connection?.saveData || connection?.effectiveType?.includes('2g')) return;
    const timer = window.setTimeout(() => {
      if (document.visibilityState !== 'visible') return;
      const next = new Image();
      next.fetchPriority = 'low';
      next.sizes = sceneImageSizes(preload);
      next.srcset = srcSet(preload.id, preload.widths);
      next.src = asset(`${preload.id}-${preload.widths[0]}.webp`);
      preloaded.current.add(preload.id);
    }, 650);
    return () => window.clearTimeout(timer);
  }, [preload, scene.id, status.engine, status.scene]);

  useEffect(() => {
    const element = host.current!;
    let renderer: Renderer | undefined;
    let canvas: HTMLCanvasElement | undefined;
    let engine: Engine = 'WebGL2';
    let textureUrl = '';
    let auxiliaryUrl = '';
    let pendingFrame = 0;
    let drawnFrame = 0;
    let displayedScene: Scene['id'] | undefined;
    let depthWarning = false;
    let preparation: { url: string; ready: boolean; bitmap?: ImageBitmap } | undefined;

    const clearPreparation = () => {
      preparation?.bitmap?.close();
      preparation = undefined;
    };

    const preparePhoto = (source: HTMLImageElement, url: string) => {
      if (preparation?.url === url) return preparation.ready;
      clearPreparation();
      const job: NonNullable<typeof preparation> = { url, ready: false };
      preparation = job;
      void (async () => {
        try {
          await source.decode();
          if (preparation !== job || source.currentSrc !== url) return;
          if (engine === 'WebGL2' && typeof createImageBitmap === 'function') {
            const bitmap = await createImageBitmap(source, { premultiplyAlpha: 'none' });
            if (preparation !== job || source.currentSrc !== url) { bitmap.close(); return; }
            job.bitmap = bitmap;
          }
        } catch {
          // The decoded HTML image remains the upload source when ImageBitmap is unavailable.
        } finally {
          if (preparation === job) { job.ready = true; schedule(); }
        }
      })();
      return false;
    };

    const discardRenderer = () => {
      canvas?.removeEventListener('webglcontextlost', onContextLost);
      renderer?.dispose();
      canvas?.remove();
      renderer = undefined;
    };

    const replaceRenderer = (fallback: boolean) => {
      discardRenderer();
      canvas = document.createElement('canvas');
      if (!fallback) {
        try { renderer = createGL(canvas) ?? undefined; }
        catch { renderer = undefined; }
      }
      if (!renderer) {
        canvas = document.createElement('canvas');
        renderer = createCanvas(canvas);
        engine = 'Canvas 2D';
      }
      canvas.setAttribute('aria-hidden', 'true');
      canvas.addEventListener('webglcontextlost', onContextLost);
      element.append(canvas);
      textureUrl = '';
      auxiliaryUrl = '';
      displayedScene = undefined;
      depthWarning = false;
      setStatus({});
    };

    const paint = () => {
      pendingFrame = 0;
      const current = frameRef.current;
      const source = image.current;
      if (!source?.complete || !source.naturalWidth || !source.currentSrc.includes(`/media/${current.scene.id}-`)) return;
      const url = source.currentSrc;
      const { clientWidth: width, clientHeight: height } = element;
      if (!width || !height) return;
      const depthNeeded = isDepthEffect(current.effect) && current.scene.depth?.file;
      const depthSource = depth.current;
      const depthMissing = Boolean(depthNeeded && failedDepth.current === depthNeeded);
      if (depthNeeded && !depthMissing && (!depthSource?.complete || !depthSource.naturalWidth)) return;

      try {
        if (!renderer) replaceRenderer(false);
        let cached = false;
        if (url !== textureUrl) {
          cached = renderer!.useCachedImage?.(source) ?? false;
          if (!cached && !preparePhoto(source, url)) return;
        }
        const aux = depthNeeded && !depthMissing && depthSource ? depthSource : undefined;
        const nextAux = aux?.currentSrc ?? '';
        const upload = () => {
          if (url !== textureUrl) {
            if (!cached) renderer!.useImage(source, preparation?.bitmap);
            textureUrl = url;
            clearPreparation();
          }
          if (nextAux !== auxiliaryUrl) { renderer!.useDepth(aux); auxiliaryUrl = nextAux; }
        };
        try { upload(); } catch (error) {
          if (engine === 'Canvas 2D') throw error;
          replaceRenderer(true);
          cached = false;
          upload();
        }
        const ratio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(4_800_000 / (width * height)));
        renderer!.draw(current, width, height, ratio);
        canvas!.dataset.frame = String(++drawnFrame);
        canvas!.dataset.effect = current.effect;
        canvas!.dataset.parameter = String(current.parameter);
        if (current.scene.id !== displayedScene || depthMissing !== depthWarning) {
          displayedScene = current.scene.id;
          depthWarning = depthMissing;
          setStatus({ engine, scene: displayedScene, failed: depthMissing ? 'depth' : undefined });
        }
      } catch {
        clearPreparation();
        discardRenderer();
        setStatus({ scene: current.scene.id, failed: 'renderer' });
      }
    };

    const schedule = () => { if (!pendingFrame) pendingFrame = requestAnimationFrame(paint); };

    function onContextLost(event: Event) {
      event.preventDefault();
      try { replaceRenderer(true); schedule(); }
      catch { setStatus({ scene: frameRef.current.scene.id, failed: 'renderer' }); }
    }

    const observer = new ResizeObserver(schedule);
    observer.observe(element);
    sync.current = schedule;
    schedule();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(pendingFrame);
      clearPreparation();
      discardRenderer();
      sync.current = undefined;
    };
  }, []);

  const current = status.scene === scene.id ? status : {};
  return (
    <div className="vision-stage" ref={host} data-engine={current.engine} data-ready-scene={current.engine ? scene.id : undefined}>
      <img ref={image} className="vision-image" alt={scene.alt} sizes={sceneImageSizes(scene)}
        style={{ objectPosition: scene.focalPoint.map(value => `${value * 100}%`).join(' ') }}
        src={asset(`${scene.id}-${scene.widths[0]}.webp`)} srcSet={srcSet(scene.id, scene.widths)} fetchPriority="high"
        onLoad={() => sync.current?.()} onError={() => setStatus({ scene: scene.id, failed: 'photo' })} />
      {depthFile && <img key={depthFile} ref={depth} src={asset(depthFile)} alt="" hidden
        onLoad={() => { failedDepth.current = undefined; sync.current?.(); }}
        onError={() => { failedDepth.current = depthFile; sync.current?.(); }} />}
      {current.failed && <p className="media-error glass" role="status">{current.failed === 'photo'
        ? 'The scene photograph could not be loaded.' : current.failed === 'depth'
          ? 'Measured depth is unavailable. The original photograph is shown.'
          : 'The visual renderer is unavailable. The original photograph is shown.'}</p>}
    </div>
  );
}
