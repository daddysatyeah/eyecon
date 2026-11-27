import { useState, type CSSProperties } from 'react';
import { asset } from '../library';
import type { Scene } from '../perspective-types';
import type { Comparison } from './model';

export function ThermalContrast({ scene, mode, prey, ambient }: {
  scene: Scene; mode: Comparison; prey: number; ambient: number;
}) {
  const [maskReady, setMaskReady] = useState(false);
  const [maskFailed, setMaskFailed] = useState(false);
  const source = asset('desert-prey-mask.png');
  const contrast = ((273.15 + prey) / (273.15 + ambient)) ** 4 - 1;
  const difference = Math.min(1, Math.abs(contrast) / .22);
  const relation = prey === ambient ? 'Prey and sand at the same temperature' : prey > ambient ? 'Prey warmer than sand' : 'Prey cooler than sand';
  const style = {
    '--prey-mask': `url("${new URL(source, document.baseURI).href}")`,
    '--mask-position': scene.focalPoint.map(value => `${value * 100}%`).join(' '),
    '--mask-color': contrast >= 0 ? '#ffd19a' : '#78d8ff',
    '--mask-strength': difference * .91,
  } as CSSProperties;

  return <>
    <img src={source} alt="" hidden onLoad={() => setMaskReady(true)} onError={() => setMaskFailed(true)} />
    {maskReady && <div className={`thermal-scene${mode === 'side' ? ' thermal-scene--side' : ''}`} style={style}
      data-thermal-contrast={contrast.toFixed(6)}>
      <div className="thermal-scene-mask" aria-hidden="true" />
    </div>}
    <div className="scene-example scene-example--thermal">
      {maskReady && <p className="example-label">Thermal contrast illustration<span>{relation} · example temperatures</span></p>}
      {maskFailed && <p className="example-label" role="status">The prey mask could not be loaded. Original photograph shown.</p>}
    </div>
  </>;
}

const triggerfishStimuli = [
  { key: 'luminance', label: 'Light and dark', threshold: 3.94, low: '#283337', high: '#eef1e7', mean: '#939e9c' },
  { key: 'colour', label: 'Colour', threshold: 1.71, low: '#32b170', high: '#c2953b', mean: '#92a45a' },
] as const;

function contrastAtFrequency(frequency: number, threshold: number) {
  // Use a soft transition around the study estimate as a teaching cue.
  const transition = Math.max(0, Math.min(1, (frequency / threshold - .84) / .34));
  return 1 - transition * transition * (3 - 2 * transition);
}

export function TriggerfishPatterns({ frequency }: { frequency: number }) {
  // The experiment used a 4 cm stimulus at a 50 cm choice distance.
  const period = 100 / (frequency * (2 * Math.atan(2 / 50) * 180 / Math.PI));
  return <figure className="pattern-study">
    <div className="pattern-targets">
      {triggerfishStimuli.map(stimulus => {
        const visibility = contrastAtFrequency(frequency, stimulus.threshold);
        return <div key={stimulus.key} className="pattern-target" data-stimulus={stimulus.key} data-contrast={visibility.toFixed(4)}>
          <svg viewBox="0 0 100 62" role="img" aria-label={`${stimulus.label} pattern, ${visibility > .75 ? 'clear stripes' : visibility > .10 ? 'fading stripes' : 'uniform field'}`}>
            <defs><pattern id={`reef-pattern-${stimulus.key}`} width={period} height="62" patternUnits="userSpaceOnUse">
              <rect width={period} height="62" fill={stimulus.low} />
              <rect width={period / 2} height="62" fill={stimulus.high} />
            </pattern></defs>
            <rect width="100" height="62" fill={stimulus.mean} />
            <rect width="100" height="62" fill={`url(#reef-pattern-${stimulus.key})`} opacity={visibility} />
          </svg>
          <span>{stimulus.label}</span>
        </div>;
      })}
    </div>
    <figcaption className="example-label">Pattern illustration<span>Make the stripes finer. Which pattern disappears first?</span></figcaption>
  </figure>;
}
