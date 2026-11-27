import assert from 'node:assert/strict';
import { access, readFile, readdir, writeFile } from 'node:fs/promises';
import ts from 'typescript';
import { readLibrary } from './read-library.mjs';

const { scenes, perspectives } = await readLibrary();
const output = process.argv[2] ?? '.preview/phase5-references.json';
const offline = process.argv.includes('--offline');
const run = new Map();
const source = await readFile('SCIENTIFIC-REFERENCES.md', 'utf8');
const normalize = value => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const sections = source.split('\n').filter(line => line.startsWith('### ')).map(normalize);

function note(url, label, scope) {
  const parsed = new URL(url);
  assert.equal(parsed.protocol, 'https:', url);
  assert(!parsed.username && !parsed.password, url);
  const row = run.get(url) ?? { url, uses: [] };
  row.uses.push({ label, scope });
  run.set(url, row);
}

const catalogue = [];
for (const item of perspectives) {
  assert(item.description && item.method && item.limitation && item.sources.length, item.id);
  assert(sections.some(heading => heading.startsWith(normalize(`### ${item.name}`))), item.name);
  const scene = scenes[item.scene];
  assert(scene?.alt && scene.widths.length, item.id);
  await access(`public/media/perspectives/${item.id}.webp`);
  for (const width of scene.widths) await access(`public/media/${scene.id}-${width}.webp`);
  if (scene.depth) await access(`public/media/${scene.depth.file}`);
  for (const entry of item.sources) note(entry.url, entry.label, item.id);
  catalogue.push({ id: item.id, category: item.category, name: item.name, taxon: item.taxon ?? null,
    scene: item.scene, representation: item.standalone ? 'standalone study' : item.illustration ? 'authored or paired study'
      : item.effect === 'reference' ? 'photographic reference' : item.otherwiseIllustrative ? 'illustrative transformation' : 'visual model',
    references: item.sources.length });
}
assert.equal(catalogue.length, 42);
assert.deepEqual(catalogue.reduce((counts, item) => ({ ...counts, [item.category]: (counts[item.category] ?? 0) + 1 }), {}),
  { humans: 12, animals: 10, birds: 10, fish: 10 });

async function localModule(file) {
  const code = await readFile(`src/${file}.ts`, 'utf8');
  const { outputText } = ts.transpileModule(code, { compilerOptions: { module: ts.ModuleKind.ESNext } });
  return import('data:text/javascript;base64,' + Buffer.from(outputText).toString('base64'));
}

const { photoCredits, addedSceneCredits } = await localModule('credits');
const baseSceneCredits = { city: 'Tokyo street', field: 'Poppy field', forest: 'Black Forest', water: 'Waterline' };
for (const scene of new Set(catalogue.map(item => item.scene))) {
  assert(addedSceneCredits[scene] || photoCredits.some(credit => credit[0] === baseSceneCredits[scene]), scene);
}
let wildlifePortraits = 0;
for (const group of ['animal', 'bird', 'fish']) {
  const module = await localModule(`phase32-${group}-portrait-credits`);
  const [portraits] = Object.values(module);
  for (const [id, credit] of Object.entries(portraits)) {
    assert(catalogue.some(item => item.id === id && item.taxon), id);
    note(credit[2], credit[0], `${id} portrait`);
    wildlifePortraits++;
  }
}
assert.equal(wildlifePortraits, 30);
for (const credit of photoCredits) note(credit[2], credit[0], 'scene photograph');

const audioDocuments = await Promise.all(['phase4-audio-india', 'phase4-audio-nature'].map(name => readFile(`docs/${name}.md`, 'utf8')));
const photoDocument = (await readFile('docs/phase4-photos-india.md', 'utf8')).split('## Alternate Chennai image')[0];
const recordings = (await readdir('public/media/audio')).filter(name => name.endsWith('.m4a'));
assert.equal(recordings.length, 18);
for (const name of recordings) assert(audioDocuments.some(document => document.includes(`\`${name}\``)), name);
for (const document of [...audioDocuments, photoDocument]) {
  for (const match of document.matchAll(/\[([^\]\n]+)\]\((https:\/\/(?:freesound\.org|[^/]+\.bandcamp\.com|commons\.wikimedia\.org)\/(?:[^()\s]|\([^()\s]*\))+)\)/g)) {
    note(match[2], match[1], 'Beyond Sight recording or photograph');
  }
}

async function check(entry) {
  if (offline) return { ...entry, result: 'local inventory only' };
  try {
    const response = await fetch(entry.url, { method: 'GET', redirect: 'follow', signal: AbortSignal.timeout(9000) });
    const result = { ...entry, status: response.status, final: response.url,
      result: response.ok ? 'responded' : 'requires verification' };
    await response.body?.cancel();
    return result;
  } catch (error) {
    return { ...entry, result: 'requires verification', error: error.cause?.code ?? error.name };
  }
}

const urls = [...run.values()];
const findings = [];
for (let offset = 0; offset < urls.length; offset += 12) {
  findings.push(...await Promise.all(urls.slice(offset, offset + 12).map(check)));
}
const report = { catalogue, wildlifePortraits, recordings, urlCount: urls.length,
  checked: findings.filter(entry => entry.result === 'responded').length, findings };
await writeFile(output, JSON.stringify(report, null, 2) + '\n');
console.log(`${catalogue.length} perspectives · ${recordings.length} audio credits · ${report.checked}/${urls.length} source responses`);
