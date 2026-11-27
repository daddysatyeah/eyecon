# EYECON. test report

## Studio and layout update

- TypeScript and the production `/eyecon/` build passed. Eleven distinct Chromium regressions passed across the focused run and follow-ups, covering opening profile focus and internal route exclusion, Explore entry and comparison, desktop and mobile perspective pickers, Studio dimensions and comparison, JPEG EXIF orientation, export and navigation.
- Ten real-file imports passed in Chromium under the production policy: JPEG, PNG, WebP, AVIF, BMP, RGB Deflate TIFF, animated GIF, HEIC, the same HEIF container submitted as `.heif` without an image MIME, and an orientation-tagged RGB `.tif`. Pixel checks verified the first-frame GIF export and rotated TIFF output. The fallback rejected a YCbCr PackBits TIFF and reported recovery for corrupt HEIC while preserving the prior photo.
- The HEIF and TIFF workers were absent from startup requests and the initial service-worker cache. Each loaded on demand. The already cached HEIC decoder reopened a photograph offline. The browser test recorded no upload requests.

## Public release checks

- TypeScript and Vite produced a clean build. The targeted browser run and follow-up covered 41 distinct passing cases under the `/eyecon/` subpath. The follow-up corrected Canvas dispatch for the cat aperture effect and focus return for the creator dialog. It updated the assertion for the archerfish study control, which now lives in Info.
- The catalogue retained 42 unique routes. The selected perspectives, both depth directions, the cat slider drag, WebGL2 and Canvas, Info and creator dialogs, route history, synthetic Live camera, Studio export, and Beyond Sight controls passed within test coverage.
- The production smoke loaded six routes and returned the expected content for 13 direct assets. Physical iPhone 15 Live Vision performance remains limited to the documented observations.

## Phase 5 production-readiness review

- The untouched Phase 4 baseline passed all 125 Chromium cases. The final production build passed all 131 Chromium cases in one run, with zero failed or skipped. This includes the 113 Explore cases and six Phase 5 additions. Phase 5 adds direct routes and history, the keyboard skip link, failed-bundle recovery, short-screen controls, repeated Studio image and decoded export checks, and all eight Live perspectives with synthetic input.
- TypeScript and the standard Vite production build passed. The production subpath checks passed in Chromium 159.0.8154.6 and Windows WebKit 27.2 for the tested capabilities. The service-worker update test verified replacement of the active shell, retention of visited media, a clean offline Studio reopen and online recovery.
- An earlier targeted test reproduced a landscape listening overlap and passed after the layout correction. The first worker-update harness polled an unresolved promise instead of its value. The corrected harness verified both shell versions and the expected policy in the cached HTML. A same-origin font packaging correction eliminated the production font-policy violation.
- Axe 4.14.1 reported zero violations in 23 scanned states. The visual and geometry pass covered 58 states across six profiles. It found no horizontal overflow or covered in-view controls in those states. The desktop walkthrough completed a normal visit from the opening through the main experiences.
- Standard browser tests exercised Studio at 4032 × 3024, all eight listening beds, the labelled stereo fallback, and camera cleanup. FFmpeg verified all 18 files and the browser signal test checked ten positional cues. On iPhone 15, the user verified HTTPS, the desktop QR and camera startup, and reported only 0–1 rendered FPS. Actual headphone listening, native share and screen-reader results remain pending. [Phase 5 report](docs/phase5-verification.md) · [Raw logs](docs/phase5-automated-results.txt) · [Screenshots](docs/screenshots/phase5/README.md)
- On the camera candidate, five targeted cases passed on Windows Chromium with the hardware-GPU configuration and synthetic input. The two new sparse-callback regressions observed 13 WebGL2 and 15 Canvas render submissions per second in their sampled intervals, and both correctly returned to zero with playback counters and the media clock frozen. The first attempted run used an existing server that was serving the prior build. Its results are excluded from the candidate counts. The physical iPhone retest remains pending.

## Phase 4 core experiences

- **Chromium:** 125 distinct regression cases passed across the full and focused runs. The full run recorded 122 passes and one failure. The landscape keyboard test initially targeted the shared fullscreen button while the lazy Live route was opening. Scoping the selector to the camera fixed the test. The follow-up passed that case and a new 42-entry Studio audit. The Explore subset passed all 113 cases, including 42 perspective checks in WebGL2 and the same 42 in forced Canvas 2D. Six Live cases passed after the adaptive capture change. Both Beyond Sight cases passed on the final build, including the new stereo fallback case.
- **Studio:** Drag/drop, EXIF rotation, HEIC recovery, matched comparisons, local Blob cleanup and share fallback were exercised. The high-resolution audit exported and independently decoded a 4032 × 3024 PNG. The native file-sharing boundary used a test receiver. The Canvas comparison produced 3462 × 1299 with different original and simulated pixels.
- **Beyond Sight:** All eight beds played in Chromium. The runtime instantiated HRTF for a moving market cue and exercised guided and pure modes, keyboard-accessible volume, mute, switching, background pause and release. All 18 media files decoded in FFmpeg. Listening on headphones remains pending.
- **Production:** TypeScript and Vite passed. The production subpath verifier decoded the QR pixels, checked the copied HTTPS fixture link, inspected the PWA manifest and exercised offline Explore, Studio, synthetic camera and audio. The cached range request returned 206 and 32 bytes. An uncached environment displayed a recovery message. The captured request origins remained local. Physical platform installation, device sharing and camera validation remain pending.
- **Windows WebKit 27.2:** Studio export, eight-environment navigation and Monsoon stereo playback passed. The harness exposed neither camera capture nor Web Audio. The camera displayed its recovery state. The audio UI identified stereo playback, and the playback probe observed the AAC bed advance.
- **Rendered review:** Inspected 21 production captures from desktop, portrait and landscape viewports, including all eight Beyond Sight photographs. The complete local preview and evidence live in the Phase 4 verification package. [Verification](docs/phase4-verification.md) · [Screenshots](docs/screenshots/phase4/README.md) · [Raw run output](docs/phase4-automated-results.txt)

The final synthetic-camera medians for Typical vision and Protanopia were 18/18 FPS on Intel HD Graphics 620, 2/7 FPS on SwiftShader, and 12/16 FPS in forced Canvas. The final hardware capture used one allocation and 252 camera-texture updates. The software paths used 640 × 360 source input after Auto reductions. [Measurement conditions and samples](docs/phase4-verification.md#measured-camera-rendering)

## Final Explore verification · Phase 3.3

- **Chromium regression suite:** 113 passed in 3.9 minutes on Windows. Chromium 159.0.8154.6 used ANGLE Direct3D11 on Intel HD Graphics 620 for WebGL2. The forced Canvas 2D session covered all 42 perspectives again. The suite verifies scene readiness, bounds, reference consistency, range controls, separate illustration studies, keyboard and touch navigation, focus return, fullscreen, reduced motion, error handling, GPU texture reuse, static rendering and thumbnail decoding.
- **New checks:** Both rendering paths check the actual registered prey pixels, contrast reversal, neutral mask opacity and comparison state. Measured-depth tests still separate near and far defocus and preserve invalid range pixels. Both paths verify the triggerfish pair has equal stripe spacing and loses colour contrast before light–dark contrast. Additional tests cover the missing mask, standalone motion sequence, and waterline placement on desktop and mobile.
- **Production build:** TypeScript and Vite build passed. The final production JavaScript is 373.65 kB (121.23 kB gzip) and CSS is 35.01 kB (11.37 kB gzip), as reported by Vite. The complete 42-thumbnail WebP collection is 328,820 bytes. Assets are local, with lazy loading for inactive selector rows.
- **Production WebKit:** WebKit 27.2 passed eight route visits under `/eyecon/` using iPhone 13 emulation. Verified 44 px selector images, paired flower exposures, thermal mask URL and neutral state, coarse stripe contrast, eagle sampling and the optional grating. A probe confirmed that WebKit updated the inline contrast value before the inherited mask opacity settled, so the test observes the rendered frame after the change. [Build and browser output](docs/phase33-automated-results.txt)
- **Visual inspection:** Opened and inspected all 84 primary screenshots in four category contact sheets, then examined the corrected states at full size. Reviewed 22 desktop and mobile before/after pairs, the paired temperature, stripe and field states, eight selector examples and the separate eagle study. The first pass revealed a CSS-relative prey-mask URL that resolved in development but missed the asset in production, and a compact archerfish cue that sat under the title. Both were corrected and recaptured. [Screenshot index](docs/screenshots/phase33/README.md) · [Before and after](docs/screenshots/phase33/BEFORE-AFTER.md) · [Verification matrix](docs/phase33-verification.md)
- **Scope:** Phone and landscape checks use browser device emulation. Renderer and interaction checks are distinct from physical-device, screen-reader or calibrated perceptual validation. The cited studies substantiate the isolated mechanisms and experimental comparisons. They do not validate the display as a reproduction of subjective vision.

### Performance and texture retention

Chromium 159.0.8154.6 tested the Phase 3.2 production checkpoint and final build on the same Windows host. Both served the same six comparison photographs and used the same route order, viewport for each profile, 300 ms dwell and source readiness plus two animation-frame callbacks. Each profile ran six first passes, 12 revisits and then five additional shared photographs to exercise eviction. Timing is browser readiness, rather than display presentation or frame rate.

The first sequential run showed large latency differences despite identical upload counts. A second run measured the two builds next to each other in each profile and alternated which build went first. The paired run is shown below. Both sequential series are available for comparison. [Benchmark script](scripts/benchmark-scenes.mjs) · [Paired raw timings](docs/phase33-performance-paired.json) · [First checkpoint run](docs/phase33-performance-before.json) · [First final run](docs/phase33-performance-after.json)

| Chromium rendering profile | First switch median, checkpoint → final | Revisit median, checkpoint → final | Revisit uploads, checkpoint → final |
| --- | ---: | ---: | ---: |
| Intel HD 620 Direct3D11, desktop 960 × 600 | 206.5 → 202.7 ms | 33.4 → 30.6 ms | 0 → 0 |
| SwiftShader, desktop 960 × 600 | 1,962.2 → 1,685.4 ms | 392.1 → 170.1 ms | 0 → 0 |
| Intel HD 620 Direct3D11, 390 × 664 DPR 2 touch emulation | 168.8 → 195.8 ms | 65.9 → 72.5 ms | 12 → 12 |
| SwiftShader, 390 × 664 DPR 2 touch emulation | 813.9 → 991.8 ms | 668.5 → 502.4 ms | 12 → 12 |

Both builds had the same texture counts and estimated RGBA allocation bytes. The peak was 44.4 MiB on desktop and 54.2 MiB in phone emulation. All live textures were released when Explore closed in each of the eight paired measurements. First passes used six uploads on desktop and seven in phone emulation. The five additional scenes used five uploads in each profile. The phone profile’s higher-resolution photos caused repeated uploads as the cache replaced entries. The closed phone sheet incurred zero selector-image requests in the benchmark. Desktop accumulated the same thumbnail resource entries for both builds. The memory estimates cover instrumented textures and exclude service, browser image-cache and overall GPU-process memory.

The paired run reproduced the desktop cache behaviour and had faster desktop medians for the six primary photographs. Phone first switches remained slower in the final run. Under desktop SwiftShader cache pressure, the five-switch median was 1,947.9 → 4,682.7 ms and the maximum was 9,433.2 → 5,362.2 ms. The uploads still took milliseconds compared with the seconds of readiness delay. These small samples show substantial scheduling variability on this host, including slow first views under software rendering. The measured comparison establishes unchanged texture allocation and cleanup, with mixed switch timing.

## Phase 3.1 scene and timing verification

The final visual pass covered the original and current simulator captures for all 42 perspectives at 1280 × 800 and 390 × 664 CSS pixels. Both rounds produced 42 desktop comparisons, 42 mobile comparisons, and 24 additional full-width mobile figures. The review checked source fidelity, placement of scene cues, legibility, and relevance to the effect. All 17 changed perspective assignments have direct before-and-after desktop and mobile captures. [Scene audit](SCENE-AUDIT.md) · [Current comparisons](docs/screenshots/phase31/README.md) · [Changed scenes](docs/screenshots/phase31/SCENE-CHANGES.md)

### Production timing on 26 November 2026

Each build used Chromium 159.0.8154.6 at 960 × 600 CSS pixels, device scale factor 1, and the same six retained photography sources. The loop recorded six first-pass switches and 12 revisit switches, with a 300 ms pause after each. It measured from route change through a matching renderer-ready state and two animation-frame callbacks. These are browser readiness measurements rather than display presentation or frame-rate measurements. The hardware adapter was confirmed through WebGL as Intel HD Graphics 620 via ANGLE Direct3D11. SwiftShader used a separate software WebGL session. [Benchmark script](scripts/benchmark-scenes.mjs) · [Before raw timings](docs/phase31-timing-before.json) · [After raw timings](docs/phase31-timing-after.json)

| Renderer and switch set | Before median | After median | Before → after maximum | Texture uploads, before → after |
| --- | ---: | ---: | ---: | ---: |
| SwiftShader, first pass | 1,735.90 ms | 1,531.00 ms | 2,283.30 → 2,256.50 ms | 8 → 6 |
| SwiftShader, revisits | 709.05 ms | 284.35 ms | 993.30 → 506.20 ms | 16 → 0 |
| Intel HD 620, first pass | 187.20 ms | 174.25 ms | 268.20 → 233.20 ms | 8 → 6 |
| Intel HD 620, revisits | 94.35 ms | 30.95 ms | 114.10 → 54.60 ms | 16 → 0 |

The four measured medians decreased. The largest gains came when the photograph was already in the per-context cache. The six photographed sources retained the same desktop delivery and rendering scale. Asynchronous decode moves preparation outside the synchronous texture upload. GPU photo storage uses a least-recently-used cache with up to eight textures under an approximate 32 or 64 MiB budget, plus the independent measurement texture. A low-priority nearby-scene preload uses the browser's image cache and honours data-saving settings. The data describe one Windows host and six photos. A first pass in SwiftShader can still be slow, and high-resolution mobile texture cache residency varies by rendered crop, device pixel ratio, and available memory.

### Phase 3.1 automated verification

`EYECON_HARDWARE=1 npm test` passed all **102 tests** in 2.3 minutes. The run covered all 42 perspectives in Intel Direct3D11 WebGL2 and independently in Canvas 2D, including the observation hint in every information dialog. The three new tests passed for colour and depth texture reuse on revisits, discarding a previous route's pending decode, and falling back to the decoded image when `ImageBitmap` fails. The depth fixtures preserved unknown pixels and distinguished the near and far changes on both renderers. The interaction tests covered desktop fullscreen, phone-sized touch and landscape, focus return, comparison controls, and context-loss fallback.

TypeScript and the final production build passed. WebKit 27.2 passed eight route changes and revisits under the `/eyecon/` subpath in a 390-pixel phone-sized context. It loaded the registered-depth, playground, mountain, paired-UV, surface and pelagic scenes, exposed the eagle observation hint and accepted keyboard movement of the comparison divider. It reported zero failed HTTP responses, zero uncaught page errors and no horizontal overflow. Physical-phone and perceptual validation remain pending.

## Phase 3 historical verification

The test host used Windows and Playwright 1.65.1. Portrait and landscape phone coverage used browser emulation. The local preview is available at [127.0.0.1:4173](http://127.0.0.1:4173/).

## Automated coverage

- **99 distinct tests passed across the complete run and corrected stability check**. The two renderer stability tests passed together with the revised observation below. `npm run build` and TypeScript checking also passed.
- **84 per-perspective cases passed**. Chromium exercised every perspective through the regular simulator once with WebGL2 and once with WebGL2 availability suppressed to select Canvas 2D. Each case checked scene identity and a rendered frame. Photo models changed sampled pixels and restored the same source when Original was activated. Prepared perspectives changed their diagram or photograph inset across the control domain, while their reference photo stayed pixel-stable.
- **Ten experience cases passed**. The tests exercised fullscreen entry and exit, unavailable-fullscreen fallback, reduced motion, category routing and browser history, keyboard and touch navigation, pointer comparison, side-by-side viewing, hold-to-reveal, focus return, modal sheets, layout overflow, forced GPU context loss, absent measured depth, and a prepared illustration movement paired with a checked Snell-law value.
- **Catalogue checks passed**. The registry contains 42 unique routes, the required 12/10/10/10 category counts, and a documented method, limitation and source for each perspective.
- **Registered depth checks passed for both backends**. The fixtures sample high-contrast near and far regions whose distances are independently represented in the registered channel, plus an unknown-depth region. Values below are mean absolute RGB-channel differences on a 0–255 scale against the same renderer’s original view.

| Renderer and model | Nearby sample | Distant sample | Unknown-depth sample |
| --- | ---: | ---: | ---: |
| WebGL2 myopia | 0.00 | 22.68 | 0.00 |
| WebGL2 hyperopia | 43.78 | 0.00 | 0.00 |
| Canvas 2D myopia | 0.00 | 38.02 | 0.00 |
| Canvas 2D hyperopia | 17.20 | 0.00 | 0.00 |

The two engines use different texture interpolation and sample rasterization. The checks verify the direction of the defocus and preservation of invalid data. The RGB differences are software measurements, separate from retinal or clinical validation.

## Timeout investigation

The Phase 2 time-limit failure occurred during a long end-to-end test while screenshot capture and the build were also running. Source inspection showed an additional avoidable cost. Scene changes used a React key that recreated the renderer, context, and shader program. Phase 3 keeps the simulator renderer mounted and uploads each newly decoded source. The test suite now has one graphics worker, short perspective-specific cases, on-demand traces, and separate screenshot capture.

The complete Phase 3 run finished in 12.2 minutes without a test exceeding its per-test time budget. It returned 98 passes and one failed idle-frame assertion. The assertion sampled immediately after navigation while a final frame was still queued. The corrected check verified eight consecutive stable animation frames after the final update and passed on both backends. The WebGL2 check observed a single context across scene changes and its release on return to Home.

## Compatibility and manual review

- The production build passed a WebKit 27.2 smoke at the `/eyecon/` repository path with a 390 CSS pixel iPhone-sized viewport. WebGL2 started successfully. The check covered the portrait opening crop, a keyboard comparison, both depth modes, the UV inset, eagle, triggerfish, cavefish, the mobile selector adjustment, and horizontal overflow. It reported zero failed HTTP responses and zero uncaught page errors.
- The production JavaScript is 104.76 kB gzip and CSS is 10.12 kB gzip per Vite. Responsive photographic assets load independently of these bundles. The WebGL2 backing buffer is bounded to approximately 4.8 million pixels with a maximum scale of 2× device CSS pixels. Canvas 2D uses a lower 510,000-pixel budget and reuses its computed view during divider movement.

The 1280 × 800 screenshots cover all 42 perspectives. Six selected 390 × 664 phone-sized captures cover depth defocus, central distortion, matched UV photography, angular resolution, colour-versus-luminance resolution, and a nonvisual lateral-line example. The visual review checked art direction, scale, crop, contrast, labels, toolbar collisions, and visibility of the selected perspective. It identified long headings overlapping the bottom toolbar and the active row falling beyond the scroll viewport. The simulator received targeted heading fit and active-row scrolling corrections. [Screenshot catalogue](docs/screenshots/phase3/README.md)

### Local software-renderer timing

A separate production probe measured the browser interval from setting the route fragment to the simulator reporting the new source ready. Each arm immediately advanced through six warmed scenes at 960 × 600, in Chromium 159.0.8154.6 with SwiftShader.

| Observed path | Minimum | Median | Maximum |
| --- | ---: | ---: | ---: |
| Retained WebGL2 renderer | 544.2 ms | 603.0 ms | 3,188.4 ms |
| Leave Explore and reopen between samples | 95.8 ms | 163.3 ms | 222.4 ms |

The retained path was slower in this probe. The two paths schedule different queued work, and the ready event measures renderer state rather than frame presentation or display refresh. The resource checks observed one context across multiple switches, one release at Home, and stable idle frames after the last update.

A separate retained-renderer diagnostic on the local development server inserted a 350 ms pause between the same six scene switches. The median route-to-ready interval was 1,003.7 ms, with a range of 771.3–1,287.1 ms. Instrumented synchronous calls to `texImage2D` took 2,183.1 ms in total and up to 467.8 ms per call. Source texture upload was the largest instrumented call cost on SwiftShader. Divider moves and adjustment changes reuse the current image texture. Hardware panning, sustained input latency and frame-time profiling remain open.

## Verification limits

Physical-device testing, hardware-GPU timing, actual screen-reader sessions, and psychophysical or clinical validation remain pending. The automated results cover software output under the tested Windows/browser conditions. Accessibility verification includes keyboard controls, focus return, exposed slider values and plot summaries, and reduced motion. Scientific interpretation remains bounded by each perspective’s documented inputs and limits. [Scientific register](SCIENTIFIC-REFERENCES.md)
