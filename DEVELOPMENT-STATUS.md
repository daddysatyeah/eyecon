# EYECON. development status

The release update retains all 42 perspectives. The earlier Phase 5 reports record physical-device findings separately from automated results.

## Studio and layout update

The local candidate expands the image area, closes both desktop perspective selectors by default, moves creator attribution to the opening and adds local Studio format support. The production build and focused checks passed. The brief was supplied without a portrait file. Add the original portrait and verify the opening and creator profile before the Pages update. [Targeted results](TEST-REPORT.md#studio-and-layout-update)

## Phase 5 local verification complete · private device gate

- The workspace tree matched `a4d8040` before edits. `refs/eyecon/checkpoints/phase5-baseline` preserves that tree. All 125 baseline Chromium cases passed. The dependency audit returned zero known advisories.
- Fixed Beyond Sight controls covered by the dock on short screens, preview accessibility semantics and keyboard skip navigation. Added a recovery screen for failed experience bundles. Explore's renderer loads on demand.
- Hardened the production policy and service-worker shell revisions. Bundled the React-family and project code licence notices and refreshed source destinations for the existing studies. No photographs, clips or scientific demonstrations were replaced.
- The paired 60 FPS source fixture measured 24.49 to 29.72 submitted frames per second on the Intel HD 620 at a 30 FPS request. At the 60 FPS request the candidate submitted 50.76. These are Windows synthetic-input measurements. [Device checklist](docs/phase5-device-checklist.md)
- The final production build passed 131 Chromium cases in one run with zero failed and zero skipped. TypeScript, Vite, the release subpath verifier, Windows WebKit smoke, the service-worker update check, digital audio and the separate desktop walkthrough passed within their stated coverage. The six-profile audit covered 58 states and axe found zero violations in 23 scanned states. [Phase 5 report](docs/phase5-verification.md) · [Final screens](docs/screenshots/phase5/README.md)
- The implementation and evidence are saved in `refs/eyecon/checkpoints/phase5-local-verification`. The integration checkpoint is `4239959`. Default `dist` and the verified local release directory contain matching HTML and worker builds.
- Phase 5 identified low Live Vision throughput on the iPhone 15. The user verified HTTPS, the physical QR scan and camera startup. The scheduler candidate passed five targeted synthetic-camera checks, and the latest iPhone retest reported 7 rendered FPS. Camera cadence, native sharing, Home Screen installation, headphone listening and screen-reader checks need further physical verification. Additional expenditure was ₹0.

## Approved Phase 4 baseline

- The recovered checkpoint is `refs/eyecon/checkpoints/phase4-recovered` (`c0e3e68`), based on the final Phase 3.3 checkpoint. The original working branch and index are intact.
- Fixed a camera preview layer that intercepted mobile activation and reran the three previously failing camera checks against the current Vite build. Fake-camera activation, camera switching and capture, permission denial, and forced Canvas cleanup passed. The original four Phase 4 tests covered desktop camera guidance, Studio export and import recovery, and Beyond Sight navigation and playback.
- All eight environments have locally bundled field recordings, scene photographs and credits. The feasibility findings retain live depth in Explore using measured source imagery, and record the evidence required before adopting a live relay. [Feasibility](docs/phase4-feasibility.md) · [India recordings](docs/phase4-audio-india.md) · [Nature recordings](docs/phase4-audio-nature.md)
- A production subpath check decoded the actual QR pixels and verified the copied URL. The first offline reload exposed a cache variation on the Origin header for static modules and styles. The hashed shell lookup now handles this case. The corrected run reopened cached Explore, exported a local Studio image and replayed Ocean Shore offline with a 206 response. Windows WebKit smoke passed Studio and sound navigation. Desktop and phone-sized layouts were reviewed, with a mobile contrast correction made afterward.
- All 113 Explore regressions passed. Nine Phase 4 cases passed in that run. The landscape keyboard test needed a locator scoped to the camera to wait for its lazy route. The corrected case and the separate 42-entry Studio and 12 MP export audit passed together. [Test output](docs/phase4-automated-results.txt)
- Auto now reduces both render size and camera input on sustained slow delivery. All six Live cases passed after this change. The Intel HD Graphics 620 run measured 18 FPS median for reference and Protanopia on a synthetic 20 FPS feed. SwiftShader reached 7 FPS after adaptation and forced Canvas reached 16 FPS in the later Protanopia samples. [Performance details](docs/phase4-verification.md#measured-camera-rendering)
- The Windows WebKit build exposes AAC playback and lacks Web Audio. Beyond Sight's labelled stereo fallback played the Monsoon bed and passed the separate Chromium fallback test. Full Web Audio on Chromium played all eight beds. All 18 delivered audio files decoded. [Production data](docs/phase4-production-evidence.json) · [Audio decode](docs/phase4-audio-decode.json)
- Phase 4 records 125 distinct Chromium cases that passed across the full run and follow-ups. TypeScript, production build, subpath QR decoding, offline and cache clearing, Windows WebKit checks and 21 rendered captures are recorded. The integration checkpoint is `refs/eyecon/checkpoints/phase4-integration` (`6b71ad2`). Final work is saved at `refs/eyecon/checkpoints/phase4-final`. [Verification report](docs/phase4-verification.md) · [Screenshots](docs/screenshots/phase4/README.md)
- The iPhone 15 and Android camera, physical QR scan, installed standalone behaviour, real OS sharing, headphones and assistive-technology use remain unverified. Live Mirror remains unavailable. Live myopia and hyperopia remain in Explore's measured street study. Additional expenditure was ₹0.

## Recovered Phase 3.2 checkpoint

- Local Git checkpoint `refs/eyecon/checkpoints/phase32-recovered` (`09f14d19436248518da0d809d2cd70c9d1ae83de`). The working branch and index still hold the user’s original workspace state. The production comparison build is in `.preview/phase32-reference-build`.
- All 42 selector thumbnails are local and have source records. The 24 former on-scene study panels have scene examples and optional studies in Perspective information. The eagle uses one real crop of distant rooftops under two nominal sampling limits. The Rudbeckia comparison uses the two existing exposures. [Phase 3.2 audit](docs/phase32-presentation-audit.md) · [Rendered evidence](docs/screenshots/phase32/README.md) · [Asset licences](ASSET-LICENSES.md)
- The build and production WebKit smoke passed. Chromium’s last-run file reports pass for the 106-case suite. Phone review included a 320 × 568 placement correction and separate landscape check. The mobile line in the Phase 3.2 brief ended mid-sentence. The implemented selector uses 44 px mobile thumbnails and 52 px desktop thumbnails.

## Completed Phase 3.3 baseline

- Implemented the registered subject-mask thermal illustration and reef stripe comparison. Audited and refined scene settings and examples across the four categories. Documented Phase 3.3 sources and the licence for every added scene. [Scientific references](SCIENTIFIC-REFERENCES.md) · [New scene sources](docs/phase33-sources.md)
- The first final capture pass covered all 42 desktop and mobile routes. Review caught a production-relative mask URL and a compact archerfish ray placement issue. Those corrections are in source, with a test checking actual prey-colour pixels. The first 113-test pass reported 112 passing and one stale barn owl scene expectation. The expectation was updated to reflect the verified Minnesota source.
- Reviewed all 42 final desktop and mobile pairs. The initial audit retained 20 perspectives, refined 17 and rebuilt five. The final matrix records all 42 outcomes with the specific evidence and limits. [Verification matrix](docs/phase33-verification.md) · [Before and after](docs/screenshots/phase33/BEFORE-AFTER.md) · [Screenshots](docs/screenshots/phase33/README.md)
- Final Chromium result is 113 passed. TypeScript, the production build and the eight-route WebKit production smoke passed. The local production preview serves on port 4173. The interleaved benchmark recorded stable texture reuse and cleanup, faster desktop medians across six shared scenes, and mixed timings under mobile emulation and software cache pressure. [Test and performance report](TEST-REPORT.md) · [Automated output](docs/phase33-automated-results.txt)
- Checkpoints are `refs/eyecon/checkpoints/phase32-recovered`, `refs/eyecon/checkpoints/phase33-implementation`, `refs/eyecon/checkpoints/phase33-verification` and `refs/eyecon/checkpoints/phase33-final`. The local branch and index remain in their original workspace state.

## Phase 3.1 results

- Reviewed all 42 desktop and mobile comparisons from both builds. Retained 25 perspective assignments and changed 17. Ten of the original eleven backgrounds remain in Explore, alongside twelve new licensed sources. Each perspective has an observation hint in the existing information modal. [Scene audit](SCENE-AUDIT.md) · [Current comparisons](docs/screenshots/phase31/README.md) · [Before and after](docs/screenshots/phase31/SCENE-CHANGES.md)
- Added asynchronous decode preparation, bounded GPU texture reuse, retained depth texture, and one low-priority nearby-scene preload. The measured PNG remains registered to the same Zürich source photo.
- Verified before-and-after timing separately on SwiftShader and Intel HD Graphics 620 Direct3D11. Revisit medians fell from 709.05 to 284.35 ms and 94.35 to 30.95 ms respectively. The 12 measured revisits per renderer after the update used zero texture uploads. First-time software switches can still be slow. [Timing methodology and raw data](TEST-REPORT.md)
- All 102 Chromium regressions, TypeScript, the production build, and the WebKit production smoke passed. Mobile comparisons and touch checks used browser emulation. Physical-device and perceptual validation remain pending. [Test report](TEST-REPORT.md) · [Scientific references](SCIENTIFIC-REFERENCES.md) · [Asset licences](ASSET-LICENSES.md)

## Completed

- Retained the opening photo, typography, iris transition, category gallery, dock, and simulator layout. The expanded library adds an internally scrollable selector and small in-scene diagrams where necessary for the scientific material.
- Expanded Explore to 42 perspectives. Humans has 12, Animals 10, Birds 10 and Fish 10. Each perspective has one selected environment, one property to inspect, and a linked scientific note explaining its method and limits.
- Implemented separate depth-driven myopia and hyperopia on one real Zürich street frame with registered LiDAR. Unknown depth remains unknown and bypasses blur. The initial depth smoke test confirmed that measured near and far regions are affected in opposite ways in both renderers.
- Added spatial-detail and local-field kernels, stabilization and refocus sequences, authored optical diagrams, selected study results, and paired visible/UV-bandpass evidence. Original and simulated photo layers share the selected source. The honeybee illustration adds a separately labelled same-flower inset.
- Added responsive local photo variants from six verified redistribution sources and a paired flower source. Recorded provenance, authors, edit history and licence obligations.

## Architecture

- A typed catalogue provides each scene, model or illustration, adjustment range, source and limitation. Hash routes work under a repository subpath.
- The simulator retains its renderer across scene switches. It uploads the newly decoded image and, when required, its separate aligned depth channel. GPU textures and the context release when Explore closes. Rendering remains event-driven. Canvas fallback caches the transformed view between divider changes.
- Analytic illustrations use labelled, interactive figures over the same photographic backdrop. The divider constrains the figure to the illustrated side and Original restores the photo. The display performs no thermal, UV, polarimetric, or depth inference from RGB values.
- The browser test harness has discrete perspective cases, one worker for graphics, reusable renderer instrumentation and opt-in tracing. Screenshot capture is a separate command to keep it off the test execution path.

## Verification and limits

All 42 WebGL2 cases and 42 forced Canvas cases passed. Across the full run and corrected idle-frame follow-up, 99 distinct tests passed. TypeScript, production build, and WebKit production smoke under `/eyecon/` also passed. Manually reviewed 42 desktop and six phone-sized captures. SwiftShader timing found slow retained-renderer source changes and identified texture upload as the largest instrumented call cost. Physical-device, hardware GPU, assistive-technology and calibrated perceptual testing remain pending. [Test report](TEST-REPORT.md) · [Screenshot catalogue](docs/screenshots/phase3/README.md) · [Scientific references](SCIENTIFIC-REFERENCES.md) · [Asset licenses](ASSET-LICENSES.md)

## Exact continuation point

The user verified private HTTPS access, the desktop QR and initial camera access on iPhone 15. The latest physical retest reported 7 rendered FPS with no diagnostic line. The private camera comparison is available at `/camera-lab.html#live` on the existing preview. Its Camera quality panel identifies build `index-CFrD2xsO.js`. Record native video, minimal WebGL2 and full WebGL2 measurements from the same stream at 720p / 30 FPS. The second comparison at `/camera-lab-optimized.html#live` identifies build `index-9tFx0YHM.js` and includes per-perspective WebGL2 with pixel parity on the synthetic fixture. Collect Typical vision and Protanopia readings from that mode. Compare direct texture upload, suppressed metrics updates or reduced compositing as indicated by the first measurements. The device performance issue remains open. [Device steps](docs/phase5-device-checklist.md)
