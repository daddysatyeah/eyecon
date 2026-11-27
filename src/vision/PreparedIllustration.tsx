import { useState, type ReactNode } from 'react';
import { asset, srcSet } from '../library';
import { adjustmentText, type Adjustment, type Illustration } from '../perspective-types';

type Point = readonly [number, number];
type Diagram = { title: string; summary: string; content: ReactNode };

const signal = '#deeba5';
const blue = '#91b9d6';
const red = '#e99785';
const violet = '#c1a8ee';
const line = '#727977';
const text = '#f0f0f0';
const panel = '#242926';

const radians = (degrees: number) => degrees * Math.PI / 180;
const point = (origin: Point, distance: number, degrees: number): Point => [origin[0] + distance * Math.sin(radians(degrees)), origin[1] - distance * Math.cos(radians(degrees))];
const xy = (p: Point) => p.join(',');
const path = (p: Point[]) => p.map(xy).join(' ');
const percent = (p: number) => `${Math.round(p * 100)}%`;
const fixed = (p: number, precision = 1) => Number(p.toFixed(precision));

function Label({ at: [x, y], children, color = text, anchor = 'start' }: { at: Point; children: ReactNode; color?: string; anchor?: 'start' | 'middle' | 'end' }) {
  return <text x={x} y={y} fill={color} textAnchor={anchor}>{children}</text>;
}

function Ray({ from, to, color = line, width = 1.5, dashed = false }: { from: Point; to: Point; color?: string; width?: number; dashed?: boolean }) {
  return <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={color} strokeWidth={width} strokeDasharray={dashed ? '4 4' : undefined} />;
}

function Marker({ at, color = signal, r = 4, outline = false }: { at: Point; color?: string; r?: number; outline?: boolean }) {
  return <circle cx={at[0]} cy={at[1]} r={r} fill={outline ? 'none' : color} stroke={color} strokeWidth={outline ? 1.7 : 0} />;
}

function Wedge({ at, start, end, radius, color = signal }: { at: Point; start: number; end: number; radius: number; color?: string }) {
  const left = point(at, radius, start), right = point(at, radius, end);
  return <path d={`M${xy(at)} L${xy(left)} A${radius},${radius} 0 ${end - start > 180 ? 1 : 0} 1 ${xy(right)} Z`}
    fill={color} fillOpacity=".19" stroke={color} strokeWidth="1.2" />;
}

function Bar({ label, value, y, color = signal, display = percent(value) }: { label: string; value: number; y: number; color?: string; display?: string }) {
  return <>
    <Label at={[15, y]}>{label}</Label><Label at={[305, y]} anchor="end" color={color}>{display}</Label>
    <rect x="15" y={y + 8} width="290" height="8" rx="4" fill={panel} />
    <rect x="15" y={y + 8} width={290 * Math.min(1, Math.max(0, value))} height="8" rx="4" fill={color} />
  </>;
}

function Grating({ y, cycles, active, tinted = false }: { y: number; cycles: number; active: boolean; tinted?: boolean }) {
  const width = 290 / Math.max(2, Math.round(cycles) * 2);
  const colors = tinted ? ['#62a2aa', '#a56b78'] : ['#b8bab4', '#434642'];
  return <>
    <rect x="15" y={y} width="290" height="23" rx="2" fill={tinted ? '#817f83' : '#7b7e78'} />
    {active && Array.from({ length: Math.round(cycles) * 2 }, (_, i) =>
      <rect key={i} x={15 + i * width} y={y} width={width + .15} height="23" fill={colors[i % 2]} />)}
  </>;
}

function spectrum(fn: (t: number) => number) {
  return `M${Array.from({ length: 51 }, (_, i) => `${15 + i * 5.8},${fixed(105 - 68 * fn(i / 50), 2)}`).join(' L')}`;
}

const gaussian = (x: number, center: number, sigma: number) => Math.exp(-.5 * ((x - center) / sigma) ** 2);

function diagram(kind: Exclude<Illustration, 'bee'>, value: number): Diagram {
  switch (kind) {
    case 'stereo': {
      const eyes = value === 1 ? [-1, 1] : value === 0 ? [-1] : [1];
      return { title: 'Disparity between eyes', summary: value === 1 ? 'The near marker shifts more between the two projections than the far marker.' : 'One view retains pictorial cues. Both projections are needed to compare disparity.', content: <>
        {eyes.map((eye, i) => {
          const y = 26 + i * 56;
          return <g key={eye}><rect x="14" y={y - 13} width="292" height="43" rx="5" fill={panel} />
            <Label at={[26, y + 12]}>{eye < 0 ? 'LEFT' : 'RIGHT'}</Label>
            <Marker at={[161 + eye * 24, y + 7]} color={signal} r={7} /><Marker at={[233 + eye * 5, y + 7]} color={blue} r={4} />
          </g>;
        })}
        <Label at={[16, 139]} color={signal}>● Near marker</Label><Label at={[172, 139]} color={blue}>● Far marker</Label>
      </> };
    }
    case 'aperture': return { title: 'Aperture and edge detail', summary: value ? 'The elongated blur spreads light across horizontal edges more than across vertical edges.' : 'The round aperture spreads the authored defocus equally in both directions.', content: <>
      <defs><filter id="aperture-blur"><feGaussianBlur stdDeviation={value ? '1.3 9.0' : '4.8'} /></filter></defs>
      <Label at={[100, 20]} anchor="middle">APERTURE</Label><Label at={[231, 20]} anchor="middle">DEFOCUSED EDGES</Label>
      <ellipse cx="100" cy="80" rx={value ? 9 : 31} ry="31" fill={blue} fillOpacity=".28" stroke={blue} />
      <rect x="193" y="43" width="76" height="76" rx="9" fill={panel} />
      <path d="M206 80H257 M231 55V106" stroke={signal} strokeWidth="6" filter="url(#aperture-blur)" />
    </> };
    case 'chameleon': {
      const left: Point = [135, 102], right: Point = [185, 102], centre: Point = [160, 31];
      const a: Point = value ? centre : [53, 45], b: Point = value ? centre : [267, 45];
      return { title: 'Coordination of two eyes', summary: value ? 'Both gaze directions converge onto the same target.' : 'Each gaze direction is aimed at a different target.', content: <>
        <ellipse cx="160" cy="106" rx="53" ry="24" fill={panel} stroke={line} />
        <Ray from={left} to={a} color={signal} width={2} /><Ray from={right} to={b} color={blue} width={2} />
        <Marker at={left} /><Marker at={right} color={blue} /><Marker at={a} r={7} outline /><Marker at={b} r={7} outline color={blue} />
        <Label at={[160, 143]} anchor="middle">TWO GAZE DIRECTIONS</Label>
      </> };
    }
    case 'thermal': {
      const ratio = ((273.15 + value) / 295.15) ** 4;
      const difference = `${ratio >= 1 ? '+' : '−'}${fixed(Math.abs(ratio - 1) * 100)}%`;
      return { title: 'Ideal thermal contrast', summary: `The example target emits ${difference} relative to a 22 °C background under the blackbody assumption.`, content: <>
        <Bar label="Background · 22 °C" value={1 / 1.27} y={30} display="1.00×" color={blue} />
        <Bar label={`Target · ${value} °C`} value={ratio / 1.27} y={73} display={`${ratio.toFixed(2)}×`} color={red} />
        <Label at={[15, 131]} color={signal}>AUTHORED TEMPERATURES · NO THERMAL IMAGE</Label>
      </> };
    }
    case 'dragonfly': {
      const a: Point[] = [[27, 105], [53, 97], [80, 92], [108, 81], [146, 68], [187, 50], [227, 36], [270, 24]];
      const b: Point[] = [[34, 34], [77, 45], [104, 54], [133, 66], [172, 79], [210, 89], [246, 108], [285, 112]];
      return { title: 'Tracking one moving target', summary: `At step ${value}, the selected trace follows one trajectory and projects a region ahead.`, content: <>
        <polyline points={path(a)} fill="none" stroke={line} strokeDasharray="3 4" /><polyline points={path(b)} fill="none" stroke={line} strokeDasharray="3 4" />
        <polyline points={path(a.slice(0, value + 1))} fill="none" stroke={signal} strokeWidth="2.5" />
        <Ray from={a[value]} to={a[value + 1]} color={signal} dashed /><Marker at={a[value + 1]} r={13} outline /><Marker at={a[value]} /><Marker at={b[value]} color={blue} outline />
        <Label at={[16, 140]} color={signal}>SELECTED</Label><Label at={[305, 140]} anchor="end" color={blue}>ALTERNATE TARGET</Label>
      </> };
    }
    case 'polarization': {
      const a = Math.cos(radians(value)) ** 2, b = Math.sin(radians(value)) ** 2;
      return { title: 'Orthogonal polarization', summary: `At ${value}°, an ideal analyzer transmits ${percent(a)} of patch A and ${percent(b)} of patch B.`, content: <>
        <Bar label="Patch A · 0° orientation" value={a} y={31} color={signal} />
        <Bar label="Patch B · 90° orientation" value={b} y={76} color={blue} />
        <Label at={[15, 132]}>IDEAL ANALYZER · COS² TRANSMISSION</Label>
      </> };
    }
    case 'mantis': {
      const x = (n: number) => 22 + (n - 490) * 3.05;
      return { title: 'Wavelength discrimination', summary: `The authored markers are ${value} nm apart. The study found roughly 12–25 nm thresholds in tested visible pairs.`, content: <>
        <Ray from={[22, 80]} to={[296, 80]} />
        {[490, 510, 530, 550, 570].map(n => <g key={n}><Ray from={[x(n), 76]} to={[x(n), 85]} /><Label at={[x(n), 101]} anchor="middle">{n}</Label></g>)}
        <Marker at={[x(510), 80]} color={blue} r={6} /><Marker at={[x(510 + value), 80]} r={6} />
        <Ray from={[x(510), 56]} to={[x(510 + value), 56]} color={signal} /><Label at={[(x(510) + x(510 + value)) / 2, 47]} anchor="middle">{value} nm</Label>
        <Label at={[15, 134]}>STUDY RANGE · APPROX. 12–25 nm</Label>
      </> };
    }
    case 'eagle': return { title: 'Resolving a grating', summary: `${value} cycles per degree compared with a measured maximum range of 132–143 cycles per degree under test conditions.`, content: <>
      <Label at={[15, 24]}>AUTHORED LAB GRATING</Label><Grating y={35} cycles={2 + value / 9} active={value <= 143} />
      <rect x={22 + 272 * 132 / 180} y="85" width={272 * 11 / 180} height="16" fill={signal} fillOpacity=".3" />
      <Ray from={[22, 101]} to={[294, 101]} /><Marker at={[22 + 272 * value / 180, 101]} />
      <Label at={[15, 129]}>MEASURED MAXIMUM · 132–143 CYCLES/°</Label>
    </> };
    case 'woodcock': {
      const at: Point = [160, 73];
      return { title: 'Direction of field coverage', summary: value ? 'The rearward sector is highlighted in the probing orientation.' : 'The diagram shows both lateral fields and their extension behind the bill.', content: <>
        <Wedge at={at} start={8} end={183} radius={59} color={blue} /><Wedge at={at} start={177} end={352} radius={59} color={line} />
        {value > 0 && <Wedge at={at} start={143} end={217} radius={62} color={signal} />}
        <Marker at={at} r={7} /><Ray from={at} to={[160, 49]} color={signal} width={2} />
        <Label at={[63, 25]}>BILL AXIS</Label><Label at={[245, 134]} anchor="end">REARWARD</Label>
      </> };
    }
    case 'hummingbird': {
      const uv = value ? .75 : .23, r = value ? .22 : .71;
      return { title: 'Ultraviolet plus red', summary: `The tested mixture used about ${percent(uv)} UV and ${percent(r)} red relative cone excitation.`, content: <>
        <Bar label="UV cone excitation" value={uv} y={28} color={violet} /><Bar label="Red cone excitation" value={r} y={70} color={red} />
        <Label at={[15, 130]}>EXPERIMENTAL MIXTURE · FIG. 2C</Label>
      </> };
    }
    case 'starling': {
      const origin: Point = [160, 112];
      return { title: 'Looking toward the bill tips', summary: value ? 'The illustrated probing field includes both open bill tips.' : 'The illustrated forward field falls between the spread bill tips.', content: <>
        <Wedge at={origin} start={value ? -40 : -15} end={value ? 40 : 15} radius={92} color={blue} />
        <Ray from={origin} to={[128, 54]} color={signal} width={2} /><Ray from={origin} to={[192, 54]} color={signal} width={2} />
        <Marker at={[128, 54]} r={5} /><Marker at={[192, 54]} r={5} />
        <Label at={[160, 138]} anchor="middle">OPEN BILL · SCHEMATIC</Label>
      </> };
    }
    case 'falcon': {
      const points: Point[] = [[23, 117], [57, 106], [91, 88], [131, 65], [172, 47], [210, 33], [246, 27], [281, 29]];
      const current = points[value], next = points[value + 1], target: Point = [252, 95];
      const heading: Point = [current[0] + (next[0] - current[0]) * 1.5, current[1] + (next[1] - current[1]) * 1.5];
      return { title: 'Heading and off-axis sightline', summary: `At approach step ${value}, the heading follows the curve. The target lies on a separate sightline.`, content: <>
        <polyline points={path(points)} fill="none" stroke={line} strokeDasharray="4 5" />
        <Ray from={current} to={heading} color={signal} width={2.5} /><Ray from={current} to={target} color={blue} width={2} />
        <Marker at={current} /><Marker at={target} r={6} color={blue} outline />
        <Label at={[15, 140]} color={signal}>HEADING</Label><Label at={[303, 140]} anchor="end" color={blue}>TARGET SIGHTLINE</Label>
      </> };
    }
    case 'oilbird': {
      const p = value / 100, triple = 1 - (1 - p) ** 3;
      return { title: 'Layered photon capture', summary: `With ${percent(p)} illustrative capture per layer, the ideal independent-layer example gives ${percent(triple)} over three layers.`, content: <>
        <Bar label="One absorber layer" value={p} y={29} color={blue} /><Bar label="Three independent layers" value={triple} y={73} />
        <Label at={[15, 130]}>IDEALIZED CHANCE OF AT LEAST ONE CAPTURE</Label>
      </> };
    }
    case 'budgerigar': {
      const cycles = Math.max(2, Math.round(value / 8));
      const width = 288 / cycles;
      const trace = `M16,101 ${Array.from({ length: cycles }, (_, i) => `V45 H${16 + (i + .5) * width} V101 H${16 + (i + 1) * width}`).join(' ')}`;
      return { title: 'A stationary time trace', summary: `${value} Hz selected. One bird reached 93 Hz at 3500 cd/m² in the cited experiment.`, content: <>
        <Ray from={[16, 101]} to={[304, 101]} /><path d={trace} fill="none" stroke={signal} strokeWidth="1.6" />
        <Label at={[16, 27]}>{value} Hz · TIME TRACE</Label><Label at={[16, 130]}>93 Hz · HIGHEST OBSERVED IN ONE BIRD</Label>
      </> };
    }
    case 'barreleye': {
      const origin: Point = [153, 88], bearing = 90 - value;
      return { title: 'Upward or forward optical axis', summary: `The authored axis is ${value}° above the forward direction. The endpoints depict observed eye orientations.`, content: <>
        <path d="M115 104 Q128 57 174 62 Q208 66 230 93 Q189 113 115 104Z" fill={panel} stroke={line} />
        <Ray from={origin} to={point(origin, 72, 0)} dashed /><Ray from={origin} to={point(origin, 85, 90)} dashed />
        <Wedge at={origin} start={bearing - 8} end={bearing + 8} radius={76} />
        <Marker at={origin} /><Label at={[113, 19]}>UPWARD</Label><Label at={[240, 92]}>FORWARD</Label>
      </> };
    }
    case 'goldfish': {
      const illuminant = [[1, 1, 1], [.53, .72, 1], [1, .76, .40]][value];
      const reflectances = [[.71, .38, .24], [.2, .63, .51], [.73, .71, .4], [.33, .39, .7]];
      function patches(light: number[], y: number) {
        return reflectances.map((color, i) => <rect key={i} x={16 + i * 74} y={y} width="66" height="27" rx="4" fill={`rgb(${color.map((n, channel) => Math.round((n * light[channel]) ** (1 / 2.2) * 255)).join(',')})`} />);
      }
      return { title: 'One surface, different light', summary: `${['Neutral', 'Blue-weighted', 'Longwave-weighted'][value]} illumination changes the signals. Gain normalization recovers the reference patches in this ideal example.`, content: <>
        <Label at={[16, 20]}>CAPTURED SIGNAL</Label>{patches(illuminant, 30)}
        <Label at={[16, 88]}>ILLUMINANT-NORMALIZED REFERENCE</Label>{patches([1, 1, 1], 99)}
      </> };
    }
    case 'lanternfish': {
      const filter = (t: number) => value ? 1 - .67 * gaussian(t, .32, .19) : 1;
      return { title: 'A local shortwave filter', summary: value ? 'A schematic yellow filter reduces the shortwave portion. Its absorption peak is anchored to the reported 439 nm measurement.' : 'Two authored spectra enter the unfiltered optical path.', content: <>
        <Ray from={[15, 105]} to={[305, 105]} /><Ray from={[108, 26]} to={[108, 105]} color={line} dashed />
        <path d={spectrum(t => .94 * gaussian(t, .31, .19) * filter(t))} stroke={blue} strokeWidth="2" fill="none" />
        <path d={spectrum(t => .68 * gaussian(t, .55, .15) * filter(t))} stroke={signal} strokeWidth="2" fill="none" />
        <Label at={[112, 25]}>439 nm</Label><Label at={[16, 134]} color={blue}>BACKGROUND</Label><Label at={[305, 134]} anchor="end" color={signal}>SIGNAL EXAMPLE</Label>
      </> };
    }
    case 'archerfish': {
      const water = Math.asin(Math.sin(radians(value)) / 1.333) * 180 / Math.PI;
      const at: Point = [160, 66];
      return { title: 'Refraction at the waterline', summary: `An air incidence angle of ${value}° bends to ${fixed(water)}° in water, measured from the surface normal.`, content: <>
        <rect x="15" y="66" width="290" height="71" fill={blue} fillOpacity=".13" />
        <Ray from={[15, 66]} to={[305, 66]} color={blue} /><Ray from={[160, 13]} to={[160, 137]} color={line} dashed />
        <Ray from={point(at, 54, -value)} to={at} color={signal} width={2.4} /><Ray from={at} to={point(at, 66, 180 - water)} color={signal} width={2.4} />
        <Ray from={at} to={point(at, 61, 180 - value)} color={line} dashed />
        <Label at={[16, 23]}>AIR · {value}°</Label><Label at={[16, 125]}>WATER · {fixed(water)}°</Label>
      </> };
    }
    case 'hammerhead': {
      const origin: Point = [160, 103];
      return { title: 'Anterior binocular overlap', summary: `The heading is ${value}°. The physiological measurement gives a mean shared wedge of 31.7°.`, content: <>
        <ellipse cx="160" cy="112" rx="47" ry="13" fill={panel} stroke={line} />
        <Wedge at={origin} start={value - 15.85} end={value + 15.85} radius={76} />
        <Ray from={origin} to={point(origin, 79, value)} color={signal} dashed />
        <Marker at={[121, 111]} color={blue} /><Marker at={[199, 111]} color={blue} />
        <Label at={[160, 143]} anchor="middle">31.7° MEAN ANTERIOR OVERLAP</Label>
      </> };
    }
    case 'triggerfish': {
      const cycles = 2 + value * 2;
      return { title: 'Colour and luminance detail', summary: `${value} cycles per degree. The 62%-correct thresholds were 3.94 for black–white, 1.71 for green–yellow and 1.89 for pink–purple.`, content: <>
        <Label at={[15, 19]}>LUMINANCE · 3.94 CYCLES/°</Label><Grating y={29} cycles={cycles} active={value <= 3.94} />
        <Label at={[15, 85]}>COLOUR EXAMPLE · 1.71 CYCLES/°</Label><Grating y={95} cycles={cycles} active={value <= 1.71} tinted />
      </> };
    }
    case 'loosejaw': {
      const x = value ? 263 : 89;
      return { title: 'An additional longwave channel', summary: value ? 'The authored far-red signal overlaps the region of enhanced longwave sensitivity.' : 'The shorter-wavelength example falls in the blue-green sensing region.', content: <>
        <Ray from={[15, 105]} to={[305, 105]} />
        <path d={spectrum(t => .9 * gaussian(t, .26, .17))} stroke={blue} strokeWidth="2" fill="none" />
        <path d={spectrum(t => .62 * gaussian(t, .77, .15))} stroke={red} strokeWidth="2" fill="none" />
        <Ray from={[x, 26]} to={[x, 106]} color={signal} width={2} dashed />
        <Label at={[15, 130]} color={blue}>BLUE-GREEN</Label><Label at={[305, 130]} anchor="end" color={red}>FAR RED</Label>
      </> };
    }
    case 'cavefish': {
      const wave: Point = [93, 71];
      return { title: 'A lateral-line cue', summary: `Wave position ${value}. The cited Pachón study reports attraction around a 35 Hz experimental stimulus.`, content: <>
        {[0, 1, 2, 3].map(i => <Marker key={i} at={wave} r={9 + i * 14 + value * 1.5} outline color={i % 2 ? line : blue} />)}
        <ellipse cx="227" cy="75" rx="58" ry="22" fill={panel} stroke={line} />
        <path d="M179 75 Q224 63 272 75" fill="none" stroke={signal} strokeWidth="2" strokeDasharray="3 4" />
        <Marker at={wave} color={blue} /><Label at={[15, 143]} color={blue}>VIBRATING TARGET</Label><Label at={[305, 143]} color={signal} anchor="end">LATERAL LINE</Label>
      </> };
    }
    case 'zebrafish': {
      const origin: Point = [98, 108], prey: Point = [202, 45];
      return { title: 'A UV-sensitive inspection region', summary: value ? 'The separate UV test cue is shown in the upper-frontal region. The study compared LEDs near 374 and 507 nm.' : 'The visible-light condition is shown without the additional UV test cue.', content: <>
        <Wedge at={origin} start={43} end={73} radius={130} color={violet} />
        <ellipse cx="78" cy="110" rx="34" ry="12" fill={panel} stroke={line} /><Marker at={origin} color={blue} />
        {value > 0 && <><Ray from={origin} to={prey} color={violet} dashed /><Marker at={prey} r={8} color={violet} outline /></>}
        <Marker at={[245, 89]} r={5} color={blue} /><Label at={[302, 33]} anchor="end" color={violet}>UV TEST REGION</Label>
        <Label at={[16, 143]}>AUTHORED CUES · 374 AND 507 nm LED EXAMPLES</Label>
      </> };
    }
  }
}

export function PreparedIllustration({ kind, adjustment }: {
  kind: Illustration; adjustment: Adjustment;
}) {
  const [value, setValue] = useState(adjustment.initial);
  const details = kind === 'bee' ? undefined : diagram(kind, value);

  return <details className="study-details" data-study={kind}>
    <summary>{kind === 'eagle' ? 'Open the grating study' : kind === 'bee' ? 'Inspect the paired photographs' : 'Open the detailed illustration'}</summary>
    <figure className={`prepared-figure glass${kind === 'bee' ? ' prepared-figure--photo' : ''}`}>
      <figcaption><small>{kind === 'bee' ? 'Paired photographic evidence' : 'Prepared illustration'}</small>
        <strong>{details?.title ?? (value ? 'UV-bandpass photograph' : 'Visible photograph')}</strong></figcaption>
      {details ? <svg viewBox="0 0 320 152" role="img" aria-label={details.summary}>{details.content}</svg> :
        <img src={asset(`honeybee-${value ? 'uv' : 'visible'}-640.webp`)}
          srcSet={srcSet(`honeybee-${value ? 'uv' : 'visible'}`, [640, 1180])} sizes="340px"
          alt={value ? 'UV-bandpass capture of the same Rudbeckia flower showing a dark central guide in false colour.' : 'Visible-light capture of the same yellow Rudbeckia flower.'} />}
      <p className="prepared-summary">{details?.summary ?? 'Matched flower capture. Display colours identify the recorded channel.'}</p>
    </figure>
    <div className="adjustment">
      <label htmlFor="study-adjustment">{adjustment.label}</label>
      <output htmlFor="study-adjustment">{adjustmentText(adjustment, value)}</output>
      <input id="study-adjustment" type="range" min={adjustment.min} max={adjustment.max} step={adjustment.step}
        value={value} aria-valuetext={adjustmentText(adjustment, value)} onChange={event => setValue(event.currentTarget.valueAsNumber)} />
    </div>
  </details>;
}
