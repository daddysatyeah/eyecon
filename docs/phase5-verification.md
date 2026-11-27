# EYECON. Phase 5 verification

**NOT READY — RELEASE BLOCKERS REMAIN**

The temporary private EYECON preview is available on the test tailnet. The user verified that the iPhone 15 opened the private HTTPS site, scanned the desktop QR successfully and started the camera. The user reported only 0–1 rendered FPS in Safari. Live rendering is a release blocker. Native sharing, Home Screen installation, headphone listening and assistive-technology checks remain pending. Additional expenditure was ₹0. [Private device checklist](phase5-device-checklist.md)

## Trusted HTTPS and QR verification

The production files and desktop QR destination passed Windows HTTPS verification. The user confirmed that the iPhone 15 opened the trusted preview, scanned the desktop QR and started the camera. The separate disconnected-network check has no recorded observation.

## iPhone 15 camera follow-up

The original scheduler depended exclusively on video-frame callbacks when the API existed, even with a fully transparent, one-pixel video element. The FPS sampler depended on the same callbacks. WebKit documents a dependence on video presentation for these callbacks. The candidate keeps the inline source behind the opaque render surface, watches for missing or sparse callbacks and uses playback progress as a fallback. A separate timer reports draw submissions. Media-clock fallback submissions may include the same source frame more than once. The diagnostics identify the active clock, browser frame counters, render size, and CPU-side upload and draw call durations. They collect no imagery and make no measurement of sensor or GPU completion timing. The physical cause and the sustained iPhone rate still require a retest. [WebKit presentation dependency](https://bugs.webkit.org/show_bug.cgi?id=282797)

The candidate passed five focused Chromium tests. The two new cases throttled callbacks to about one per second while camera playback continued. They recovered to 13 submissions/s in WebGL2 and 15 in Canvas in the sampled intervals, then reported zero when playback progress was frozen. A separate Protanopia production benchmark used the Windows Intel HD 620 and the 720p synthetic fixture. The 30 FPS setting measured 29.85 presented and 29.58 submitted FPS over 15 seconds. The 60 FPS setting measured 56.71 presented and 52.70 submitted FPS over 45 seconds. Raw timing is saved in the ignored `.preview/phase5-private/camera-candidate-timing.json` file. These results measure Windows Chromium. The same private HTTPS route serves the camera candidate, and the HTTPS responses for its index and worker matched the built files.

In the physical retest, the user reported 7 rendered FPS in Typical vision with WebGL2 and both targets set to Auto. Safari reported a 360 × 640 camera at 30 FPS and a 318 × 563 render surface. The detailed diagnostics were absent. These observations do not identify the bundle that Safari executed or show measured frame delivery. The private camera comparison uses a separate `/camera-lab.html` document URL that the worker does not serve from its offline shell. Windows verified that this URL returns the new entry `index-CFrD2xsO.js` and that the corresponding Live Vision bundle contains the pipeline selector. The phone displays the loaded build in Camera quality for cross-checking.

The comparison keeps one stream and disables adaptive resizing to hold inputs constant between modes. Native displays the inline video without a canvas. Minimal WebGL2 uses a one-sample shader, while full WebGL2 runs the existing shader at the same target dimensions and with the same texture update. Further modes switch from `texSubImage2D` to `texImage2D`, omit periodic React metrics updates, remove visual chrome, or use Canvas. Camera quality captures the last completed interval before the dialog opens. Animation callback gaps provide an indirect measure of scheduling and compositing pressure. GPU timing is a sampled draw-only result and appears only on browsers that expose a disjoint timer query. Physical comparison results are pending, including whether Safari exposes GPU timing.

Windows Chromium completed all seven modes over the private HTTPS route with one synthetic camera stream and no page errors. In one run the minimal and full Typical vision draws sampled 0.35 ms and 35.04 ms on the GPU, with average texture update calls below 1 ms in both modes. A second run sampled 24.66 ms for full Typical vision and 0.36 ms for the per-perspective program. Both paths submitted about 20 FPS in that second run. Protanopia also reached about 20 FPS in both modes, with draw samples of 1.12 and 1.32 ms. The GPU measurements are single samples, and the rate observations from this short synthetic-camera run do not establish a sustained rate or a Safari bottleneck.

The opt-in per-perspective renderer reuses its source texture and compiles the existing effect formulas with a constant selector. Typical vision uses the one-sample shader. A video-frame fixture produced identical 8-bit RGBA output for all eight effects under single view, split view and reveal, and when returning to Typical vision. The separate comparison document `/camera-lab-optimized.html` serves `index-9tFx0YHM.js`. Both comparison documents are on the same private origin. The optimized renderer remains a test option pending physical validation.

## Starting point and changes

The workspace tree matched Phase 4 checkpoint `a4d8040` before editing. The full baseline run passed all 125 Chromium cases. Phase 5 kept the 42 Explore perspectives, photograph variants, cinematic opening, visual studies and all 18 audio files. The first integration checkpoint is `4239959`. [Development status](../DEVELOPMENT-STATUS.md)

| Area | Issue found and correction |
| --- | --- |
| Camera pacing | A fixed callback timestamp gate discarded delivered frames around the 30 FPS boundary. Delivered frames at the requested cadence are eligible, and faster sources use media-time pacing. Camera quality now shows reported input settings separately from rendered output. |
| Short-screen layouts | The dock covered the Beyond Sight chooser at 320 px and overlapped landscape playback. The listening toolbar now stays above the dock. In short landscape Studio, the perspective picker uses a sheet so the photograph and export controls fit in view. |
| Accessibility | Live and Studio exposed labels on generic elements. Preview semantics now match their content and controls. The keyboard skip link retains the current route. The desktop Explore control and audio volume target meet the tested minimum size. |
| Loading and privacy | A failed lazy bundle could leave a blank route. Its recovery screen leaves navigation available. The Explore renderer is loaded on demand and Studio discards its personal photo and export URLs when replaced or closed. |
| Static hosting and offline | The production build has a same-origin content policy, packaged font files, and no-referrer metadata. Shell revisions include static contents and install fresh copies. The two-version test verifies client-safe activation and keeps visited public media across the update. |
| Sources and software notices | Alternate destinations point to the same studies where publisher redirects blocked the test client. React, React DOM, Scheduler and EYECON software licence notices are bundled and linked. |

## Functionality and release compatibility

The local production verification covered Home, Explore, Live Vision, Studio and Beyond Sight. Tests cover direct visits, browser history, refresh, fullscreen and its fallback, keyboard comparison, the loading error path and repeated dismissal. The build can be served under a repository subpath. The QR fixture uses a configured HTTPS test link.

- **Explore.** The current catalogue contains 12 Humans, 10 Animals, 10 Birds and 10 Fish perspectives. Both renderers exercise all 42, including reference alignment, bounds, selector thumbnails, source notes, measured invalid depth and context cleanup. Per-study methodology, scientific limits and the final approved scene audit remain available. [Scientific register](../SCIENTIFIC-REFERENCES.md) · [Explore audit](phase33-verification.md) · [Approved perspective screenshots](screenshots/phase33/README.md)
- **Live Vision.** Browser camera tests use synthetic input. Camera access is video-only and user-initiated. The UI offers eight RGB or display-space demonstrations, science notes, comparison and original capture into Studio. Real iPhone-facing cameras, long-running behaviour and switching have no physical result yet. Live Mirror remains unavailable. Live myopia and hyperopia require registered metric distances and invalid-pixel masks. Explore retains the measured demonstrations. [Feasibility findings](phase4-feasibility.md)
- **Studio.** Browser checks cover drag/drop and file inputs, repeated PNG, JPEG and WebP imports, EXIF orientation, HEIC decode recovery, compatibility across all 42 entries, comparison and Blob cleanup. The large-image audit decodes a 4032 × 3024 PNG. The real OS share sheet is pending. The browser handoff uses a test share receiver and the download fallback is exercised. [Compatibility matrix](phase4-studio-compatibility.md)
- **Beyond Sight.** All eight environments use attributed field recordings. Chromium exercises playback, mode changes, switching, mute, volume, pause and cleanup. The original stereo bed remains available in the Windows WebKit fallback without authored spatial cues. [Recording licences and provenance](../ASSET-LICENSES.md)

## Digital audio and listening

All 18 AAC files decoded fully in FFmpeg. Stereo beds are 193–292 seconds and integrated loudness ranges from −29.1 to −25.0 LUFS. The highest asset true peak was −5.5 dBTP. Each bed's first and last 30 ms measured at or below −31.17 dBFS. These are delivery-file measurements. A real headphone review of seams, comfort, realism and perceived spatial separation remains pending.

| Environment | Measured signal checks |
| --- | --- |
| Indian Street Market | Passing crowd clip biased left at the start position and right at the opposite point. |
| Rural Indian Village | Hand-pump input biased right at its authored position. |
| Deep Forest | Flowing water biased left. Footstep endpoints biased right and left. |
| Ocean Shore | Nearby breaker biased right. |
| Indian Railway Station | Passing train endpoints biased left and right. |
| Indian Monsoon | Separate thunder clips biased left and right at their authored positions. |
| Indian City | Vehicle endpoints biased left and right. |
| Midnight Silence | Owl biased right at its authored position. |

An offline render of the ten actual cues using the app's HRTF and inverse-distance settings found the expected channel bias in all ten cases. Doubling source distance lowered output energy by 5.20–5.69 dB. These measurements verify digital channel and attenuation behaviour. Field-recording locations, source formats and edits are recorded per asset. Several sources were delivered through public compressed previews. [Audio decode, levels and positioning data](phase5-audio.json) · [Listening checklist](phase5-device-checklist.md#headphone-listening)

## Camera performance

Benchmarks used Windows Chromium 159 with an emulated iPhone 15 viewport and an FFmpeg-generated 1280 × 720, 60 FPS camera input. The test requested either 30 FPS, 60 FPS or Auto. The main workload was the Protanopia renderer. The 60 FPS test ran for 45 seconds. Observed input is the video-element presentation counter. The rendered count is application draw submission. Neither metric measures sensor loss or screen photon timing.

| Renderer and setting | Observed input FPS, final | Rendered FPS, baseline → final | Final draw interval p50 / p95 |
| --- | ---: | ---: | ---: |
| Intel HD 620, 720p at 30 | 29.72 | 24.49 → 29.72 | 32.1 / 56.6 ms |
| Intel HD 620, 720p at 60 | 53.45 | 49.82 → 50.76 | 17.0 / 33.5 ms |
| SwiftShader Auto | 10.53 | 4.59 → 4.90 | 197.5 / 348.0 ms |
| Forced Canvas Auto | 16.08 | 14.97 → 13.86 | 68.3 / 106.2 ms |

In the 30 FPS test, 447 presented frames corresponded to 447 draw submissions, compared with 368 draws for 449 observed input frames in the baseline. In the 60 FPS test, 121 observed presentations had no corresponding app draw during the sampling window. The Intel 60 FPS median callback-to-submit work was 1.0 ms, with a 1.8 ms p95. Browser-reported synthetic capture-to-submission had a 7.5 ms median and 15.6 ms p95. The median upload call was 0.9 ms. The hardware profile allocated one video texture and no per-frame framebuffer. Both software profiles ended at 640 × 360 input under Auto. The slower software results are still visible in the shipped quality indicators.

The 45-second Intel test sampled JavaScript heap at 4.55, 5.21 and 4.93 MB. Those samples include browser instrumentation and reflect normal allocation and collection. The GPU memory resident size was not available. Tracks ended at route exit in all four profiles. [Baseline samples](phase5-camera-baseline.json) · [Final scheduler samples](phase5-camera.json)

## Production performance

Cold opening measurements used three samples per build and profile with browser caching and service workers disabled. The mobile-shaped Windows test used 4× CPU slowdown, 60 ms imposed latency and 10 Mbps nominal throughput. These are local Chromium diagnostics. The application shell and visited-media behaviour were checked separately with its service worker enabled.

| Measure | Phase 4 baseline | Phase 5 production |
| --- | ---: | ---: |
| Entry JavaScript, uncompressed | 382,096 bytes | 330,482 bytes |
| Desktop initial resource transfer | 486,939 bytes | 466,351 bytes |
| Mobile-shaped initial resource transfer | 428,811 bytes | 408,223 bytes |
| Desktop median initial LCP | 476 ms | 436 ms |
| Mobile-shaped median initial LCP | 912 ms | 772 ms |

The opening stayed on the same photographic assets. The museum ships 127,303,808 bytes across 176 WebPs and 34,837,046 bytes across 18 M4As. Opening resource traces selected the matching hero image and loaded no audio. The service worker preloads the code shell during idle startup and stores public media as it is visited. Repeated Explore loops created and deleted 18 textures in both builds. [Opening, asset, heap and scene-transition data](phase5-product.json)

## Accessibility, privacy and offline

- Accessibility checks use axe rules scoped to WCAG 2.2 AA and earlier applicable tags, instrumented keyboard and touch interaction, viewport geometry and visual review. Automated checks leave photo-dependent contrast and spoken behaviour for manual verification. This report does not make a WCAG conformance claim. [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- The final scan covered 58 rendered states in six viewport profiles. Axe 4.14.1 scanned 23 desktop and iPhone-sized states and reported zero violations. Contrast checks in 18 states still required human judgment against photographic backgrounds. Geometry probes found no horizontal overflow or covered in-view controls. The Windows and phone profiles used browser automation. [Viewport and accessibility data](screenshots/phase5/audit.json)
- The npm audit returned zero known advisories. Production policy restricts scripts, fonts and connections to the app origin, allowing local Blob access for user edits and the needed inline styling. The verification harness confirmed a harmless injected inline script was blocked. Camera permission is explicit, microphone is not requested, and no analytics or personal-file uploads were observed. Host-level framing and permissions headers can be configured when selecting the approved HTTPS host.
- The service-worker update test held the old shell while its client was open, replaced it after activation, kept a previously visited photograph, reopened Studio offline with the new policy, and recovered online. The production subpath test checks the manifest, QR fixture, cached audio range response, local photo export and clear-offline-media behaviour. [Service-worker and policy evidence](phase5-update.json)
- The production subpath test decoded the QR pixels and clipboard link. Chromium returned no manifest installability errors. Offline Ocean Shore returned 206 and a 32-byte range, Studio exported a local fixture, the synthetic camera rendered, and an unvisited recording displayed recovery. Cache clearing retained the app shell. Public storage is limited to 72 image entries and 24 audio entries. Windows WebKit 27.2 passed Studio export and stereo Monsoon playback. [Production browser evidence](phase5-production.json)

## Scientific and rights audit

The inventory found 42 references with documented methods and limitations, 30 attributed wildlife thumbnails, and all 18 audio credits. It checked 153 unique source destinations. The scripted client received successful responses from 149. The remaining four returned HTTP 403. The two iNaturalist photographs have published observation records, the lanternfish figure is in the credited paper and its Commons archive, and the Assam asset is in the versioned Zenodo dataset. The in-app links still identify the original works. The approved display models and their limitations remain unchanged. [Inventory](phase5-references.json) · [Chameleon observation](https://api.inaturalist.org/v1/observations/330360729) · [Falcon observation](https://api.inaturalist.org/v1/observations/12075369) · [Lanternfish figure record](https://commons.wikimedia.org/wiki/Category:Media_from_Ohtsuka_et_al_-_10.1051/parasite/2018057) · [Assam dataset](https://zenodo.org/records/6604547)

## Separate product walkthrough

The desktop walkthrough entered through the animated opening, selected Humans, opened and dismissed the scientific note, visited desktop Live guidance, imported and exported a licensed sample in Studio, switched to Guided listening, paused and returned to Explore. It observed no unhandled page errors. The six-viewport review separately checked compact, landscape and portrait layouts, scientific-dialog readability, audio controls and the editor. Keyboard navigation, labels and automated checks inform the accessibility review. Actual screen-reader interpretation remains pending. [Walkthrough record](phase5-walkthrough.json) · [Rendered review](screenshots/phase5/README.md)

## Automated verification and checkpoint

The final production build passed 131 unique Chromium cases in one run with zero failed and zero skipped. The earlier 125-case baseline is preserved separately. Windows WebKit smoke, the two-version PWA update, TypeScript, the default production build and the dedicated local audit scripts passed within their stated scope. The final source and evidence are saved in `refs/eyecon/checkpoints/phase5-local-verification`. The working branch and index retain their original structure. [Test report](../TEST-REPORT.md) · [Full run and verification output](phase5-automated-results.txt)

## Launch gate

Retest Live Vision on the iPhone 15 after loading the camera candidate over the same private HTTPS origin. Record the Safari build, frame-rate counters, active scheduler and call timings. If the cap persists, compare the two WebGL upload modes and the Canvas fallback on the same scene and quality settings. Continue with the other physical checks once Live rendering is stable. [Physical checklist](phase5-device-checklist.md)
