import { readFile } from 'node:fs/promises';
import ts from 'typescript';

async function moduleUrl(filename, imports = {}) {
  const source = await readFile(new URL(`../src/${filename}.ts`, import.meta.url), 'utf8');
  const prepared = Object.entries(imports).reduce((result, [specifier, url]) => result.replace(`'${specifier}'`, JSON.stringify(url)), source);
  const compiled = ts.transpileModule(prepared, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } });
  return `data:text/javascript;base64,${Buffer.from(compiled.outputText).toString('base64')}`;
}

export async function readLibrary() {
  const additions = await moduleUrl('phase3-library');
  const observations = await moduleUrl('scene-observations');
  return import(await moduleUrl('library', { './phase3-library': additions, './scene-observations': observations }));
}
