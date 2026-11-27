import { useEffect, useRef, useState, type DragEvent } from 'react';
import { BookOpen, Camera, Columns2, Download, Eye, ImagePlus, RotateCcw, Scan, Share2, SlidersHorizontal, SplitSquareHorizontal, Trash2, Upload, X } from 'lucide-react';
import { asset, categories, perspectives } from '../library';
import type { CategoryId, Perspective } from '../perspective-types';
import { useMedia } from '../useMedia';
import type { Comparison, Frame } from '../vision/model';
import { canApply, compatibilityLabels, studioCompatibility } from './compatibility';
import { ExperienceDialog, LocalDivider, ModelAdjustment, PerspectiveNotes, PerspectiveRow } from './ExperienceControls';
import { localFrameScene, openLocalRenderer } from './local-renderer';
import { exportPhoto, readPhoto, studioFileAccept, studioFormatList, type ExportStyle, type FileStyle, type StudioPhoto } from './studio-image';

function PhotoCanvas({ photo, frame, split, onSplit }: { photo: StudioPhoto; frame: Frame; split: number; onSplit: (value: number) => void }) {
  const boundary = useRef<HTMLDivElement>(null);
  const output = useRef<HTMLDivElement>(null);
  const paint = useRef<() => void>(undefined);
  const settings = useRef(frame);
  const [message, setMessage] = useState('');
  const [engine, setEngine] = useState('');
  useEffect(() => { settings.current = frame; paint.current?.(); }, [frame]);
  useEffect(() => {
    const region = boundary.current!;
    const host = output.current!;
    let pipeline = openLocalRenderer(host);
    let callback = 0;
    setMessage('');
    function replace() {
      pipeline.close();
      pipeline = openLocalRenderer(host, true);
      upload();
    }
    function upload() {
      try { pipeline.renderer.useImage(photo.preview); setEngine(pipeline.engine); }
      catch {
        if (pipeline.engine === 'WebGL2') replace();
        else setMessage('The browser could not render this photograph. The original remains available.');
      }
    }
    function draw() {
      callback = 0;
      const ratio = photo.width / photo.height * (settings.current.comparison === 'side' ? 2 : 1);
      const width = Math.round(Math.min(region.clientWidth, region.clientHeight * ratio));
      const height = Math.round(width / ratio);
      if (!width || !height) return;
      host.style.width = `${width}px`;
      host.style.height = `${height}px`;
      try { pipeline.renderer.draw(settings.current, width, height, Math.min(2, window.devicePixelRatio || 1)); }
      catch {
        if (pipeline.engine === 'WebGL2') { replace(); schedule(); }
        else setMessage('The browser could not render this photograph. The original remains available.');
      }
    }
    function schedule() { if (!callback) callback = requestAnimationFrame(draw); }
    const lost = () => { replace(); schedule(); };
    pipeline.canvas.addEventListener('webglcontextlost', lost, { once: true });
    upload();
    const observer = new ResizeObserver(schedule);
    observer.observe(region);
    paint.current = schedule;
    schedule();
    return () => {
      paint.current = undefined;
      observer.disconnect();
      cancelAnimationFrame(callback);
      pipeline.canvas.removeEventListener('webglcontextlost', lost);
      pipeline.close();
    };
  }, [photo]);
  return <div ref={boundary} className="studio-art-boundary">
    <div ref={output} className="studio-picture" role="group" aria-label={`Studio preview of ${photo.name}`} data-engine={engine || undefined}>
      {message && <img className="studio-fallback-photo" src={photo.preview.src} alt="Original photograph" />}
      {frame.comparison === 'split' && !message && <LocalDivider value={split} onChange={onSplit} />}
      {frame.comparison === 'side' && !message && <div className="studio-side-labels" aria-hidden="true"><span className="glass">Original</span><span className="glass">Simulated</span></div>}
    </div>
    {message && <p className="studio-render-notice glass" role="status">{message}</p>}
  </div>;
}

function ExportDialog({ photo, frame, item, onClose }: { photo: StudioPhoto; frame: Frame; item: Perspective; onClose: () => void }) {
  const [style, setStyle] = useState<ExportStyle>('simulation');
  const [format, setFormat] = useState<FileStyle>('png');
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState<Awaited<ReturnType<typeof exportPhoto>> & { url: string }>();
  const [message, setMessage] = useState('');
  const generation = useRef(0);
  const url = useRef<string | undefined>(undefined);
  const reset = () => {
    generation.current++;
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = undefined;
  };
  useEffect(() => reset, []);
  async function prepare() {
    reset();
    setGenerating(true); setResult(undefined); setMessage('');
    const id = generation.current;
    try {
      const output = await exportPhoto(photo, frame, item.name, style, format);
      if (id !== generation.current) return;
      url.current = URL.createObjectURL(output.blob);
      setResult({ ...output, url: url.current });
    } catch {
      if (id === generation.current) setMessage('This device could not prepare the file. Try a single-image export or import a smaller photograph.');
    } finally { if (id === generation.current) setGenerating(false); }
  }
  async function share() {
    if (!result) return;
    const file = new File([result.blob], result.filename, { type: result.blob.type });
    try {
      if (!navigator.share || !navigator.canShare?.({ files: [file] })) {
        setMessage('Direct file sharing is unavailable. Download the file to share it.');
        return;
      }
      await navigator.share({ files: [file], title: 'EYECON Studio' });
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) setMessage('The file could not be shared. Download it instead.');
    }
  }
  return <ExperienceDialog title="Export photograph" onClose={onClose}>
    <div className="local-form-row"><label htmlFor="export-composition">Composition</label><select id="export-composition" value={style} disabled={generating} onChange={event => {
      reset(); setResult(undefined); setStyle(event.currentTarget.value as ExportStyle);
    }}><option value="simulation">Simulated photograph</option><option value="side">Side-by-side comparison</option><option value="labelled">Labelled comparison</option></select></div>
    <div className="local-form-row"><label htmlFor="export-format">Format</label><select id="export-format" value={format} disabled={generating} onChange={event => {
      reset(); setResult(undefined); setFormat(event.currentTarget.value as FileStyle);
    }}><option value="png">PNG</option><option value="jpeg">High-quality JPEG</option></select></div>
    <p>Source photograph · {photo.width} × {photo.height}</p>
    <button type="button" className="primary-button" onClick={() => void prepare()} disabled={generating}>{generating ? 'Preparing file…' : 'Prepare file'}</button>
    {result && <>
      <p role="status">Output · {result.width} × {result.height}{result.reduced ? ' · reduced to fit this renderer' : ''}</p>
      <div className="local-action-row"><a className="experience-button glass" href={result.url} download={result.filename}><Download size={16} aria-hidden="true" /> Download file</a>
        <button className="experience-button glass" type="button" onClick={() => void share()}><Share2 size={16} aria-hidden="true" /> Share file</button></div>
    </>}
    {message && <p role="status">{message}</p>}
  </ExperienceDialog>;
}

export function Studio({ cameraPhoto }: { cameraPhoto?: Blob }) {
  const [photo, setPhoto] = useState<StudioPhoto>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [category, setCategory] = useState<CategoryId>('humans');
  const [item, setItem] = useState<Perspective>(perspectives[0]);
  const [parameter, setParameter] = useState(0);
  const [mode, setMode] = useState<Comparison>('split');
  const [split, setSplit] = useState(50);
  const [hold, setHold] = useState(false);
  const [modal, setModal] = useState<'science' | 'export'>();
  const [catalogueOpen, setCatalogueOpen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const narrow = useMedia('(max-width: 760px), (max-height: 520px) and (orientation: landscape)');
  const dragDepth = useRef(0);
  const file = useRef<HTMLInputElement>(null);
  const camera = useRef<HTMLInputElement>(null);
  const current = useRef<StudioPhoto | undefined>(undefined);
  const generation = useRef(0);
  const pendingImport = useRef<AbortController | undefined>(undefined);
  const perspectivesButton = useRef<HTMLButtonElement>(null);
  const closeCatalogueButton = useRef<HTMLButtonElement>(null);
  const compatible = studioCompatibility(item);
  const applies = canApply(item);
  const frame: Frame = { effect: applies ? item.effect : 'reference', comparison: applies && item.effect !== 'reference' ? mode : 'single',
    reveal: hold, split: split / 100, parameter, scene: localFrameScene };

  async function load(blob: Blob, name: string) {
    pendingImport.current?.abort();
    const controller = new AbortController();
    pendingImport.current = controller;
    const id = ++generation.current;
    setBusy(true); setMessage('');
    try {
      const next = await readPhoto(blob, name, controller.signal);
      if (id !== generation.current) { next.release(); return; }
      const previous = current.current;
      current.current = next;
      setPhoto(next);
      previous?.release();
    } catch (error) {
      if (id === generation.current) setMessage(error instanceof Error ? error.message : 'The photograph could not be opened.');
    } finally {
      if (pendingImport.current === controller) pendingImport.current = undefined;
      if (id === generation.current) setBusy(false);
    }
  }

  useEffect(() => {
    if (cameraPhoto) void load(cameraPhoto, 'Camera capture.png');
    return () => {
      generation.current++;
      pendingImport.current?.abort();
      current.current?.release();
      current.current = undefined;
    };
  }, [cameraPhoto]);

  function remove() {
    generation.current++;
    pendingImport.current?.abort();
    current.current?.release();
    current.current = undefined;
    setPhoto(undefined); setBusy(false); setMessage(''); setHold(false); setModal(undefined); setCatalogueOpen(false);
  }

  function closeCatalogue() {
    setCatalogueOpen(false);
    requestAnimationFrame(() => perspectivesButton.current?.focus({ preventScroll: true }));
  }

  useEffect(() => {
    if (catalogueOpen && !narrow) closeCatalogueButton.current?.focus({ preventScroll: true });
  }, [catalogueOpen, narrow]);
  function select(selection: Perspective) {
    setItem(selection); setParameter(selection.adjustment?.initial ?? 0); setHold(false);
  }
  function drop(event: DragEvent) {
    event.preventDefault();
    dragDepth.current = 0; setDragging(false);
    const first = event.dataTransfer.files[0];
    if (first) void load(first, first.name);
  }

  const catalogue = <>
    <div className="selector-tabs" role="group" aria-label="Studio categories">{categories.map(entry => <button key={entry.id} type="button"
      aria-pressed={entry.id === category} onClick={() => setCategory(entry.id)}>{entry.name}</button>)}</div>
    <ul className="experience-perspectives">{perspectives.filter(entry => entry.category === category).map(entry =>
      <li key={entry.id}><PerspectiveRow item={entry} current={entry.id === item.id} status={compatibilityLabels[studioCompatibility(entry).state]}
        onSelect={() => select(entry)} /></li>)}</ul>
    {applies && item.adjustment && <ModelAdjustment adjustment={item.adjustment} value={parameter} onChange={setParameter} />}
    {!applies && <div className="studio-compatibility"><p>{compatible.note}</p><a href={`#vision/${item.id}`}>Open in Explore</a></div>}
    {narrow && <button className="primary-button" type="button" onClick={closeCatalogue}>Back to photograph</button>}
  </>;

  return <main id="main-content" className={`studio-scene${photo ? ' studio-scene--editing' : ''}${dragging ? ' studio-scene--dragging' : ''}`}
    onDragOver={event => { if (event.dataTransfer.types.includes('Files')) event.preventDefault(); }}
    onDragEnter={event => { if (event.dataTransfer.types.includes('Files')) { event.preventDefault(); dragDepth.current++; setDragging(true); } }}
    onDragLeave={() => { if (--dragDepth.current <= 0) { dragDepth.current = 0; setDragging(false); } }} onDrop={drop}>
    <input ref={file} type="file" accept={studioFileAccept} hidden onChange={event => {
      const selected = event.currentTarget.files?.[0]; event.currentTarget.value = ''; if (selected) void load(selected, selected.name);
    }} />
    <input ref={camera} type="file" accept="image/*" capture="environment" hidden onChange={event => {
      const selected = event.currentTarget.files?.[0]; event.currentTarget.value = ''; if (selected) void load(selected, selected.name);
    }} />
    {photo ? <>
      <div className="studio-title"><h1 tabIndex={-1}>Studio</h1><p>{photo.name} <span>· {photo.width} × {photo.height}</span></p></div>
      <div className="studio-editor">
        <PhotoCanvas photo={photo} frame={frame} split={split} onSplit={setSplit} />
        {!narrow && catalogueOpen && <aside className="studio-selector glass" id="studio-perspectives" aria-labelledby="studio-perspectives-title"
          onKeyDown={event => { if (event.key === 'Escape') closeCatalogue(); }}>
          <div className="selector-heading"><h2 id="studio-perspectives-title">Perspectives</h2>
            <button ref={closeCatalogueButton} className="selector-close" type="button" aria-label="Close perspective selector" onClick={closeCatalogue}><X size={18} /></button>
          </div>{catalogue}
        </aside>}
      </div>
      <div className="studio-toolbox">
        <div className="local-action-row glass studio-toolbar" role="group" aria-label="Studio comparison controls">
          <button type="button" aria-label="Single view" aria-pressed={mode === 'single'} disabled={!applies || item.effect === 'reference'} onClick={() => setMode('single')}><Scan size={18} aria-hidden="true" /></button>
          <button type="button" aria-label="Swipe comparison" aria-pressed={mode === 'split'} disabled={!applies || item.effect === 'reference'} onClick={() => setMode('split')}><SplitSquareHorizontal size={18} aria-hidden="true" /></button>
          <button type="button" aria-label="Side-by-side comparison" aria-pressed={mode === 'side'} disabled={!applies || item.effect === 'reference'} onClick={() => setMode('side')}><Columns2 size={18} aria-hidden="true" /></button>
          <button type="button" aria-label="Hold to reveal original" disabled={!applies || item.effect === 'reference'} onPointerDown={event => {
            event.currentTarget.setPointerCapture(event.pointerId); setHold(true);
          }} onPointerUp={() => setHold(false)} onPointerCancel={() => setHold(false)} onLostPointerCapture={() => setHold(false)}
            onKeyDown={event => { if (event.key === ' ' || event.key === 'Enter') setHold(true); }} onKeyUp={() => setHold(false)} onBlur={() => setHold(false)}><Eye size={18} aria-hidden="true" /></button>
          <button type="button" aria-label="Reset Studio controls" onClick={() => { setCategory('humans'); select(perspectives[0]); setMode('split'); setSplit(50); }}><RotateCcw size={16} aria-hidden="true" /></button>
        </div>
        <div className="local-action-row glass studio-toolbar">
          <button ref={perspectivesButton} type="button" aria-label="Perspectives" aria-expanded={catalogueOpen}
            aria-controls={!narrow && catalogueOpen ? 'studio-perspectives' : undefined} aria-haspopup={narrow ? 'dialog' : undefined}
            onClick={() => catalogueOpen ? closeCatalogue() : setCatalogueOpen(true)}><SlidersHorizontal size={17} aria-hidden="true" /></button>
          <button type="button" aria-label="Perspective information" onClick={() => setModal('science')}><BookOpen size={17} aria-hidden="true" /></button>
          <button type="button" aria-label="Replace photograph" onClick={() => file.current?.click()}><ImagePlus size={19} aria-hidden="true" /></button>
          {narrow && <button type="button" aria-label="Replace using camera" onClick={() => camera.current?.click()}><Camera size={18} aria-hidden="true" /></button>}
          <button type="button" aria-label="Remove photograph" onClick={remove}><Trash2 size={17} aria-hidden="true" /></button>
          <button type="button" aria-label="Export or share" disabled={!applies} onClick={() => setModal('export')}><Download size={18} aria-hidden="true" /><span>Export</span></button>
        </div>
      </div>
    </> : <div className="studio-intro">
      <div className="studio-intro-photo" aria-hidden="true"><img src={asset('central-lines-1280.webp')} alt="" /></div>
      <div className="studio-intro-copy"><h1 tabIndex={-1}>Studio</h1>
        <p>Open a photograph you know well. Compare how supported visual models change its colour, detail or contrast.</p>
        <div className="local-action-row"><button type="button" className="primary-button" onClick={() => file.current?.click()}><Upload size={18} aria-hidden="true" /> Choose photograph</button>
          {narrow && <button type="button" className="experience-button glass" onClick={() => camera.current?.click()}><Camera size={18} aria-hidden="true" /> Camera</button>}</div>
        <p className="studio-privacy">{narrow ? 'Photos stay on this device.' : 'You can also drop a photo here. Photos stay on this device.'}</p>
        <p className="studio-formats">{studioFormatList}</p>
      </div>
    </div>}
    {(busy || message) && <p className="studio-notice glass" role={message ? 'alert' : 'status'}>{message || 'Opening photograph…'}</p>}
    {narrow && catalogueOpen && <ExperienceDialog title="Studio perspectives" sheet onClose={closeCatalogue}>{catalogue}</ExperienceDialog>}
    {modal === 'science' && <ExperienceDialog title={item.name} onClose={() => setModal(undefined)}><PerspectiveNotes perspective={item} note={compatible.note} /></ExperienceDialog>}
    {modal === 'export' && photo && <ExportDialog photo={photo} frame={frame} item={item} onClose={() => setModal(undefined)} />}
  </main>;
}
