import { useEffect, useId, useRef, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { asset } from '../library';
import { adjustmentText, type Adjustment, type Perspective } from '../perspective-types';

export function ExperienceDialog({ title, children, onClose, sheet = false }: {
  title: string; children: ReactNode; onClose: () => void; sheet?: boolean;
}) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => { element.close(); };
  }, []);
  return <dialog className={`modal experience-dialog${sheet ? ' experience-sheet' : ''}`} ref={dialog} aria-labelledby={id}
    onCancel={event => { event.preventDefault(); onClose(); }} onClick={event => { if (event.target === dialog.current) onClose(); }}>
    <div className="modal-content">
      <div className="experience-dialog-heading">
        <h2 id={id}>{title}</h2>
        <button className="icon-button glass" type="button" aria-label="Close dialog" onClick={onClose}><X size={18} aria-hidden="true" /></button>
      </div>
      {children}
    </div>
  </dialog>;
}

export function PerspectiveRow({ item, current, status, onSelect }: {
  item: Perspective; current: boolean; status?: string; onSelect: () => void;
}) {
  return <button className="perspective-row" type="button" aria-current={current ? 'true' : undefined} onClick={onSelect}>
    <img className="row-thumbnail" src={asset(`perspectives/${item.id}.webp`)} width="52" height="52" alt="" loading="lazy" decoding="async" />
    <span className="row-text"><strong>{item.name}</strong><small>{item.trait}</small>{status && <small className="compatibility-state">{status}</small>}</span>
    <span className="row-indicator" />
  </button>;
}

export function ModelAdjustment({ adjustment, value, onChange }: { adjustment: Adjustment; value: number; onChange: (value: number) => void }) {
  const id = useId();
  return <div className="adjustment"><label htmlFor={id}>{adjustment.label}</label><output htmlFor={id}>{adjustmentText(adjustment, value)}</output>
    <input id={id} type="range" min={adjustment.min} max={adjustment.max} step={adjustment.step} value={value}
      aria-valuetext={adjustmentText(adjustment, value)} onChange={event => onChange(event.currentTarget.valueAsNumber)} />
  </div>;
}

export function PerspectiveNotes({ perspective, note }: { perspective: Perspective; note?: string }) {
  return <>
    {perspective.taxon && <p className="science-taxon"><i>{perspective.taxon}</i></p>}
    <p>{perspective.description}</p>
    {note && <p>{note}</p>}
    <h3>Method</h3><p>{perspective.method}</p>
    <h3>Limits</h3><p>{perspective.limitation}</p>
    <ul className="source-list">{perspective.sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.label}</a></li>)}</ul>
    <p className="modal-action"><a href={`#vision/${perspective.id}`}>Open in Explore</a></p>
  </>;
}

export function LocalDivider({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  return <div className="comparison-guide local-divider" style={{ '--split': `${value}%` } as React.CSSProperties}>
    <div className="comparison-line" aria-hidden="true" />
    <div className="comparison-handle glass" aria-hidden="true"><ChevronLeft size={15} /><ChevronRight size={15} /></div>
    <input className="comparison-input" type="range" min="0" max="100" value={value} aria-label="Original and simulated comparison"
      aria-valuetext={`${value}% original`} onChange={event => onChange(event.currentTarget.valueAsNumber)} />
  </div>;
}
