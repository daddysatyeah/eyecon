import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { readFile, stat, writeFile } from 'node:fs/promises';
import { promisify } from 'node:util';
import { chromium } from 'playwright';
import ts from 'typescript';

const run = promisify(execFile);
const origin = process.argv[2] ?? 'http://127.0.0.1:4191/';
const output = process.argv[3] ?? '.preview/phase5-audio.json';
const source = await readFile('src/experiences/soundscapes.ts', 'utf8');
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } });
const { soundscapes } = await import('data:text/javascript;base64,' + Buffer.from(outputText).toString('base64'));
const names = soundscapes.flatMap(sound => [sound.bed, ...sound.accents.map(cue => cue.file)]);
assert.equal(new Set(names).size, 18);

async function edgePeak(file, start) {
  const { stdout } = await run('ffmpeg', ['-v', 'error', '-ss', start.toFixed(4), '-i', file, '-t', '0.03',
    '-f', 'f32le', '-acodec', 'pcm_f32le', 'pipe:1'], { encoding: 'buffer', windowsHide: true });
  assert(stdout.byteLength > 0);
  let peak = 0;
  for (let offset = 0; offset < stdout.byteLength; offset += 4) peak = Math.max(peak, Math.abs(stdout.readFloatLE(offset)));
  return peak ? +(20 * Math.log10(peak)).toFixed(2) : null;
}

const assets = [];
for (const name of names) {
  const file = `public/media/audio/${name}.m4a`;
  const { stdout } = await run('ffprobe', ['-v', 'error', '-select_streams', 'a:0', '-show_entries',
    'stream=codec_name,channels,sample_rate:format=duration', '-of', 'json', file], { windowsHide: true });
  const data = JSON.parse(stdout);
  const track = data.streams[0];
  const duration = Number(data.format.duration);
  const { stderr } = await run('ffmpeg', ['-hide_banner', '-nostats', '-xerror', '-i', file,
    '-af', 'ebur128=peak=true:framelog=verbose', '-f', 'null', '-'], { windowsHide: true });
  const summary = stderr.slice(stderr.lastIndexOf('Summary:'));
  const lufs = Number(/I:\s+(-?[\d.]+) LUFS/.exec(summary)?.[1]);
  const peak = Number(/Peak:\s+(-?[\d.]+) dBFS/.exec(summary)?.[1]);
  assert(Number.isFinite(lufs) && Number.isFinite(peak) && peak < 0, name);
  const bed = name.endsWith('-bed');
  assert.equal(track.channels, bed ? 2 : 1);
  assets.push({ name, ...track, duration, bytes: (await stat(file)).size, integratedLUFS: lufs, truePeakDbtp: peak,
    ...(bed ? { first30msPeakDbfs: await edgePeak(file, 0), last30msPeakDbfs: await edgePeak(file, duration - .03) } : {}) });
}

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.goto(origin);
  const position = await page.evaluate(async cues => {
    const results = [];
    for (const cue of cues) {
      const stream = await fetch(new URL(`media/audio/${cue.file}.m4a`, document.baseURI));
      if (!stream.ok) throw Error(cue.file);
      const decoder = new OfflineAudioContext(2, 48_000, 48_000);
      const buffer = await decoder.decodeAudioData(await stream.arrayBuffer());
      async function sample(x, z) {
        const context = new OfflineAudioContext(2, 96_000, 48_000);
        const source = context.createBufferSource();
        source.buffer = buffer;
        const pan = new PannerNode(context, { panningModel: 'HRTF', distanceModel: 'inverse', positionX: x,
          positionY: 0, positionZ: z, rolloffFactor: .72, refDistance: 1.6, maxDistance: 35 });
        source.connect(pan).connect(context.destination);
        source.start();
        const rendered = await context.startRendering();
        const energy = channel => rendered.getChannelData(channel).reduce((sum, sample) => sum + sample ** 2, 0);
        const left = energy(0);
        const right = energy(1);
        return { directionalDb: +(10 * Math.log10(left / right)).toFixed(2), energy: left + right };
      }
      const authored = await sample(cue.x, cue.z);
      const distant = await sample(cue.x * 2, cue.z * 2);
      const opposite = cue.moving ? (await sample(-cue.x, cue.z * 1.7)).directionalDb : null;
      results.push({ cue: cue.file, x: cue.x, z: cue.z, duration: +buffer.duration.toFixed(2),
        leftVsRightDb: authored.directionalDb, oppositeLeftVsRightDb: opposite,
        doubledDistanceRelativeDb: +(10 * Math.log10(distant.energy / authored.energy)).toFixed(2) });
    }
    return results;
  }, soundscapes.flatMap(sound => sound.accents));
  for (const cue of position) {
    assert(cue.leftVsRightDb * cue.x < 0, cue.cue);
    assert(cue.doubledDistanceRelativeDb < 0, cue.cue);
    if (cue.oppositeLeftVsRightDb !== null) assert(cue.oppositeLeftVsRightDb * cue.x > 0, cue.cue);
  }
  await writeFile(output, JSON.stringify({ browser: browser.version(), assets, position }, null, 2) + '\n');
  console.log(`${assets.length} full decodes and ${position.length} HRTF position and distance checks passed`);
} finally { await browser.close(); }
