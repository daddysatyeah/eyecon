import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type TouchEvent } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, Columns2, Eye, PanelRightClose, PanelRightOpen, Scan, SlidersHorizontal, SplitSquareHorizontal, X } from 'lucide-react';
import { asset, categories, perspectives, scenes, type CategoryId, type Perspective } from './library';
import { adjustmentText } from './perspective-types';
import { VisionStage } from './vision/VisionStage';
import { SceneIllustration } from './vision/SceneIllustration';
import type { Comparison } from './vision/model';
import { useMedia } from './useMedia';

const comparisons = [
  { id: 'single', label: 'Single view', icon: Scan },
  { id: 'split', label: 'Swipe comparison', icon: SplitSquareHorizontal },
  { id: 'side', label: 'Side-by-side comparison', icon: Columns2 },
] as const;
const colourVisionIds = new Set(['protanopia', 'tritanopia', 'achromatopsia']);

export function Simulator({ perspective, immersed, onSelect }: {
  perspective: Perspective; immersed: boolean; onSelect: (id: string) => void;
}) {
  const narrow = useMedia('(max-width: 760px), (hover: none) and (max-height: 540px)');
  const portrait = useMedia('(max-aspect-ratio: 4/5)');
  const [selectorOpen, setSelectorOpen] = useState(!narrow);
  const [comparison, setComparison] = useState<Comparison>('split');
  const [illustrationComparison, setIllustrationComparison] = useState<Comparison>('single');
  const [split, setSplit] = useState(45);
  const [holding, setHolding] = useState(false);
  const [original, setOriginal] = useState(false);
  const [adjustmentSelection, setAdjustmentSelection] = useState<{ id: string; value: number }>();
  const [secondarySelection, setSecondarySelection] = useState<{ id: string; value: number }>();
  const holdStarted = useRef(0);
  const touchStart = useRef<{ x: number; y: number } | undefined>(undefined);
  const selectTrigger = useRef<HTMLButtonElement>(null);
  const simulatorRoot = useRef<HTMLElement>(null);
  const closeTrigger = useRef<HTMLButtonElement>(null);
  const selectorList = useRef<HTMLUListElement>(null);
  const focusSelector = useRef(false);
  const perspectiveList = perspectives.filter(item => item.category === perspective.category);
  const index = perspectiveList.findIndex(item => item.id === perspective.id);
  const category = categories.find(item => item.id === perspective.category)!;
  const backdrop = scenes[perspective.scene];
  const scene = useMemo(() => portrait && backdrop.mobileFocalPoint
    ? { ...backdrop, focalPoint: backdrop.mobileFocalPoint } : backdrop, [backdrop, portrait]);
  const neighbor = perspectiveList.slice(index + 1).find(item => item.scene !== scene.id);
  const preload = neighbor ? scenes[neighbor.scene] : undefined;
  const sceneIllustration = perspective.studyOnly ? undefined : perspective.illustration;
  const isReference = perspective.effect === 'reference' && !sceneIllustration;
  const showingOriginal = holding || original;
  const preferredMode = sceneIllustration ? illustrationComparison : comparison;
  const mode = isReference || perspective.standalone || immersed || (narrow && preferredMode === 'side') ? 'single' : preferredMode;
  const illustrated = perspective.illustration || perspective.otherwiseIllustrative;
  const rightLabel = showingOriginal ? 'Original' : perspective.illustration === 'bee' ? 'Paired view' : illustrated ? 'Illustration' : 'Simulated';
  const adjustment = perspective.studyOnly && isReference ? undefined : perspective.adjustment;
  const parameter = adjustmentSelection?.id === perspective.id ? adjustmentSelection.value : adjustment?.initial ?? 0;
  const secondary = perspective.secondaryAdjustment;
  const secondaryValue = secondarySelection?.id === perspective.id ? secondarySelection.value : secondary?.initial ?? 0;
  const reveal = showingOriginal && !immersed;
  const frame = useMemo(() => ({ effect: perspective.effect, parameter, comparison: mode, split: split / 100, reveal, scene }),
    [perspective.effect, parameter, mode, split, reveal, scene]);

  useEffect(() => {
    setOriginal(false);
    setHolding(false);
    setAdjustmentSelection(undefined);
    setSecondarySelection(undefined);
  }, [perspective.id]);

  useEffect(() => {
    setSelectorOpen(!narrow);
    if (narrow) {
      setComparison(current => current === 'side' ? 'split' : current);
      setIllustrationComparison(current => current === 'side' ? 'split' : current);
    }
  }, [narrow]);

  useEffect(() => {
    if (!focusSelector.current) return;
    (selectorOpen ? closeTrigger : selectTrigger).current?.focus({ preventScroll: true });
    focusSelector.current = false;
  }, [selectorOpen]);

  useEffect(() => {
    const list = selectorList.current;
    const active = list?.querySelector('button[aria-current]');
    if (!list || !active) return;
    const { top, bottom } = list.getBoundingClientRect();
    const row = active.getBoundingClientRect();
    if (row.top < top + 3) list.scrollTop += row.top - top - 3;
    else if (row.bottom > bottom - 3) list.scrollTop += row.bottom - bottom + 3;
  }, [perspective.id, selectorOpen, immersed]);

  useEffect(() => {
    const root = simulatorRoot.current;
    const { waterline, aspect, focalPoint } = scene;
    if (!root || waterline === undefined || !aspect) return;
    const update = () => {
      const width = root.clientWidth / (mode === 'side' ? 2 : 1);
      const height = root.clientHeight;
      if (!height) return;
      const fittedHeight = Math.max(height, width / aspect);
      const boundary = (waterline * fittedHeight - (fittedHeight - height) * focalPoint[1]) / height;
      root.style.setProperty('--scene-waterline', `${Math.max(.1, Math.min(.9, boundary)) * 100}%`);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(root);
    return () => {
      observer.disconnect();
      root.style.removeProperty('--scene-waterline');
    };
  }, [scene, mode]);

  function toggleSelector(open: boolean) {
    focusSelector.current = true;
    setSelectorOpen(open);
  }

  function changePerspective(direction: number) {
    const current = perspectives.findIndex(item => item.id === perspective.id);
    const target = (current + direction + perspectives.length) % perspectives.length;
    onSelect(perspectives[target].id);
  }

  function selectCategory(id: CategoryId) {
    const target = categories.find(item => item.id === id)!;
    if (id !== perspective.category) onSelect(target.initial);
  }

  function swipeEnd(event: TouchEvent<HTMLDivElement>) {
    const start = touchStart.current;
    touchStart.current = undefined;
    if (!start || !narrow || immersed || selectorOpen) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) changePerspective(dx < 0 ? 1 : -1);
  }

  const caption = isReference && !perspective.studyOnly ? 'Photographic reference' : showingOriginal ? 'Original photograph' : perspective.trait;
  const stageAdjustment = (sceneIllustration || perspective.standalone || perspective.effect === 'anableps') && !selectorOpen;
  const parameters = [
    { id: 'effect-adjustment', adjustment, value: parameter, select: setAdjustmentSelection },
    { id: 'background-adjustment', adjustment: secondary, value: secondaryValue, select: setSecondarySelection },
  ];
  const adjustmentControl = parameters.map(({ id, adjustment, value, select }) => adjustment && <div className="adjustment" key={id}>
    <label htmlFor={id}><SlidersHorizontal size={15} /><span>{adjustment.label}</span></label>
    <output htmlFor={id} id={id === 'effect-adjustment' ? 'effect-value' : undefined}>{adjustmentText(adjustment, value)}</output>
    <input id={id} type="range" min={adjustment.min} max={adjustment.max} step={adjustment.step}
      value={value} aria-valuetext={adjustment.unit === '°' ? `${value} degrees` : adjustmentText(adjustment, value)}
      onChange={event => select({ id: perspective.id, value: event.currentTarget.valueAsNumber })} />
  </div>);
  const perspectiveRow = (item: Perspective) => <li key={item.id}><button className="perspective-row" type="button"
    aria-current={item.id === perspective.id ? 'true' : undefined} onClick={() => {
      onSelect(item.id);
      if (narrow && (!item.adjustment || (item.illustration && (!item.studyOnly || item.effect === 'reference')) || item.standalone || item.effect === 'anableps')) toggleSelector(false);
    }}>
    <img className="row-thumbnail" src={asset(`perspectives/${item.id}.webp`)} alt="" width="52" height="52"
      loading={item.id === perspective.id ? 'eager' : 'lazy'} decoding="async" />
    <span className="row-text"><strong>{item.name}</strong><small>{item.trait}</small></span>
    <span className="row-indicator" />
  </button></li>;
  const selectorContent = <>
    <div className="selector-heading">
      <h2 id="selector-heading">Perspectives</h2>
      <button ref={closeTrigger} className="selector-close" type="button" aria-label="Close perspective selector" title="Close perspective selector" onClick={() => toggleSelector(false)}>
        {narrow ? <X size={19} /> : <PanelRightClose size={19} strokeWidth={1.5} />}
      </button>
    </div>
    <div className="selector-tabs" aria-label="Categories" role="group">
      {categories.map(item => <button type="button" key={item.id} aria-pressed={item.id === perspective.category}
        onClick={() => selectCategory(item.id)}>{item.name}</button>)}
    </div>
    <ul className="selector-list" ref={selectorList}>
      {perspectiveList.map(item => !colourVisionIds.has(item.id) ? perspectiveRow(item) : item.id === 'protanopia' ?
        <li key="colour-vision"><span className="selector-group-label">Colour blindness</span>
          <ul className="selector-group" aria-label="Colour blindness">{perspectiveList.filter(entry => colourVisionIds.has(entry.id)).map(perspectiveRow)}</ul>
        </li> : null)}
    </ul>
    {adjustmentControl}
    {narrow && <button className="sheet-done" type="button" onClick={() => toggleSelector(false)}>Back to scene <ChevronDown size={17} /></button>}
  </>;

  return <main ref={simulatorRoot} className={`simulator${immersed ? ' simulator--immersed' : ''}`} id="main-content">
    <div className="scene-touch" onTouchStart={event => {
      if (event.touches.length !== 1) return;
      const touch = event.touches[0];
      touchStart.current = { x: touch.clientX, y: touch.clientY };
    }} onTouchEnd={swipeEnd} onTouchCancel={() => { touchStart.current = undefined; }}>
      <VisionStage scene={scene} frame={frame} preload={preload} />
    </div>
    {sceneIllustration && (!showingOriginal || immersed) && <SceneIllustration kind={sceneIllustration}
      value={parameter} secondaryValue={secondaryValue} scene={scene} mode={mode} split={split} selectorVisible={!narrow && selectorOpen && !immersed} />}
    {!immersed && <>
      <div className="sim-shade" aria-hidden="true" />
      <div className="sim-context eyebrow"><span>{category.number}</span><i />{category.name}<i />{scene.name}
        {scene.id === 'cavern' && <a className="scene-credit" href="https://delso.photo/" target="_blank" rel="noreferrer">Diego Delso</a>}</div>
      {mode === 'split' && <div className="comparison-guide" style={{ '--split': `${split}%` } as CSSProperties}>
        <div className="comparison-label comparison-label--left glass" aria-hidden="true"><span />Original</div>
        <div className="comparison-label comparison-label--right glass" aria-hidden="true">{rightLabel}<span /></div>
        <div className="comparison-line" aria-hidden="true" />
        <div className="comparison-handle glass" aria-hidden="true"><ChevronLeft size={15} /><ChevronRight size={15} /></div>
        <input className="comparison-input" type="range" aria-label={illustrated ? 'Original and illustrated comparison' : 'Original and simulated comparison'} min="0" max="100"
          value={split} aria-valuetext={`${split}% original, ${100 - split}% ${rightLabel.toLowerCase()}`}
          onChange={event => setSplit(event.currentTarget.valueAsNumber)} />
      </div>}
      {mode === 'side' && <div className="side-guide" aria-hidden="true"><span className="glass">Original</span><span className="glass">{rightLabel}</span></div>}
      {perspective.effect === 'anableps' && !showingOriginal && (mode !== 'split' || split < 73) &&
        <div className={`fish-fields fish-fields--${mode}`} style={{ '--split': `${split}%` } as CSSProperties} aria-hidden="true"><span className="glass">Aerial field</span><span className="glass">Aquatic field</span></div>}
      <div className={`sim-caption${perspective.name.length >= 15 ? ' sim-caption--long' : ''}`}>
        <p className="eyebrow sim-trait"><span />{caption}{perspective.otherwiseIllustrative && !showingOriginal &&
          <small>{perspective.standalone ? parameter === 2 ? 'Motion study · thrust' : 'Motion study · hold' : 'Illustration'}</small>}</p>
        <h1 tabIndex={-1}>{perspective.name}</h1>
        <div className="stepper">
          <button className="glass" type="button" aria-label="Previous perspective" onClick={() => changePerspective(-1)}><ChevronLeft size={18} /></button>
          <span aria-hidden="true">{String(index + 1).padStart(2, '0')}<i />{String(perspectiveList.length).padStart(2, '0')}</span>
          <button className="glass" type="button" aria-label="Next perspective" onClick={() => changePerspective(1)}><ChevronRight size={18} /></button>
        </div>
      </div>
      <div className="sr-only" role="status" aria-atomic="true">{perspective.name}. {perspective.trait}. {index + 1} of {perspectiveList.length} in {category.name}.</div>
      {stageAdjustment && <div className={`scene-adjustment glass${secondary ? ' scene-adjustment--paired' : ''}`}>{adjustmentControl}</div>}
      <div className="sim-bottom-tools">
        {!isReference && <div className="compare-toolbar glass" aria-label="Comparison controls" role="group">
          {!perspective.standalone && comparisons.map(({ id, label, icon: Icon }) => (id !== 'side' || !narrow) && <button key={id} title={label} type="button"
            aria-label={label} aria-pressed={mode === id} onClick={() => {
              (sceneIllustration ? setIllustrationComparison : setComparison)(id);
              setOriginal(false);
            }}><Icon size={17} strokeWidth={1.6} /></button>)}
          {!perspective.standalone && <span className="toolbar-separator" />}
          <button type="button" className="original-button" aria-label="Show original photograph" aria-pressed={showingOriginal} title="Tap or hold to show the original"
            onPointerDown={event => {
              if (event.button !== 0) return;
              holdStarted.current = performance.now();
              event.currentTarget.setPointerCapture(event.pointerId);
              setHolding(true);
            }} onPointerUp={() => setHolding(false)} onPointerCancel={() => setHolding(false)} onLostPointerCapture={() => setHolding(false)}
            onClick={event => { if (event.detail === 0 || performance.now() - holdStarted.current < 275) setOriginal(value => !value); }}>
            <Eye size={17} strokeWidth={1.7} /><span>Original</span>
          </button>
        </div>}
        {!selectorOpen && <button className="selector-trigger glass" ref={selectTrigger} type="button"
          aria-expanded="false" aria-controls="perspective-selector" onClick={() => toggleSelector(true)}>
          <PanelRightOpen size={17} strokeWidth={1.6} /><span>Perspectives</span>
        </button>}
      </div>
      {selectorOpen && (narrow ? <PerspectiveSheet onClose={() => toggleSelector(false)}>{selectorContent}</PerspectiveSheet>
        : <aside className="selector glass" id="perspective-selector" aria-labelledby="selector-heading"
          onKeyDown={event => { if (event.key === 'Escape') { event.stopPropagation(); toggleSelector(false); } }}>{selectorContent}</aside>)}
    </>}
  </main>;
}

function PerspectiveSheet({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => { element.close(); };
  }, []);

  return <dialog ref={dialog} className="selector selector--sheet glass" id="perspective-selector" aria-labelledby="selector-heading"
    onCancel={event => { event.preventDefault(); onClose(); }} onClick={event => {
      if (event.target === dialog.current && event.clientY < dialog.current.getBoundingClientRect().top) onClose();
    }}>{children}</dialog>;
}
