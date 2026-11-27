import { createCanvas } from '../vision/canvas';
import { createGL } from '../vision/gl';
import type { Frame, Renderer } from '../vision/model';

export const localFrameScene: Frame['scene'] = { id: 'local', focalPoint: [.5, .5] };

export function openLocalRenderer(container?: HTMLElement, fallback = false, exportLimits?: { edge: number; pixels: number }, cameraOptions?: Parameters<typeof createGL>[2]) {
  let canvas = document.createElement('canvas');
  let renderer: Renderer | null = null;
  if (!fallback) {
    try { renderer = createGL(canvas, Boolean(exportLimits), cameraOptions); }
    catch { canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext(); }
  }
  const engine = renderer ? 'WebGL2' : 'Canvas 2D';
  if (!renderer) {
    canvas = document.createElement('canvas');
    renderer = createCanvas(canvas, exportLimits && { ...exportLimits, exact: true });
  }
  const active = renderer;
  canvas.setAttribute('aria-hidden', 'true');
  container?.append(canvas);
  return { canvas, renderer: active, engine, close() {
    active.dispose();
    canvas.remove();
    canvas.width = canvas.height = 0;
  } };
}
