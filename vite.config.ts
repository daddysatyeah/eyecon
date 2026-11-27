import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const productionPolicy = [
  "default-src 'self'", "base-uri 'none'", "object-src 'none'", "frame-src 'none'", "form-action 'none'",
  "script-src 'self'", "style-src 'self' 'unsafe-inline'", "img-src 'self' blob: data:", "media-src 'self' blob:",
  "connect-src 'self' blob:", "worker-src 'self'",
].join('; ');

export default defineConfig({
  base: './',
  worker: { format: 'es' },
  build: {
    // Serve small font subsets as same-origin files under the production policy.
    assetsInlineLimit: file => /\.woff2?$/.test(file) ? false : undefined,
  },
  plugins: [react(), {
    name: 'eyecon-offline-shell',
    apply: 'build',
    transformIndexHtml() {
      return [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: productionPolicy }, injectTo: 'head-prepend' }];
    },
    generateBundle(_options, bundle) {
      const worker = readFileSync(new URL('./scripts/service-worker.js', import.meta.url), 'utf8');
      const revision = createHash('sha256').update(worker).update(productionPolicy);
      const creditFiles = ['phase4-audio-india', 'phase4-audio-nature', 'phase4-photos-india'].map(name => {
        const fileName = `credits/${name}.txt`;
        const source = readFileSync(new URL(`./docs/${name}.md`, import.meta.url), 'utf8');
        revision.update(source);
        this.emitFile({ type: 'asset', fileName, source });
        return fileName;
      });
      const staticFiles = ['iris.svg', 'app.webmanifest', 'icons/eyecon-192.png', 'icons/eyecon-512.png',
        'media/creator-96.webp', 'media/creator-480.webp',
        'licenses/eyecon.txt', 'licenses/react.txt', 'licenses/qrcode-generator.txt', 'licenses/lucide.txt',
        'licenses/manrope.txt', 'licenses/instrument-serif.txt', 'licenses/space-mono.txt'];
      for (const path of ['index.html', ...staticFiles.map(path => `public/${path}`)]) {
        revision.update(readFileSync(new URL(`./${path}`, import.meta.url)));
      }
      const notices = ['libheif-js/LICENSE', 'libheif-js/libheif-wasm/LICENSE', 'tiff/LICENSE', 'fflate/LICENSE', 'iobuffer/LICENSE'];
      const codecNotices = notices.map(path => readFileSync(new URL(`./node_modules/${path}`, import.meta.url), 'utf8')).join('\n\n');
      this.emitFile({ type: 'asset', fileName: 'licenses/studio-codecs.txt', source: codecNotices });
      revision.update(codecNotices);
      const generated = Object.keys(bundle).filter(name => /\.(?:js|css|woff2?)$/.test(name));
      const lazyFiles = generated.filter(name => /^assets\/studio-(?:heif|tiff)[.-]/.test(name));
      const files = ['index.html', ...staticFiles, ...creditFiles, 'licenses/studio-codecs.txt',
        ...generated.filter(name => !lazyFiles.includes(name))];
      const version = revision.update([...files, ...lazyFiles].join('|')).digest('hex').slice(0, 16);
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: `const BUILD_VERSION=${JSON.stringify(version)};\nconst SHELL_FILES=${JSON.stringify(files)};\nconst LAZY_FILES=${JSON.stringify(lazyFiles)};\n${worker}` });
    },
  }],
});
