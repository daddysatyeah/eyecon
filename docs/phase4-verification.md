# EYECON. Phase 4 verification

## Local review

| Experience | Production preview |
| --- | --- |
| Opening | [Home](http://127.0.0.1:4173/) |
| Approved perspective library | [Explore](http://127.0.0.1:4173/#explore) |
| Camera and mobile connection | [Live Vision](http://127.0.0.1:4173/#live) |
| Local photograph editor | [Studio](http://127.0.0.1:4173/#studio) |
| Listening experience | [Beyond Sight](http://127.0.0.1:4173/#beyond-sight) |

The review build remains local. Additional expenditure was ₹0. The opening, gallery, photography, perspective catalogue and authored studies keep their approved Phase 3.3 source assets. Phase 4 integrates the new destinations through the existing dock and extends the shared renderer to camera frames and local images. The 113 Explore regression cases passed, including 42 individual perspective checks each in WebGL2 and Canvas 2D. [Explore audit](phase33-verification.md) · [Explore screen evidence](screenshots/phase33/README.md)

## Live Vision

Activation requires an explicit tap on a phone-sized touch device in a secure context. The camera is video-only. The stage supports front/rear requests, live swipe comparison, hold-to-reveal, an original frame capture to Studio, scientific notes and measured paint cadence. Render dimensions and engine are visible under Camera quality. Auto reduces render resolution following sustained slow input. 720p, 1080p, 30 FPS and 60 FPS are requests subject to device and renderer limits. The phone interface fills the viewport when browser fullscreen is unavailable.

| Perspective | Camera demonstration and limit |
| --- | --- |
| Typical vision | Camera RGB reference, shaped by the camera and display. |
| Protanopia | Machado linear-sRGB protan transform. An educational representation of colour confusions. |
| Tritanopia | Machado linear-sRGB tritan transform. The input camera and display constrain colour. |
| Complete achromatopsia | Luminance with reduced detail in display space. Individual acuity, light sensitivity and adaptation vary. |
| Domestic dog | Approximation of dichromacy using available RGB. It illustrates colour and coarse detail on the display. |
| Cataracts | Softening and highlight-weighted scatter. Cataract type, severity and glare vary. |
| Astigmatism | Angle-adjustable directional blur. Angle refers to the display kernel. |
| Glaucoma | Authored regions of reduced detail around an assumed fixation point. |

**Myopia and hyperopia** remain in Explore’s registered Zürich street study. Relative depth lacks the inverse-metre calibration the optical kernels need. Metric mobile inference candidates have unverified browser accuracy, latency and temporal registration on target phones. Explore provides the measured depth input and invalid-pixel mask. [Depth and model feasibility](phase4-feasibility.md) · [Registered source](phase3-depth-source.md)

**Desktop QR** is built locally from a reachable HTTPS serving URL or the explicitly configured canonical HTTPS URL. The default loopback preview provides connection guidance. The verification build used `https://example.org/portfolio/eyecon/#live` as its QR fixture. An independent decoder recovered that exact path and hash from the rendered pixels. Clipboard comparison passed. A physical scan of a private reachable preview remains pending.

**Live Mirror** remains unavailable. Two real same-document WebRTC peers sent a 128 × 96 canvas video track without a microphone or ICE service. Phone-to-laptop signalling, connectivity, recovery and safe session expiry require cross-device evidence before an interface can be enabled. [Transport experiment](phase4-feasibility.md#live-mirror)

### Measured camera rendering

The production benchmark used Chromium 159.0.8154.6 on Windows 11 Pro with an emulated 390 × 664 viewport and a synthetic 20 FPS camera. Each cell is the median of five approximately one-second paint-rate samples. The Protanopia window follows the reference window and includes the effect of any quality reductions already made by Auto.

| Renderer | Reference before input adaptation | Reference with input adaptation | Protanopia with input adaptation | Camera at end |
| --- | ---: | ---: | ---: | --- |
| Intel HD Graphics 620 · ANGLE Direct3D11 | 20 FPS | 18 FPS | 18 FPS | 1280 × 720 |
| SwiftShader · WebGL2 | 2 FPS | 2 FPS | 7 FPS | 640 × 360 |
| Forced Canvas 2D | 4 FPS | 12 FPS | 16 FPS | 640 × 360 |

On Intel, one 1280 × 720 texture allocation served 252 frame updates. SwiftShader reallocated at 960 × 540 and 640 × 360 as the source shrank, then continued with subimage updates. The first displayed measurement took 3.69–4.10 seconds across the three profiles, including permission fixture startup and the first sample. Tracks ended on exit in every profile. SwiftShader remains slow and Canvas can reduce visible detail. The measured results characterize this host and fixture. Phone throughput and the 60 FPS request remain device-dependent. [Before adaptation](phase4-camera-before-adaptation.json) · [Final timing and allocation samples](phase4-camera-performance.json)

## Studio

The preview accepts local JPEG, PNG, WebP, AVIF and platform-decodable HEIC/HEIF. An undecodable format produces a recovery message and preserves the prior photograph. Desktop supports drop, and the phone interface can open the platform camera file picker. Live Vision passes the original pixels in memory. The editor supports a slider, split panes and hold-to-reveal. Original and simulated panels use the same source and framing.

The 42-row browser catalogue exposes 5 supported, 6 illustrative, 2 registered-depth, 7 specialized-imagery and 22 Explore-only entries. Unsupported entries open the pertinent study in Explore. Exports support PNG, high-quality JPEG, simulated-only, side-by-side and labelled compositions. Download is available directly. Native file sharing requires platform support and uses only the file prepared by the user. [Full 42-row matrix](phase4-studio-compatibility.md)

The browser audit activated all 42 entries, dropped a 4032 × 3024 image, exported at source dimensions and decoded the exported PNG supplied to a test share receiver. The Canvas fallback produced a decodable 3462 × 1299 PNG from a 4033 × 3025 input. A reference pixel stayed at RGB 192, 57, 57 and the corresponding protanopia output was RGB 95, 88, 56. The small fixture verified 641 × 359 simulated output and a 1282 × 386 labelled JPEG. The EXIF case rotated a 120 × 50 JPEG to 50 × 120. Direct OS share destinations remain a physical-device check.

## Beyond Sight

| Environment and route | Field-recorded ambience and positional cues | Bed |
| --- | --- | --- |
| [Indian Street Market](http://127.0.0.1:4173/#beyond-sight/market) | Two Kolkata markets with a moving Mumbai crowd excerpt | 3:13 |
| [Rural Indian Village](http://127.0.0.1:4173/#beyond-sight/village) | Uttar Pradesh early morning cattle, goats and voices with a separate hand pump | 4:25 |
| [Deep Forest](http://127.0.0.1:4173/#beyond-sight/forest) | Belgian binaural woodland, steady creek and moving footsteps | 3:40 |
| [Ocean Shore](http://127.0.0.1:4173/#beyond-sight/ocean) | Outer Banks shoreline with a distinct nearby breaker | 4:30 |
| [Indian Railway Station](http://127.0.0.1:4173/#beyond-sight/railway) | New Delhi platform with a separate Indian train pass-by | 3:50 |
| [Indian Monsoon](http://127.0.0.1:4173/#beyond-sight/monsoon) | Kolkata roof rain with near and distant excerpts from a Kolkata monsoon storm | 4:00 |
| [Indian City](http://127.0.0.1:4173/#beyond-sight/city) | Chennai traffic with a separate positioned vehicle pass | 4:52 |
| [Midnight Silence](http://127.0.0.1:4173/#beyond-sight/midnight) | North Carolina night insects and frogs with an archival Florida barred owl | 3:40 |

Eight stereo beds and ten mono cue files are bundled. The engine streams the selected stereo bed and decodes its cues after an explicit action. HRTF nodes place cues with inverse-distance attenuation. Some positions move via AudioParam ramps. The master uses gain ramps and dynamics compression. Scene changes crossfade. The controls support keyboard operation, volume, mute, pause, a dim display, optional sound-source viewing, guided text and locally available device narration. Pure Immersion plays the environment alone. Leaving the page releases playback and the audio context. Browsers without Web Audio use a labelled stereo recording mode with guidance specific to the recording.

Source records identify recording locations, author and original metadata, published redistribution licence and delivered edits. Public playback sources included MP3 derivatives, as documented. All 18 AAC files passed full digital decode checks and total 34,837,046 bytes. The Chromium runtime test scheduled a moving cue through a real HRTF node. The separate offline render measured 1.94–6.25 dB left-over-right for the four tested cue inputs placed on the left. Playback and transition checks used all eight environments. Headphone listening remains pending for perceived balance, location and loop boundaries. [India sources and measurements](phase4-audio-india.md) · [Nature and monsoon sources](phase4-audio-nature.md) · [HRTF data](phase4-audio-spatial-evidence.json) · [Full digital decode](phase4-audio-decode.json)

## Privacy, accessibility and offline

- The production browser check under `/eyecon/` ran through loopback with the network unavailable. The cached shell reopened Explore, Studio processed a local upload, Live Vision rendered a synthetic stream, and Ocean Shore played from its cached audio. The worker held both the bed and cue. A byte-range check returned HTTP 206 and 32 bytes. An uncached City recording reached its recovery state. The request probe observed only the app origin or local Blob URLs. Cache inspection found only public URLs under the app path. The clear-media control removed the visited files and retained the application shell. [Production test data](phase4-production-evidence.json)
- The manifest resolves an app identity, start URL and scope under the repository path, with standalone display and 192 and 512 px icons. Chromium reported zero installability errors through its browser protocol. Install gestures, launched standalone behaviour and Safari storage eviction remain device checks.
- Camera tracks, frame callbacks, textures, temporary Blob URLs and audio resources are released on the tested exit paths. Background handling was exercised through browser events. Photos and captures use local memory, with no account, external image upload, microphone request or analytics in the Phase 4 paths. **Clear offline media** in About clears visited public media.
- Browser checks cover keyboard comparison and volume controls, reduced-motion entry, focus restoration and accessible control labels. The rendered review covered desktop, portrait and landscape, including camera and permission states, all eight environment photographs and the selector sheets. Assistive-technology use and physical phone screen dimensions remain pending. [21 production captures](screenshots/phase4/README.md)

## Device coverage and approval

Chromium 159 ran with Intel HD Graphics 620 and a SwiftShader comparison. Playwright WebKit 27.2 on Windows verified Studio export, Beyond Sight routing and Monsoon stereo playback. It displayed Live's recovery state because that harness exposed no camera API. The iPhone 15, Android, an installed PWA window, camera FPS on phones, native-share OS targets and mixed audio on real headphones remain open physical checks. The private-device checklist covers HTTPS, QR scanning, permission and camera switching, render cadence, headphone listening and install/offline behavior. [Physical verification checklist](phase4-feasibility.md#private-physical-device-preview)

The full Chromium run passed 122 cases. A landscape test initially focused the shared header while the lazy camera route opened. The corrected camera-scoped test and the additional Studio and stereo fallback cases passed, giving 125 distinct passing cases across the runs. Focused runs covered the final changes to camera and audio. The production build and subpath verifier also passed. [Test report](../TEST-REPORT.md) · [Raw output](phase4-automated-results.txt)

The local review is the Phase 4 approval gate. The saved source and evidence are in `refs/eyecon/checkpoints/phase4-final`. After approval, the next step is the private iPhone 15 and headphone validation checklist with the current Windows build. Further phases and public deployment require separate authorization. [Development checkpoint and next steps](../DEVELOPMENT-STATUS.md)
