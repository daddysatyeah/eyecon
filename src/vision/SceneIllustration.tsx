import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { asset, srcSet } from '../library';
import type { Illustration, Scene } from '../perspective-types';
import type { Comparison } from './model';
import { ThermalContrast, TriggerfishPatterns } from './ControlledStudies';

type Point = readonly [number, number];
const amber = '#ebf3b2';
const cyan = '#abecf4';
const rose = '#ffb8a9';
const lilac = '#e0c8ff';
const rad = (degrees: number) => degrees * Math.PI / 180;
const tip = ([x, y]: Point, length: number, angle: number): Point => [x + length * Math.sin(rad(angle)), y - length * Math.cos(rad(angle))];

function ray(from: Point, to: Point, color = amber, dashed = false) {
  return <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={color} strokeDasharray={dashed ? '4 6' : undefined} />;
}

function ring([x, y]: Point, color = amber, radius = 9, opacity = 1) {
  return <circle cx={x} cy={y} r={radius} fill="none" stroke={color} opacity={opacity} />;
}

function cue(at: Point, color = amber, intensity = 1) {
  return <g opacity={intensity}><circle cx={at[0]} cy={at[1]} r="16" fill={color} opacity=".13" stroke="none" />
    {ring(at, color)}<circle cx={at[0]} cy={at[1]} r="2.6" fill={color} stroke="none" /></g>;
}

function sector(from: Point, length: number, angle: number, spread: number, color = amber) {
  return <><path d={`M${from} L${tip(from, length, angle - spread / 2)} A${length},${length} 0 ${spread > 180 ? 1 : 0} 1 ${tip(from, length, angle + spread / 2)} Z`}
    fill={color} fillOpacity=".13" stroke={color} strokeOpacity=".8" />
    {ray(from, tip(from, length, angle), color, true)}</>;
}

function plankton([x, y]: Point, color: string, opacity = 1) {
  return <g transform={`translate(${x} ${y})`} stroke={color} opacity={opacity}>
    <path d="M-4-8C-13-21-22-19-24-14M4-8C13-21 22-19 24-14M-4 9l-8 9M4 9l8 9" fill="none" />
    <ellipse rx="7" ry="12" fill={color} fillOpacity=".35" />
    <path d="M-6-2H6M-6 3H6M-4 7H4" fill="none" />
  </g>;
}

function illustration(kind: Exclude<Illustration, 'eagle' | 'bee' | 'goldfish' | 'aperture' | 'thermal' | 'triggerfish'>, value: number): [string, ReactNode] {
  switch (kind) {
    case 'stereo': {
      const eyes = value === 1 ? [-1, 1] : value === 0 ? [-1] : [1];
      return [value === 1 ? 'The near target shifts farther between viewpoints' : 'One viewpoint keeps the street’s perspective cues', <>
        {eyes.length === 2 && <>{ray([148, 90], [202, 139], amber, true)}{ray([267, 90], [279, 139], cyan, true)}</>}
        {eyes.map((eye, index) => <g key={eye} transform={`translate(0 ${eyes.length === 2 ? index * 49 - 23 : 0})`}>
          <text x="57" y="118">{eye < 0 ? 'LEFT EYE' : 'RIGHT EYE'}</text>
          {cue([175 + eye * 27, 113])}{cue([273 + eye * 6, 113], cyan)}
        </g>)}
        <text x="175" y="62">NEAR</text><text x="273" y="62">FAR</text>
      </>];
    }
    case 'chameleon': {
      const a: Point = value ? [185, 58] : [82, 89], b: Point = value ? a : [288, 52];
      return [value ? 'Both eyes turn to the same target' : 'The eyes track separate targets', <>
        {ray([140, 162], a)}{ray([237, 162], b, cyan)}{cue(a)}{!value && cue(b, cyan)}
        {ring([140, 162], amber, 4)}{ring([237, 162], cyan, 4)}</>];
    }
    case 'dragonfly': {
      const first = Array.from({ length: 8 }, (_, step): Point => [52 + 34 * step, 156 - 2.20 * step ** 2]);
      const second = Array.from({ length: 8 }, (_, step): Point => [68 + 32 * step, 48 + 14 * step]);
      const a = first[value], b = second[value], next = first[value + 1];
      return ['The selected target holds the predicted path as another passes', <>
        {[first, second].map((points, index) => <polyline key={index} points={points.slice(0, value + 1).map(p => p.join(',')).join(' ')}
          fill="none" stroke={index ? cyan : amber} strokeOpacity={index ? '.46' : '.92'} />)}
        {ray(a, next, amber, true)}{ring(next, amber, 17, .6)}
        {plankton(a, amber)}{plankton(b, cyan, .75)}
        <text x="270" y="194">TWO MOVING TARGETS</text>
      </>];
    }
    case 'polarization': {
      const a = Math.cos(rad(value)) ** 2, b = 1 - a;
      return ['Turn the analyzer to trade brightness between two test cues', [a, b].map((signal, i) => {
        const x = 117 + i * 124, color = i ? cyan : amber;
        return <g key={x}>
          <rect x={x - 40} y="72" width="80" height="80" rx="11" fill={color} fillOpacity={.06 + signal * .66} stroke={color} strokeOpacity=".82" />
          <g transform={`rotate(${i * 90} ${x} 112)`}>
            {[-16, -8, 0, 8, 16].map(offset => <line key={offset} x1={x - 22} x2={x + 22} y1={112 + offset} y2={112 + offset}
              stroke={color} strokeOpacity={.25 + signal * .70} />)}
          </g>
          <text x={x} y="174">{i ? 'VERTICAL TEST PATCH' : 'HORIZONTAL TEST PATCH'}</text>
        </g>;
      })];
    }
    case 'mantis': {
      const half = 13 + 1.6 * value;
      return [`Two example wavelengths · ${value} nm apart`, <>
        <defs><linearGradient id="mantis-wave"><stop stopColor="#43a0c6" /><stop offset="45%" stopColor="#71c8a2" /><stop offset="100%" stopColor="#f6ce7d" /></linearGradient></defs>
        <rect x="51" y="98" width="258" height="23" rx="8" fill="url(#mantis-wave)" stroke="#ffffffa0" />
        {ray([180 - half, 82], [180 - half, 136])}{ray([180 + half, 82], [180 + half, 136])}
        {ray([180 - half, 71], [180 + half, 71], amber, true)}
        <text x="180" y="156">DISPLAY WAVELENGTH KEY</text>
      </>];
    }
    case 'woodcock': {
      const origin: Point = [178, 111];
      return [value ? 'Coverage extends behind the bill' : 'Lateral fields wrap around the head', <>
        {value ? sector(origin, 94, 180, 74) : <>
          {sector(origin, 94, -90, 156, amber)}{sector(origin, 94, 90, 156, cyan)}
        </>}{cue(origin)}{ray(origin, [178, 76])}<text x="178" y="42">BILL DIRECTION</text>
      </>];
    }
    case 'hummingbird':
      return [value ? 'This test signal is weighted toward UV' : 'This test signal is weighted toward red', <>
        <path d="M179 104C154 68 92 71 91 105C89 140 151 143 179 104Z" fill={rose} fillOpacity={value ? '.28' : '.87'} stroke={rose} />
        <path d="M181 104C206 68 268 71 269 105C271 140 209 143 181 104Z" fill={lilac} fillOpacity={value ? '.88' : '.28'} stroke={lilac} />
        {ray([147, 104], [175, 104], rose)}{ray([213, 104], [185, 104], lilac)}
        <text x="116" y="108">RED</text><text x="244" y="108">UV</text>
        <text x="180" y="160">ONE MIXED SIGNAL · SYMBOLIC COLOURS</text>
      </>];
    case 'starling': {
      const origin: Point = [180, 174], left: Point = [146, 91], right: Point = [214, 91];
      return [value ? 'Both bill tips enter the probing field' : 'The forward field passes between the bill tips', <>
        {sector(origin, 126, 0, value ? 78 : 30, cyan)}{ray(origin, left)}{ray(origin, right)}{cue(left)}{cue(right)}</>];
    }
    case 'falcon': {
      const approach: Point[] = [[56, 168], [85, 153], [116, 135], [151, 113], [187, 90], [222, 73], [259, 61], [298, 60]];
      const at = approach[value], next = approach[value + 1], target: Point = [290, 137];
      return ['Heading follows the curve while the sightline holds the target', <>
        <polyline points={approach.map(a => a.join(',')).join(' ')} fill="none" stroke={amber} opacity=".67" strokeDasharray="4 6" />
        {ray(at, next)}{ray(at, target, cyan)}{cue(at)}{cue(target, cyan)}
        {ray([58, 188], [82, 188])}<text x="117" y="192">HEADING</text>
        {ray([194, 188], [218, 188], cyan)}<text x="259" y="192">SIGHTLINE</text>
      </>];
    }
    case 'oilbird': {
      const p = value / 100;
      return ['More layers give incoming light more chances to be caught', <>
        {[1, 3].map((count, lane) => {
          const x = 100 + lane * 160;
          return <g key={count}>
            {ray([x, 34], [x, 156], cyan, true)}
            {Array.from({ length: count }, (_, index) => <rect key={index} x={x - 48} y={64 + 27 * index} width="96" height="12" rx="6"
              fill={amber} fillOpacity={.16 + p * (1 - p) ** index * .82} stroke={amber} strokeOpacity=".75" />)}
            <circle cx={x} cy="154" r="9" fill={amber} opacity={.08 + (1 - (1 - p) ** count) * .92} />
            <text x={x} y="182">{count === 1 ? 'ONE LAYER' : 'THREE LAYERS'}</text>
          </g>;
        })}
      </>];
    }
    case 'budgerigar': {
      return ['Quicker light changes pack more events into the same interval', <>
        {[50, value].map((rate, index) => {
          const y = 73 + index * 61;
          const width = 232 / (rate / 10);
          return <g key={index}>
            <rect x="64" y={y} width="232" height="18" rx="6" fill="#142016" fillOpacity=".74" stroke={index ? amber : cyan} />
            {Array.from({ length: Math.ceil(rate / 10) }, (_, i) => <rect key={i} x={64 + i * width} y={y + 2}
              width={Math.min(width * .44, 232 - i * width)} height="14" rx="2" fill={index ? amber : cyan} opacity=".86" />)}
            <text x="180" y={y - 9}>{index ? 'ADJUSTABLE RATE' : 'REFERENCE RATE'}</text>
          </g>;
        })}
      </>];
    }
    case 'barreleye': {
      const origin: Point = [112, 153], angle = 90 - value;
      return [value === 90 ? 'The viewing axis points above the fish' : value === 0 ? 'The viewing axis points forward' : 'The narrow viewing axis swings upward', <>
        <path d="M28 155l34-14q28-39 68-28q38 7 55 34q-28 31-85 28l-38-15-34 13z" fill="#223941" fillOpacity=".5" stroke={cyan} />
        <path d="M86 133q30-27 60-10l20 22" fill="none" stroke={cyan} strokeDasharray="4 5" />
        {sector(origin, 116, angle, 17)}
        <g transform={`rotate(${angle} 112 153)`}><rect x="104" y="126" width="16" height="26" rx="5"
          stroke={amber} fill="#abc6a5" fillOpacity=".35" /><path d="M104 132h16" stroke={amber} /></g>
        <text x="113" y="25">ABOVE</text><text x="268" y="154">FORWARD</text>
      </>];
    }
    case 'lanternfish':
      return [value ? 'Dimming the example background leaves the test flash easier to pick out' : 'Both example signals reach the unfiltered path', <>
        <defs><clipPath id="lantern-optical-region"><rect x="66" y="58" width="228" height="93" rx="21" /></clipPath></defs>
        <rect x="66" y="58" width="228" height="93" rx="21" fill="#071725" fillOpacity=".73" stroke={value ? amber : cyan} />
        <g clipPath="url(#lantern-optical-region)" opacity={value ? '.16' : '.65'}>
          {[73, 90, 107, 124, 141].map((y, i) => <path key={y} d={`M59 ${y}c54-20 76 19 132 0s72-20 110-6`} stroke={cyan}
            strokeWidth={2 + i % 3} fill="none" />)}
        </g>
        <path d="M193 85l6 13 14 5-14 5-6 13-6-13-14-5 14-5z" fill={amber} strokeWidth="0" />
        <text x="180" y="172">AUTHORED BACKGROUND AND FLASH</text>
      </>];
    case 'archerfish': {
      const at: Point = [180, 108], water = Math.asin(Math.sin(rad(value)) / 1.333) / Math.PI * 180;
      return ['The ray bends toward the perpendicular when it enters water', <>
        {ray([42, 108], [318, 108], cyan)}{ray([180, 31], [180, 185], cyan, true)}
        {ray(tip(at, 119, -value), at)}{ray(at, tip(at, 103, 180 - water))}
        {ray(at, tip(at, 121, -water), rose, true)}{cue(at)}
        {ring(tip(at, 119, -value), amber, 6)}
        <text x="279" y="95">WATERLINE</text>
      </>];
    }
    case 'hammerhead': {
      const origin: Point = [176, 164];
      return ['The brightest sector marks the shared view of both eyes', <g transform={`rotate(${value} 176 164)`}>
        {sector(origin, 112, -39, 109, cyan)}{sector(origin, 112, 39, 109, cyan)}
        {sector(origin, 112, 0, 31.7)}
        <path d="M122 162q53-18 108 0l-7 12-28-4-7 22h-24l-7-22-29 4z" fill="#183237" stroke={cyan} />
        <circle cx="130" cy="165" r="3.4" fill={amber} /><circle cx="223" cy="165" r="3.4" fill={amber} />
      </g>];
    }
    case 'loosejaw':
      return [value ? 'The extra far-red channel marks the same example prey' : 'The example prey stays in place with the far-red channel off', <>
        <path d="M49 111q23-23 57-4l-8 6-38 7 39 7-19 10-41 3 13-13z" stroke={rose} fill="#141e27" />
        {value > 0 && <>
          <defs><linearGradient id="loosejaw-beam"><stop stopColor="#ff786b" stopOpacity=".08" /><stop offset="1" stopColor="#f30049" stopOpacity=".43" /></linearGradient></defs>
          <path d="M101 114 291 76 291 145z" fill="url(#loosejaw-beam)" stroke="#ffb1aa" strokeOpacity=".48" />
          <circle cx="101" cy="114" r="6" fill="#ff978b" />
        </>}
        {plankton([246, 108], value ? rose : cyan, value ? .98 : .28)}
        <text x="246" y="166">AUTHORED PREY</text><text x="63" y="166">LIGHT ORGAN</text>
      </>];
    case 'cavefish':
      const reached = value >= 2;
      return [reached ? 'The ripple reaches the fish’s lateral line' : 'Step the ripple out from the vibrating target', <>
        {[0, 1, 2].map(i => <g key={i}>{ring([86, 102], cyan, 17 + i * 23 + value * 19, .85 - .18 * i)}</g>)}
        {cue([86, 102], cyan)}
        <path d="M176 109q26-36 63-24l46 9 25-15-7 26 7 23-25-15q-48 26-109-4z" fill="#203537" fillOpacity=".68" stroke={cyan} />
        <path d="M188 110 Q243 96 291 106" fill="none" stroke={reached ? amber : cyan} strokeWidth={reached ? 3.2 : 1.6}
          strokeDasharray={reached ? '3 4' : '2 6'} opacity={reached ? 1 : .55} />
        <text x="250" y="151">LATERAL LINE</text>
      </>];
    case 'zebrafish': {
      const origin: Point = [103, 156], prey: Point = [198, 68];
      return [value ? 'Added UV makes the same example prey stand out in this test region' : 'The same authored prey is faint in the visible-light example', <>
        {sector(origin, 136, 48, 32, lilac)}
        <path d="M35 164q35-2 58-16 19-8 31 6-7 17-29 12l-60 4z" fill="#385b59" stroke={cyan} />
        <circle cx="104" cy="155" r="4" fill={cyan} />
        {value > 0 && ray(origin, prey, lilac, true)}
        {plankton(prey, value ? lilac : cyan, value ? 1 : .31)}
        <text x="224" y="37">SAME TEST PREY</text>
      </>];
    }
  }
}

function EagleDetail({ angle }: { angle: number }) {
  const [source, setSource] = useState<HTMLImageElement>();
  const reference = useRef<HTMLCanvasElement>(null);
  const study = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const image = new Image();
    let active = true;
    image.src = asset('eagle-rooftops.webp');
    image.decode().then(() => { if (active) setSource(image); }).catch(() => {});
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!source) return;
    // Step down to limit aliasing before resampling to the nominal Nyquist grid.
    const scratch = [document.createElement('canvas'), document.createElement('canvas')];
    for (const [canvas, cutoff] of [[reference.current, 30], [study.current, 132]] as const) {
      const output = canvas?.getContext('2d');
      if (!canvas || !output) continue;
      const target = Math.min(source.naturalWidth, Math.max(2, Math.floor(2 * cutoff * angle)));
      let image: HTMLImageElement | HTMLCanvasElement = source;
      for (let width = source.naturalWidth, index = 0; width > target; index++) {
        width = Math.max(target, Math.ceil(width / 2));
        const next = scratch[index % 2];
        next.width = width;
        next.height = Math.round(width * source.naturalHeight / source.naturalWidth);
        const context = next.getContext('2d')!;
        context.imageSmoothingQuality = 'high';
        context.drawImage(image, 0, 0, next.width, next.height);
        image = next;
      }
      output.drawImage(image, 0, 0, canvas.width, canvas.height);
      canvas.dataset.samples = String(target);
    }
  }, [source, angle]);

  return <figure className="photo-study eagle-detail">
    <div className="photo-study-pair">
      <div><canvas width="400" height="250" ref={reference} role="img" aria-label="Valley rooftops sampled at a 30 cycles per degree reference limit" /><span>Reference</span></div>
      <div><canvas width="400" height="250" ref={study} role="img" aria-label="The same rooftops sampled at 132 cycles per degree from the eagle study" /><span>Study-based limit</span></div>
    </div>
    <figcaption>Sampling illustration · same valley rooftops</figcaption>
  </figure>;
}

function PhotoCue({ kind, value }: { kind: 'goldfish' | 'aperture'; value: number }) {
  if (kind === 'aperture') return <figure className="photo-study photo-study--small">
    <svg viewBox="0 0 360 155" role="img" aria-label="The same poppy stems with a round or vertical slit defocus kernel">
      <defs><filter id="scene-cat-aperture"><feGaussianBlur stdDeviation={value ? '1.0 5.3' : '3.4'} /></filter></defs>
      <image href={asset('cat-stem-detail.webp')} width="360" height="155" filter="url(#scene-cat-aperture)" />
    </svg><figcaption>Optical illustration · {value ? 'vertical slit' : 'round aperture'}</figcaption>
  </figure>;
  const light = [[1, 1, 1], [.53, .72, 1], [1, .76, .40]][value];
  return <figure className="photo-study">
    <svg viewBox="0 0 360 113" role="img" aria-label="The same river stones under example lighting and a normalized reference">
      <defs><filter id="scene-stone-light"><feComponentTransfer>
        <feFuncR type="linear" slope={light[0]} /><feFuncG type="linear" slope={light[1]} /><feFuncB type="linear" slope={light[2]} />
      </feComponentTransfer></filter></defs>
      <image href={asset('goldfish-stone-detail.webp')} width="177" height="113" filter="url(#scene-stone-light)" />
      <image href={asset('goldfish-stone-detail.webp')} x="183" width="177" height="113" />
    </svg>
    <div className="photo-study-key"><span>Example light</span><span>Normalized reference</span></div>
    <figcaption>Colour constancy illustration</figcaption>
  </figure>;
}

export function SceneIllustration({ kind, value, secondaryValue, scene, mode, split, selectorVisible }: {
  kind: Illustration; value: number; secondaryValue: number; scene: Scene; mode: Comparison; split: number; selectorVisible: boolean;
}) {
  const start = mode === 'single' ? 0 : mode === 'side' ? 50 : split;
  const custom = kind === 'eagle' || kind === 'goldfish' || kind === 'aperture' || kind === 'thermal' || kind === 'triggerfish';
  const example = kind !== 'bee' && !custom ? illustration(kind, value) : undefined;
  return <div className={`scene-illustration scene-illustration--${mode}${selectorVisible ? ' scene-illustration--rail' : ''}`}
    style={{ '--view-start': `${start}%` } as CSSProperties} data-scene-illustration={kind} data-value={value} hidden={start >= 100}>
    {kind === 'thermal' ? <ThermalContrast scene={scene} mode={mode} prey={value} ambient={secondaryValue} /> : kind === 'bee' ? <>
      {value > 0 && <img className="scene-bandpass" src={asset('honeybee-uv-640.webp')}
        srcSet={srcSet('honeybee-uv', [640, 1180])} sizes="100vw"
        alt="The same Rudbeckia photographed through a UV bandpass filter, displayed in false colour" />}
      <div className="scene-example scene-example--bee"><p className="example-label">{value ? 'UV photograph · false colour' : 'Visible-light photograph'}</p></div>
    </> : <div className={`scene-example${kind === 'archerfish' ? ' scene-example--waterline' : ''}`}>
      {kind === 'eagle' ? <EagleDetail angle={value} /> : kind === 'goldfish' || kind === 'aperture' ? <PhotoCue kind={kind} value={value} /> :
        kind === 'triggerfish' ? <TriggerfishPatterns frequency={value} /> :
        <figure className="cue-study">
          <svg viewBox="0 0 360 208" className="cue-study-art" aria-hidden="true">{example?.[1]}</svg>
          <figcaption className="example-label">{kind === 'cavefish' ? 'Nonvisual illustration' : 'Illustration'}<span>{example?.[0]}</span></figcaption>
        </figure>}
    </div>}
  </div>;
}
