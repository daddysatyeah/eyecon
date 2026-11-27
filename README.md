# EYECON.

*One world. Infinite perspectives.*

Concept, creative direction and AI-assisted development by SATYEAH.

EYECON is an interactive museum of vision. Enter through a real macro photograph of a human iris, then explore 42 perspectives across Humans, Animals, Birds, and Fish. Compare transformations of the same photograph or inspect an authored analytical illustration. The simulator runs locally with WebGL2 and a Canvas 2D fallback.

The release adds licensed photographs from Delhi, Mysuru, Secunderabad, Jodhpur, Kerala and Udaipur. Colour-blindness variants share one market scene and keep their individual routes. The creator profile opens from **by SATYEAH** on the opening page. [Asset credits](ASSET-LICENSES.md) · [Verification](docs/phase5-verification.md)

## Run locally

With Node.js 22.12+ or 20.19+ installed, use the lockfile to install dependencies and start the local server.

```sh
npm ci
npm run dev -- --port 4173 --strictPort
```

Open the [local preview](http://127.0.0.1:4173/). The production build is generated in `dist/`. The app uses relative assets and fragment navigation so a static host can serve it at a repository subpath.

```sh
npm run build
npx playwright install chromium
npm test
```

Use `EYECON_TEST_URL` to point Playwright at an already running production build. The Phase 5 report links the static-host, offline update, audio, accessibility and performance evidence.

With the preview running, `npm run capture` regenerates the opening, gallery and simulator screenshots. `npm run capture:library` captures all 42 perspectives and a set of mobile examples. Run screenshot capture separately from the browser tests. Set `EYECON_TRACE=1` to retain Playwright traces when investigating a failure.

After `npm run build`, `node scripts/capture-scene-audit.mjs` captures the complete desktop and mobile comparisons from the production bundle. `node scripts/benchmark-scenes.mjs` measures a fixed six-scene loop using verified software and hardware WebGL2 configurations on Windows. Separate the timing run from browser tests and screenshot capture.

## Explore EYECON

- Enter for an iris zoom with browser fullscreen where available. The opening offers a skip action and honours reduced motion.
- Select a category, then choose a perspective from the desktop rail or mobile sheet. The simulator opens a prepared photograph for that perspective.
- Compare with the range divider or single view. Wider screens also offer side-by-side framing. Tap **Original** to keep it visible or hold it to peek. The slider and perspective stepper work with the keyboard.
- Open the book icon for a short **What to notice** guide, the method, limitations, and research. The information icon includes project information and photo credits.
- For myopia and hypermetropia, the same Zürich photograph uses different defocus rules on registered LiDAR samples. Use the far-point or near-focus control to inspect the difference. An unmeasured pixel preserves the reference.

## Known limitations

- One physical iPhone 15 Safari retest reported 7 rendered FPS in Live Vision with Auto settings. Trusted HTTPS, the desktop QR scan and camera startup worked. Sustained 30 or 60 FPS on the device, native sharing, installed offline use, headphone listening and screen readers still need physical verification.
- Optical and sensory demonstrations isolate individual characteristics. The cat example uses an authored focus plane and the archerfish Info study models refraction with an ideal planar surface. The measured Zürich image remains in use for near and distance defocus.
- The dog scene uses a photographed Kerala courtyard with flowers and foliage. The dog setup with balls and slippers was unavailable. Some scene originals are below 4K, with exact dimensions in the asset register.
- TIFF fallback supports common RGB, grayscale and palette files and reads the first page. PackBits and YCbCr TIFF files depend on native browser support. The HEIC/HEIF fallback supports still images with codecs bundled by libheif-js. GIF imports use the first frame.

GitHub Pages is built from `main` with the Pages workflow. For repository hosting the build uses relative asset paths, hash routes, and a service worker scoped to its own directory.

## Project records

- [Development status](DEVELOPMENT-STATUS.md)
- [Portfolio notes and screenshots](PORTFOLIO.md)
- [All perspective screenshots](docs/screenshots/phase3/README.md)
- [Phase 3.1 scene audit](SCENE-AUDIT.md)
- [Current desktop and phone comparisons](docs/screenshots/phase31/README.md)
- [Test report](TEST-REPORT.md)
- [Scientific references](SCIENTIFIC-REFERENCES.md)
- [Asset licenses](ASSET-LICENSES.md)
- [Software license](LICENSE)

## Live Vision, Studio and Beyond Sight

- [Live Vision](http://127.0.0.1:4173/#live) processes a phone camera locally after you tap Start. The desktop route shows mobile connection guidance. Serve the build over reachable, trusted HTTPS to use the desktop QR on a phone. Set `VITE_EYECON_PUBLIC_URL` at build time only when the canonical HTTPS URL differs from the serving URL.
- [Studio](http://127.0.0.1:4173/#studio) opens local JPEG, PNG, HEIC, HEIF, WebP, AVIF, BMP, TIFF and GIF files, or an original frame captured in Live Vision. Open **Perspectives** to choose a model and compare. Prepare a PNG or JPEG export for download or native sharing where available. Imports are capped at 65 MB, 50 megapixels and 16,384 pixels per side. HEIC and TIFF fallback decoders load on demand and can work offline once cached by the service worker. [All 42 compatibility entries](docs/phase4-studio-compatibility.md)
- [Beyond Sight](http://127.0.0.1:4173/#beyond-sight) mixes eight field-recorded environments with separately positioned sound cues. Choose a scene and start playback explicitly. Each scene supports direct fragment navigation such as [Ocean Shore](http://127.0.0.1:4173/#beyond-sight/ocean).
- Run `npm run build` and `npm run preview -- --port 4173 --strictPort` to test the production service worker. The shell and previously loaded public media can work offline while stored by the browser. **Clear offline media** in About removes cached photographs and recordings.

[Phase 4 verification](docs/phase4-verification.md) · [Rendered screens](docs/screenshots/phase4/README.md) · [Private phone test instructions](docs/phase4-feasibility.md#private-physical-device-preview)
