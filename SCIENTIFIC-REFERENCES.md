# EYECON. scientific references

## Phase 5 reference check

The 42-entry inventory verifies a documented reference, method and limitation for every perspective and matches each scene and thumbnail to the local assets. Phase 5 adjusted four research links to accessible copies or records of the same studies. It preserved the measured inverse-metre Zurich source, prepared optical and sensory examples, and authored study conditions. The camera and Studio renderers continue to use only captured RGB for their compatible models. [Reference and source inventory](docs/phase5-references.json)

## Phase 4 application of the Explore models

Live Vision uses the existing RGB transforms, reference and display-space examples on camera data. Studio exposes their applicability individually. A phone image changes with exposure, white balance, optics and compression. Camera pixels and output angles are uncalibrated. Fixed local fields such as glaucoma use an assumed fixation position. Acuity and scatter examples use the detail and luminance the sensor captured. [Studio matrix](docs/phase4-studio-compatibility.md)

Live myopia and hyperopia require registered and calibrated inverse-metre distances with an invalid-pixel mask. The browser candidates reviewed either estimate relative depth or need validation of metric accuracy and runtime performance on target phones. The registered Zürich demonstration remains in Explore. [Feasibility and linked studies](docs/phase4-feasibility.md) · [Depth source](docs/phase3-depth-source.md)

Beyond Sight preserves stereo recordings and positions independent mono excerpts using the browser HRTF and inverse-distance model. Scene geometry, cue motion and timing are authored. Recordings can come from distinct places and times as shown in the credit records. Listener perception varies with the browser’s HRTF, output device and the listener. [Web Audio spatialization specification](https://www.w3.org/TR/webaudio/#Spatialization) · [Field-recording evidence](docs/phase4-audio-india.md) · [Nature recordings](docs/phase4-audio-nature.md)

The library contains 42 perspectives across Humans (12), Animals (10), Birds (10), and Fish (10). Each entry isolates a property supported by the linked source or a physical relationship used to explain that property. Explore uses prepared local scenes. Screen geometry, illumination, accommodation, adaptation, and personal experience limit translation from an interactive demonstration to an actual visual system.

## Representation and inputs

Confidence refers to the fidelity of the named demonstration. It does not rate another species’ subjective perception or an individual’s vision. Digital references and published transforms have high confidence within the stated inputs. The optical models have moderate confidence for the mechanism they isolate. Qualitative and prepared views have illustrative confidence for their spatial, temporal, or display representation. Measured stimulus values remain limited to their published study conditions.

- **Photographic reference** retains the original RGB image. Both comparison views use one source frame and the same crop within their comparison geometry.
- **Visual model** implements a published transform or an explicit optical mechanism. The display remains an educational approximation. Protanopia and tritanopia use the Machado severity-1 matrices on linear sRGB, clipping before re-encoding. Astigmatism uses an elongated point-spread approximation. Cataracts combines local softening and highlight-weighted scatter. [Machado et al. supplements](https://www.inf.ufrgs.br/~oliveira/pubs_files/CVD_Simulation/CVD_Simulation.html) · [W3C sRGB transfer function](https://www.w3.org/TR/css-color-4/#predefined-sRGB)
- **Qualitative illustration** transforms a single RGB photograph using a bounded image-space model, such as local loss of fine detail or sequential reframing. Parameter labels identify the property illustrated. These controls are independent of clinical severity or biological estimates.
- **Educational scene illustration** uses symbolic cues, staged comparisons or a local photographic detail. The lab figures and their independent controls are available in Perspective information. The honeybee view is separately labelled paired photographic evidence. The author-provided UV-bandpass exposure records the same flower and uses display colours with an uncalibrated passband and sensitivity. Thermal, spectral, polarization and spacing cues use authored examples. The underlying photograph supplies context.

### Registered depth model

The Zürich RGB photograph and measured depth channel come from a pinned ZüriPano release. EYECON projects both into the same rectilinear crop. The lossless map uses red for inverse metres (byte ÷ 255) and green for measurement validity. 66.21% of prepared pixels have valid measurements. Invalid pixels retain the original colour. Colour resampling near large inverse-depth differences receives reduced weight.

For each valid pixel, object vergence D is reciprocal distance in metres. Myopia uses max(0, D_far − D). The limited-accommodation hyperopia example uses max(0, D − D_available). Both feed a bounded image-radius kernel scaled for the demonstration. Viewing distance, pupil diameter and the viewer's optics limit calibration. The test fixtures use fixed near, far and unknown-depth regions in the registered photograph. [Depth provenance](docs/phase3-depth-source.md)

### Documented changes to the proposed list

Eurasian woodcock uses the taxon directly measured in the field study. European starling demonstrates gaze-dependent bill-tip visibility. Picasso triggerfish replaces the conditional eyed flounder slot with primary behavioural comparisons of chromatic and luminance grating acuity. The sensitivity, perception, disability, and animal vision claims below remain scoped to the cited conditions. [Phase 3 evidence audit and numerical checks](docs/phase3-science-audit.md)

### Phase 3.1 scene guidance

Each perspective has an observation hint in the simulator information modal. The revised photographs supply comparison landmarks and appropriate visual texture. They preserve the original geometry for both halves of each comparison. The model for central distortion uses a smaller authored warp. Photographs supply no spectral, thermal, polarization, motion or registered depth channels beyond the expressly documented inputs. The eagle uses terrain to illustrate scale and a study-linked grating to illustrate spatial resolution. [Scene audit](SCENE-AUDIT.md)

### Phase 3.2 presentation

The 24 earlier floating studies now open on demand in Perspective information. Each has an in-scene replacement tied to the same characteristic. Dots, traces, cones, and rings depict authored targets and schematics, including for scenes without thermal, spectral, or polarimetric measurements. The cavefish rings illustrate a nonvisual lateral-line cue. The static budgerigar markers describe cue spacing and emit no flicker. [Presentation audit](docs/phase32-presentation-audit.md)

### Phase 3.3 physical alignment and controlled stimuli

Direct comparisons share the same source sample and camera geometry. Four-eyed fish field isolation now changes shading at the registered display boundary with fixed texture coordinates. The Rock pigeon sequence is a separate motion study because thrust deliberately changes viewpoint. UV-bandpass and visible exposures of the Rudbeckia were visually registered during preparation. The eagle samples preserve scale and use progressively reduced spatial sampling. The Swiss valley supplies distant detail for the optical exercise and does not establish the eagle’s range.

- **Western diamondback.** The two authored temperatures give signed relative radiance contrast `((273.15 + prey)/(273.15 + sand))⁴ − 1`. Zero contrast suppresses the colour mask. The alpha channel describes one coarse subject region in the photographed coordinates. The contrast colours describe only the demonstration, with no calibrated angular resolution or prey detection threshold. [Source and mask](docs/phase33-sources.md#western-diamondback-mask-and-contrast) · [Pit-organ optics](https://doi.org/10.1242/jeb.006965)
- **Picasso triggerfish.** The test reported 62%-correct pooled thresholds of 3.94 cycles/° for black–white (95% CI 3.47–4.49), 1.71 for green–yellow (1.46–1.93) and 1.89 for pink–purple (1.59–2.38). The demo’s two patches share geometry corresponding to a nominal 4 cm stimulus at 50 cm. A smooth contrast cue illustrates the ranking around each estimate. The RGB green and yellow use near-equal display-relative luminance. They are not matched to the animal’s double-cone catches. The authors note higher overall luminance of their black–white stimulus as a potential confound. The submerged photograph provides habitat context independent of the authored targets. [Cheney et al., methods and results](https://pmc.ncbi.nlm.nih.gov/articles/PMC9080752/)

## Humans

### Typical vision

Photographic reference. Explore uses the Kabukichō, Tokyo scene. An unchanged version of the source photograph provides a reference for comparison.

The renderer shows the image in standard RGB without a simulation transform.

**What to notice** · Start with the neon signs, the nearby pedestrians and the buildings down the lane. These are the reference colours and edges for comparison.

The camera, display and viewing conditions all shape this reference. Individual human vision varies. [W3C · sRGB and linear light](https://www.w3.org/TR/css-color-4/#predefined-sRGB-linear)

### Protanopia

Visual model. Explore uses the Kabukichō, Tokyo scene. Without the usual long-wavelength cone signal, some reds and greens are harder to tell apart. Reds can also appear darker.

The scene uses the published Machado 1.0 protan transform in linear sRGB. Compare the signs and lights on either side of the divider.

**What to notice** · Move the divider across a red lantern or sign. Watch how saturated red gets darker and some red–green distinctions narrow.

This educational approximation represents colour confusions on an RGB display. Personal experience and viewing conditions vary. [Machado, Oliveira & Fernandes (2009)](https://pubmed.ncbi.nlm.nih.gov/19834201/)

### Tritanopia

Visual model. Explore uses the Kabukichō, Tokyo scene. The usual short-wavelength cone signal is absent. Some blues and greens are harder to distinguish, as are some yellows and pinks.

The scene uses the published Machado 1.0 tritan transform in linear sRGB.

**What to notice** · Slide the divider over the yellow lettering and the nearby blue and green signs. Notice which cool hues become harder to separate and how the yellows shift.

This educational approximation represents colour confusions on an RGB display. Personal experience and viewing conditions vary. [Machado, Oliveira & Fernandes (2009)](https://pubmed.ncbi.nlm.nih.gov/19834201/)

### Astigmatism

Visual model. Explore uses the Kabukichō, Tokyo scene. Differences in optical power across orientations can make some edges look less sharp than others.

An elongated point-spread kernel redistributes light along an adjustable axis. Rotate it and look at the vertical and horizontal edges.

The control is **Blur direction**. The range is 0 to 180°, in steps of 5°.

**What to notice** · Rotate the blur direction while looking at the vertical sign strokes and horizontal sign borders. One set of edges softens more than the other.

The angle describes the on-screen demonstration. The blur does not model a prescription, corneal geometry or accommodation. [National Eye Institute · Refractive errors](https://www.nei.nih.gov/eye-health-information/eye-conditions-and-diseases/refractive-errors/types-refractive-errors) · [Adaptive optics study of astigmatic blur](https://pmc.ncbi.nlm.nih.gov/articles/PMC3458847/)

### Cataracts

Visual model. Explore uses the Kabukichō, Tokyo scene. A clouded lens can scatter light, reducing contrast and producing glare around bright objects.

A broad scattering kernel spreads light from bright features across surrounding pixels. The veil softens local contrast.

**What to notice** · Move the divider across a bright streetlamp. The light spreads into the darker area around it and nearby lettering loses contrast.

The effect illustrates one optical mechanism. Cataract type, severity, colour changes and glare differ between people. [National Eye Institute · Cataracts](https://www.nei.nih.gov/eye-health-information/eye-conditions-and-diseases/cataracts) · [Study of retinal light scatter in cataracts](https://pubmed.ncbi.nlm.nih.gov/16565008/)

### Myopia

Visual model. Explore uses the Gubelstrasse, Zürich scene. In uncorrected myopia, an object beyond the far point produces optical defocus. Objects closer to the eye can remain resolved.

Co-registered laser range supplies distance for the Zürich photograph. The far-point setting controls the positive difference between far-point vergence and object vergence in inverse metres. That difference determines the radius of a depth-aware sample kernel.

The control is **Far-point vergence**. The range is 0.05 to 0.4 D, in steps of 0.01 D.

**What to notice** · Move the divider across a distant façade, then the nearby curb or scooter. Compare how much detail each distance loses as you change the far point.

The selected far point defines a simplified optical example. Pupil size, visual angle, accommodation and prescription details vary. Unmeasured pixels keep their photographic values. [National Eye Institute · Types of refractive errors](https://www.nei.nih.gov/eye-health-information/eye-conditions-and-diseases/refractive-errors/types-refractive-errors) · [Cholewiak, Love & Banks · Defocus and accommodation](https://pubmed.ncbi.nlm.nih.gov/30193343/)

### Hyperopia

Visual model. Explore uses the Gubelstrasse, Zürich scene. With hyperopia and a limited accommodative reserve, a nearby object may demand more focusing power than the eye can supply. A distant object can remain clear in this example.

The same laser-ranged photograph drives a separate near-defocus model. Blur increases where measured object vergence exceeds the available near-focus capacity. Samples across large measured depth discontinuities receive less weight.

The control is **Available near focus**. The range is 0.05 to 0.4 D, in steps of 0.01 D.

**What to notice** · Slide the divider over the nearby curb or scooter, then over a building farther down the street. In this limited-focus example the nearer edges soften more.

Some people with hyperopia accommodate successfully at distance or near. This fixed illustrative accommodation scenario has no prescription mapping. Unmeasured pixels keep their photographic values. [National Eye Institute · Types of refractive errors](https://www.nei.nih.gov/eye-health-information/eye-conditions-and-diseases/refractive-errors/types-refractive-errors) · [Cholewiak, Love & Banks · Defocus and accommodation](https://pubmed.ncbi.nlm.nih.gov/30193343/)

### Complete achromatopsia

Qualitative illustration. Explore uses the Poppy field scene. Complete congenital achromatopsia commonly involves very limited colour discrimination, reduced acuity and light sensitivity.

A linear-light luminance projection and an acuity-limiting spatial kernel illustrate two separable properties on the flower scene.

**What to notice** · Compare a poppy petal and the fine stems beneath it. The hue differences drop out and some small edges soften.

Display luminance remains comfortable and ordinary. This lesson leaves photophobia, nystagmus, rod adaptation and the spectrum of individual acuity unmodelled. [GeneReviews · Achromatopsia](https://www.ncbi.nlm.nih.gov/books/NBK1418/)

### Glaucoma

Qualitative illustration. Explore uses the Shibuya Crossing, Tokyo scene. Glaucoma can damage different regions of the visual field. People may describe missing, indistinct or blurred information, and patterns vary.

Two soft, asymmetric example regions lose fine detail and local contrast. The control shifts the assumed fixation relative to the example field.

The control is **Horizontal fixation**. The range is -30 to 30%, in steps of 5%.

**What to notice** · Slide the divider over lettering or pedestrians at either edge of the crossing. Change horizontal fixation to see where fine detail fades in local patches.

This field is an authored example. Binocular compensation, progression and the position, shape and depth of a person’s field loss require individual assessment. [Crabb et al. · How does glaucoma look?](https://pubmed.ncbi.nlm.nih.gov/23415421/) · [Hu et al. · Patient-reported symptoms](https://pmc.ncbi.nlm.nih.gov/articles/PMC4206382/)

### Macular degeneration

Qualitative illustration. Explore uses the Grand Central Terminal scene. Age-related macular degeneration can alter central vision. Straight features may look distorted, and central detail may be harder to resolve.

The demonstration applies a localized coordinate warp and softened detail around an adjustable assumed fixation point. Follow the straight edges and lettering in the scene.

The control is **Horizontal fixation**. The range is -30 to 30%, in steps of 5%.

**What to notice** · Follow a straight window mullion or masonry edge near the centre as you move fixation. It bends or softens as the affected area passes over it.

The distortion is one authored illustration. Its location, appearance, binocular coverage and compensatory gaze behaviour vary among people. [National Eye Institute · Age-related macular degeneration](https://www.nei.nih.gov/eye-health-information/eye-conditions-and-diseases/age-related-macular-degeneration) · [Crossland et al. · Fixation stability](https://pubmed.ncbi.nlm.nih.gov/15228511/)

### Diabetic retinopathy

Qualitative illustration. Explore uses the Gubelstrasse, Zürich scene. In some cases, bleeding into the vitreous can lead to floating spots or streak-like shadows. Earlier retinopathy may have no noticeable symptoms.

Translucent, soft-edged strands and shadows augment the same city photograph. The control steps the shadow position to show a mobile optical obstruction.

The control is **Shadow position**. The range is -3 to 3, in steps of 1.

**What to notice** · Change Shadow position while looking at a bright wall, pavement or sky. A soft translucent shadow moves across the fixed scene.

The authored shadows illustrate one possible symptom. They do not represent a universal retinal field pattern or disease stage. [National Eye Institute · Diabetic retinopathy](https://www.nei.nih.gov/eye-health-information/eye-conditions-and-diseases/diabetic-retinopathy)

### Monocular viewing

Prepared illustration. Explore uses Gubelstrasse, Zürich. Two separated viewpoints supply binocular disparity. One viewpoint still carries overlap, perspective, relative size and other depth cues.

An authored schematic projects a near and far marker onto two horizontally displaced viewpoints. Inspect each eye or both projections. The street remains the same photographic reference.

The control is **Viewpoints**. Available states are Left eye, Both eyes, Right eye.

**What to notice** · Select Both eyes and compare the yellow near marker with the blue far marker. The near one shifts farther between the two rows. The street’s perspective stays visible even in a single view.

The drawing illustrates cue availability and does not recreate adaptation, lived experience or stereoscopic output on a flat display. [Durgin, Proffitt, Olson & Reinke · Disparity and pictorial depth cues](https://pubmed.ncbi.nlm.nih.gov/7790841/)

## Animals

### Domestic dog · *Canis lupus familiaris*

Qualitative illustration. Explore uses the Yuen Long playground scene. Behavioural experiments indicate that dogs have two cone classes for colour vision. Some colours that humans distinguish readily are harder for dogs to separate.

A qualitative blue–yellow display map retains a luminance channel and a single opponent colour axis. The four playground colours put different parts of that mapping in one scene.

**What to notice** · Sweep the divider over the red slide and green rails, then the blue-violet slide and yellow roof. Compare how those colour differences change in the display model.

RGB pixels lack the spectral data needed to predict canine cone responses. This illustrates a colour discrimination pattern, without modelling acuity or field of view. [Neitz, Geist & Jacobs (1989)](https://pubmed.ncbi.nlm.nih.gov/2487095/) · [Kasparson et al. · Colour cues and brightness (2013)](https://pubmed.ncbi.nlm.nih.gov/23864600/)

### Domestic cat · *Felis catus*

Optical illustration on a photograph of a Kerala courtyard. A vertical slit pupil can make defocus depend on contour orientation when a feature is outside the focal plane.

A full-scene point-spread approximation uses a round or vertically elongated set of samples. Both sides use the aligned courtyard photograph. The test cross remains available in the Info study.

The control is **Aperture**. Available states are Round, Vertical slit.

**What to notice** · Switch from Round to Vertical slit. Compare the joints in the paving and the differently oriented bars of the gate.

This illustration treats the scene as one defocused plane and uses approximate aperture shapes. The photograph supplies no registered depth, measured pupil size or retinal response. [Banks et al. · Why do animal eyes have pupils of different shapes?](https://pmc.ncbi.nlm.nih.gov/articles/PMC4643806/)

### Horse · *Equus caballus*

Qualitative illustration. Explore uses the Amisk Field scene. The horse retina has a horizontal region of increased ganglion cell density. It supports relatively detailed sampling across a band of the visual field.

An adjustable band preserves horizon detail as the spatial kernel progressively reduces finer structure away from it.

The control is **Band height**. The range is -25 to 25%, in steps of 5%.

**What to notice** · Move Band height across the fence line or distant trees. Look for the strip that holds fine edges as texture above and below it softens.

The band represents relative sampling only. Display angle, eye rotation, binocular coverage, anatomy and posture are not calibrated. [Harman et al. · Horse eye and retinal anatomy](https://pubmed.ncbi.nlm.nih.gov/10505953/)

### Common chameleon · *Chamaeleo chamaeleon*

Prepared illustration. Explore uses the Doñana fern path scene. A chameleon can track separate targets with the eyes and also coordinate its eyes on a common target.

Two authored gaze vectors steer toward separate targets, then toward a shared target when you select convergence.

The control is **Tracking task**. Available states are Separate targets, Converge.

**What to notice** · Pick a near fern and a distant trunk on opposite sides of the path. In the diagram, switch to Converge and follow the two gaze lines toward a shared target.

The drawing is an orientation example and leaves visual field shape, lens optics and neural combination unspecified. [Ketter Katz et al. · Eye movements are not truly independent](https://pubmed.ncbi.nlm.nih.gov/26157161/)

### Western diamondback · *Crotalus atrox*

Prepared illustration. Explore uses Southern California desert. A rattlesnake’s pit organs respond to warming from incoming infrared radiation, alongside a separate ocular visual pathway.

The same photograph supplies both views and a hand-traced mask locates one desert kangaroo rat. Set example temperatures for the prey and sand. The ideal blackbody T⁴ relation determines the signed contrast of the broad mask. The photo remains visible as context in both views.

The scene controls are **Prey temperature** (18 to 38 °C) and **Sand temperature** (14 to 42 °C), both in 1 °C steps. The earlier fixed-background radiance experiment is available in Perspective information.

**What to notice** · Set prey and sand to the same example temperature. The prey-shaped contrast disappears. Increase the prey setting or warm the sand past it to see the contrast change sign at the same location.

The temperatures are authored examples for two uniform regions. The mask’s soft edge illustrates coarse spatial detail, with no calibrated receptive field. False colours encode the sign of the example contrast. No temperature, emissivity, distance or species detection threshold comes from the photograph. [Gracheva et al. · Molecular basis of infrared detection](https://doi.org/10.1038/nature08943) · [Kohl et al. · Infrared sensory maps](https://pubmed.ncbi.nlm.nih.gov/24989331/) · [Ebert & Westhoff · Infrared sensitivity and orientation](https://pubmed.ncbi.nlm.nih.gov/16788817/) · [Bakken & Krochmal · Thermal optics and resolution](https://doi.org/10.1242/jeb.006965)

### Tau emerald dragonfly · *Hemicordulia tau*

Prepared illustration. Explore uses Still water, Canberra. Neural recordings in this dragonfly found selected small-target responses shaped by the targets’ recent paths.

Step through two authored trajectories. The highlighted trace stays attached to one candidate and shows the predicted region ahead of its last position.

The control is **Trajectory step**. The range is 0 to 6, in steps of 1.

**What to notice** · Use the fixed reeds as a reference. Step through the authored tracks and follow the selected dot and its prediction circle while the other dot follows a separate path.

The drawing illustrates a principle from one class of neuronal response. Its trace and time steps are authored and do not specify full-field perception or timing thresholds. [Fabian et al. · Selective attention and prediction](https://pmc.ncbi.nlm.nih.gov/articles/PMC6807275/)

### Bold jumping spider · *Phidippus audax*

Qualitative illustration. Explore uses the Poppy field scene. This spider’s principal eyes support high-acuity inspection. Secondary eyes detect motion across a wider area and help direct attention.

A small inspection window preserves detail while the surrounding image retains coarser structure. Move the inspection window to redirect principal-eye attention.

The control is **Inspection direction**. The range is -35 to 35%, in steps of 5%.

**What to notice** · Move Inspection direction along the stems and flowers. The small inspection window preserves details of whichever target it crosses.

The single RGB image demonstrates division of labour. It leaves secondary-eye motion thresholds and the number and angular geometry of eye fields uncalibrated. [Winsor et al. · Secondary eyes direct attention](https://doi.org/10.1242/jeb.231035)

### Western honeybee · *Apis mellifera*

Prepared illustration. Explore uses Rudbeckia flower. Honeybees have ultraviolet-, blue- and green-sensitive receptor classes. Ultraviolet differences can carry a floral cue.

Compare visible-light and UV-bandpass photographs of the same flower, paired at the same scale and framing. A dark guide becomes more obvious in the separate UV capture. Use the optional study to inspect each exposure independently.

The control is **Flower photograph**. Available states are Visible light and UV bandpass · false colour.

**What to notice** · Switch the flower from Visible light to UV bandpass, or use the swipe comparison. Look for the dark guide at the petal bases in the separate UV capture.

Display colours identify the recorded bandpass. The capture has no calibrated honeybee receptor response. Any slight differences in alignment or illumination come from the two separate exposures. [Reser et al. · Honeybee colour discrimination](https://pubmed.ncbi.nlm.nih.gov/23155394/)

### Common cuttlefish · *Sepia officinalis*

Prepared illustration. Explore uses La Ciotat seagrass, Mediterranean. Cuttlefish can detect differences in the orientation of linearly polarized light under controlled conditions.

Two ideal polarized patches have identical input luminance but orthogonal orientations. Rotate an ideal analyzer and compare their physical cos² transmission curves.

The control is **Analyzer orientation**. The range is 0 to 90°, in steps of 5°.

**What to notice** · Rotate Analyzer orientation and follow the brightness of the two symbolic patches. The ideal pair match near 45°.

The result models an ideal optical analyzer, with no estimate of neural sensitivity or real polarization in the reef photograph. Ordinary displays generally cannot present this stimulus as specified. [Cartron et al. · Polarization vision](https://pubmed.ncbi.nlm.nih.gov/23430993/)

### Mantis shrimp · *Haptosquilla trispinosa*

Prepared illustration. Explore uses Flynn Reef, Great Barrier Reef. Many spectral receptor classes do not guarantee finely spaced wavelength discrimination. Behavioural discrimination in this species was coarser than receptor count alone might suggest.

Position two monochromatic stimulus markers on a wavelength scale to compare their separation with labelled, protocol-specific evidence. The reef is a photographic backdrop.

The control is **Stimulus separation**. The range is 5 to 40 nm, in steps of 5 nm.

**What to notice** · Increase Stimulus separation and watch the symbolic cues move apart. Open the detailed illustration to compare that separation with the measured range.

Marker colour is a display legend. Thresholds depend on stimulus wavelength and experimental conditions. Newer evidence supports some opponency in stomatopods. [Thoen et al. · A different form of colour vision](https://pubmed.ncbi.nlm.nih.gov/24458639/) · [Wang et al. · Evidence for opponency](https://pmc.ncbi.nlm.nih.gov/articles/PMC11744319/)

## Birds

### American barn owl · *Tyto furcata pratincola*

Qualitative illustration. Explore uses Minnesota prairie at dusk. Lab experiments with American barn owls (Tyto furcata pratincola) found that dimmer conditions shifted their peak sensitivity toward coarser patterns and lowered peak contrast sensitivity.

The illustration suppresses fine texture and redistributes tonal contrast in the prepared forest photograph. Shadow detail and coarse structure guide the comparison.

**What to notice** · Sweep across the shape of the tree and the grass beneath it. The approximation retains more of the coarse silhouette than the fine grass texture.

The scene is an illustration of spatial contrast. Display luminance, angular size and dark adaptation are uncalibrated on ordinary screens. [Orlowski, Harmening & Wagner (2012)](https://pubmed.ncbi.nlm.nih.gov/23220576/)

### Wedge-tailed eagle · *Aquila audax*

Prepared illustration. Explore uses the Lauterbrunnen Valley scene. Behavioural tests in the wedge-tailed eagle measured unusually high grating acuity under controlled viewing conditions.

Compare the same photographed rooftops with two sampling limits. The reference uses an illustrative 30 cycles/° and the study example uses 132 cycles/°, the lower bound of Reymond’s 132–143 cycles/° maximum range. Each crop uses the same framing and successive smoothing passes before resampling at approximately two samples per cycle for the assumed detail width. Both are displayed at the same size.

The scene control is **Assumed detail width**, from 0.10° to 1.60° in steps of 0.05°. The optional grating study retains its **Grating frequency** control from 15 to 180 cycles/°, in steps of 15 cycles/°.

**What to notice** · Reduce the assumed width and compare how much roof-edge detail each sample retains. The study illustrates what a smaller angular detail means without changing the scale of the photograph.

The angle is an authored scale for the example with no camera or display calibration. The photographic samples can only retain or discard detail already recorded. Real spatial acuity depends on contrast, luminance and conditions. Reymond reported that eagle acuity fell sharply at lower luminance. [Reymond · Spatial visual acuity of the eagle](https://www.sciencedirect.com/science/article/pii/0042698985902263) · [Lauterbrunnen source photograph](https://commons.wikimedia.org/wiki/File:Lauterbrunnen_Valley_(50094290591).jpg)

### Eurasian woodcock · *Scolopax rusticola*

Prepared illustration. Explore uses Carpathian forest floor. Measured visual fields in the Eurasian woodcock include rearward and overhead coverage while the bill is directed toward the ground.

A plan-view sector sketch isolates the direction of coverage relative to the bill. The two views contrast a simplified field drawing with its rearward direction highlighted over a plausible woodland feeding substrate.

The control is **Field view**. Available states are Both lateral fields, Rearward coverage.

**What to notice** · Switch to Rearward coverage and follow the highlighted sector behind the bill axis in the plan view.

The 2D schematic depicts orientation. Its arcs are illustrative and have no measured extent or projection from the forest photograph. [Martin · Visual fields of the woodcock](https://doi.org/10.1007/BF00192728)

### Rock pigeon · *Columba livia*

Qualitative illustration. Explore uses Gubelstrasse, Zürich. When pigeons walk, periods of relative head stabilization alternate with forward head thrust.

Step through a standalone head-motion illustration. During consecutive hold steps the photograph stays aligned. A thrust step deliberately reframes the photograph to indicate head relocation.

The control is **Walking phase**. Available states are Hold · start, Hold · end, Thrust, Next hold.

**What to notice** · Step from Hold start to Hold end and watch one vertical sign. Its position stays steady during the hold and shifts at Thrust.

The still-photo projection has no measured velocity, depth-dependent parallax or retinal timing. The deliberately stepped interaction emits no flicker. [Troje & Frost · Head-bobbing and visual stabilization](https://pubmed.ncbi.nlm.nih.gov/10667977/) · [Jiménez Ortega et al. · Stabilizing head movements](https://pubmed.ncbi.nlm.nih.gov/19554318/)

### Broad-tailed hummingbird · *Selasphorus platycercus*

Prepared illustration. Explore uses Scarlet gilia, Sierra Nevada. Field experiments showed discrimination between nonspectral stimuli that combine separated wavelengths, including mixtures of ultraviolet and visible light.

Compare relative UV and red cone excitation for two experimental UV-plus-red mixtures. The bar lengths use the approximate proportions reported in Figure 2C.

The control is **Experimental mixture**. Available states are Red weighted, UV weighted.

**What to notice** · Switch between Red weighted and UV weighted. Watch the two symbolic components change emphasis, then open the detailed illustration to compare their reported proportions.

The bars represent reported relative excitation. The display supplies no physical ultraviolet or subjective colour. Minor contributions from other cone channels are omitted. [Stoddard et al. · Nonspectral colour vision in hummingbirds](https://doi.org/10.1073/pnas.1919377117)

### European starling · *Sturnus vulgaris*

Prepared illustration. Explore uses Amisk Field. Visual-field measurements relate changes in eye position to how the open bill tips can enter the viewing field during feeding.

A bill-tip drawing shows two qualitative gaze configurations. Switch between forward and probing positions to inspect where the open tips lie relative to the field.

The control is **Gaze configuration**. Available states are Forward, Probing.

**What to notice** · Switch from Forward to Probing. Check whether the two open bill tips fall within the highlighted wedge.

The schematic illustrates a feeding geometry hypothesis. It does not estimate blind-field extents or assign measured gaze to the background photograph. [Martin · Visual fields and eye movements of the starling](https://doi.org/10.1007/BF00604174)

### Peregrine falcon · *Falco peregrinus*

Prepared illustration. Explore uses Cir Pass, Dolomites. One hypothesis links a falcon’s straight-ahead head pose and off-axis sharp vision to curved approach paths.

Step along one authored curve to compare heading and target sightline. The plan-view diagram isolates the proposed off-axis viewing geometry.

The control is **Approach step**. The range is 0 to 6, in steps of 1.

**What to notice** · Find the curved trail and a separate ridge point. Step along the diagram: the heading follows the curve while the sightline continues towards the target.

This is one geometric hypothesis consistent with field observations. Real flights and viewing directions vary, and the drawn curve contains no tracked flight data. [Tucker et al. · Curved flight paths and viewing geometry](https://pubmed.ncbi.nlm.nih.gov/11076739/)

### Great cormorant · *Phalacrocorax carbo sinensis*

Qualitative illustration. Explore uses the At the waterline scene. Immersion reduces corneal refractive power. Great cormorants can accommodate rapidly after entering water.

Step from the aerial reference through an illustrative transient underwater blur and back toward focus. The split-level photograph holds scene content constant.

The control is **Optical state**. Available states are In air, Just immersed, Refocused.

**What to notice** · Watch the ripples or streambed below the waterline. They soften at Just immersed and regain detail at Refocused while the bank stays visible.

The kernel illustrates the optics of a transition. Step spacing, blur radii, achieved acuity and accommodation times are uncalibrated. [Katzir & Howland · Rapid accommodation in cormorants](https://pubmed.ncbi.nlm.nih.gov/12547938/)

### Oilbird · *Steatornis caripensis*

Prepared illustration. Explore uses Cueva del Guácharo, Venezuela. The nocturnal oilbird has a light-gathering eye and a layered rod retina. Collecting more photons can improve the chance of detecting a faint signal.

The study described irregular rod banks up to three receptors deep. An authored probability example compares one absorber layer with three ideal independent layers, using one minus the probability of passing every layer.

The control is **Example capture per layer**. The range is 5 to 60%, in steps of 5%.

**What to notice** · Increase capture per layer. The two outcomes brighten with the overall chance of capture. The three-layer example catches more across the same incoming path.

The independent-layer assumption and single-layer probability are explanatory. They do not estimate oilbird sensitivity or illumination in the photographed scene. [Martin et al. · The eyes of oilbirds](https://pubmed.ncbi.nlm.nih.gov/14740100/) · [Rojas et al. · Photoreceptor properties](https://pubmed.ncbi.nlm.nih.gov/15051964/)

### Budgerigar · *Melopsittacus undulatus*

Prepared illustration. Explore uses West MacDonnell Ranges. Behavioural tests in budgerigars found that temporal discrimination varies with luminance.

A stationary time trace represents requested stimulus frequency and lets users compare spacing with the behavioural result discussed in the paper. No screen flicker is generated.

The control is **Diagram frequency**. The range is 30 to 105 Hz, in steps of 5 Hz.

**What to notice** · Increase Diagram frequency. More events fit in the adjustable strip while the reference strip stays still. Both represent the same time interval.

The trace is a time diagram. Device refresh, subjective motion and the animal’s response under other luminances are separate questions. [Boström et al. · Rapid temporal vision in budgerigars](https://pmc.ncbi.nlm.nih.gov/articles/PMC5263199/)

## Fish

### Four-eyed fish · *Anableps anableps*

Qualitative illustration. Explore uses At the waterline. The greater four-eyed fish (Anableps anableps) swims at the surface. Each eye can receive light from air and water through separate optical regions.

Both fields are drawn from one split-level photograph with fixed image coordinates. Isolate the aerial or aquatic field to see how they can supply two views across the surface.

The control is **Field to inspect**. Show both fields, the aerial field or the aquatic field. Shading remains in the same coordinates as the original.

**What to notice** · Show both fields, then isolate each. The bank and streambed stay in the same positions as attention shifts between air and water.

The boundary follows the approximate centre of the photographed waterline. The shading identifies the two fields without adjusting the optics or claiming a measured visual field. [Perez et al. (2017) · Eye development](https://pmc.ncbi.nlm.nih.gov/articles/PMC5394668/)

### Barreleye · *Macropinna microstoma*

Prepared illustration. Explore uses Aleutian open water · 700 m. Observations showed that the tubular eyes can rotate from an upward orientation toward the front.

An orientation diagram rotates the same authored narrow optical axis between two reported directions. The dark underwater photograph provides spatial context.

The control is **Viewing axis**. The range is 0 to 90°, in steps of 15°.

**What to notice** · Find the bright surface overhead. Rotate Viewing axis from Forward toward Upward and follow the diagram’s narrow wedge between the two directions.

Angular width, brightness and the role of the eye’s green pigment remain outside this illustration. Intermediate control states are schematic. [Robison & Reisenbichler · Tubular eyes and transparent head](https://doi.org/10.1643/CG-07-082)

### Goldfish · *Carassius auratus*

Prepared illustration. Explore uses Drina headwaters. Under some testing conditions goldfish identify a learned surface across changes in illumination.

Two matching crops of the river stones compare a controlled RGB illuminant with a simple gain-normalized reference. The optional study repeats the same idea with authored reflectance patches.

The control is **Test illuminant**. Available states are Neutral, Blue weighted, Longwave weighted.

**What to notice** · Change Test illuminant and compare the two views of the same stones. The left view changes under the example light while the normalized reference holds steady.

The patch algebra demonstrates illuminant compensation, without asserting a particular goldfish adaptation model or reconstructing its additional spectral channels. [Dörr & Neumeyer · Colour constancy](https://pubmed.ncbi.nlm.nih.gov/8733152/) · [Limits of colour constancy](https://pubmed.ncbi.nlm.nih.gov/11085641/)

### Lanternfish · *Symbolophorus evermanni*

Prepared illustration. Explore uses Pacific open water · 901 m. Some lanternfish have a localized yellow retinal pigment. It has been hypothesized to change the contrast of bioluminescent signals against downwelling light.

Switch between schematic spectra before and after a shortwave-attenuating optical filter. Signal and background are separately labelled authored spectra.

The control is **Optical channel**. Available states are Unfiltered, Shortwave attenuated.

**What to notice** · Switch to Shortwave attenuated and watch the blue background bands fade behind the same authored flash. The expedition photograph supplies deep-water context.

The curves illustrate a proposed function. The midwater photograph was lit by the expedition camera system. It supplies no optical spectrum or measured contrast for this model. [de Busserolles et al. · Spectral tuning in lanternfishes](https://pubmed.ncbi.nlm.nih.gov/25766394/)

### Sevenspot archerfish · *Toxotes chatareus*

Prepared illustration. Explore uses a photograph taken below the surface off Brittany. An aerial target viewed from underwater appears along a refracted sightline. Archerfish can direct shots at aerial prey in the presence of this optical displacement.

The ray diagram in Info uses Snell’s law with idealized indices 1.00 for air and 1.333 for water. Vary the air incidence angle to compare apparent and geometric directions.

The control is **Air incidence angle**. The range is 0 to 75°, in steps of 5°.

**What to notice** · Raise the air incidence angle. Follow the solid ray to the fish and extend it back through the waterline along the dashed direction to see where the target appears.

The underwater photograph is an optical analogue. The planar example omits surface waves and the fish’s targeting behaviour. [Timmermans & Vossen · Prey capture and refraction](https://pubmed.ncbi.nlm.nih.gov/11011106/) · [Timmermans · Shooting behaviour](https://pubmed.ncbi.nlm.nih.gov/11470501/)

### Scalloped hammerhead · *Sphyrna lewini*

Prepared illustration. Explore uses Abrolhos, Brazil. Physiological field measurements found a mean anterior overlap of 31.7° in scalloped hammerheads.

The plan view centres the study’s 31.7° overlap wedge on the heading. Rotate the heading to explore the overlap direction.

The control is **Heading**. The range is -60 to 60°, in steps of 10°.

**What to notice** · Rotate Heading and follow the shared wedge. It turns while its 31.7° example width stays the same.

The wedge represents the mean in one measurement method. It leaves stereopsis, moving eye fields and the full scene projection unresolved. [McComb, Tricas & Kajiura · Enhanced visual fields](https://doi.org/10.1242/jeb.032615)

### Picasso triggerfish · *Rhinecanthus aculeatus*

Prepared illustration. Explore uses Hawaiʻi Island reef flat. Square-wave grating experiments found a higher behavioural resolution for achromatic than chromatic stimuli in this species.

Two authored stripe patterns stay at the same size and use the same nominal frequency. As the bands get finer, the colour pattern fades around 1.71 cycles per degree and the light–dark pattern fades around 3.94. The original paper also reports 1.89 for its pink–purple pattern.

The control is **Pattern frequency**. The range is 0.5 to 5 cycles/°, in steps of 0.25 cycles/°.

**What to notice** · Start with coarse stripes, then raise Pattern frequency. Colour stripes blend before the light–dark stripes, even though both tiles have the same spacing.

The RGB colours and gradual fading illustrate a behavioural result under one set of test conditions. The screen has no calibrated angular size, receptor match or measured contrast-response curve. The light–dark test was brighter overall, which may have contributed to the difference. [Cheney et al. · Behavioural and anatomical acuity](https://pmc.ncbi.nlm.nih.gov/articles/PMC9080752/)

### Stoplight loosejaw · *Malacosteus niger*

Prepared illustration. Explore uses Atlantic open water · 700 m. A retinal photosensitizer enhances sensitivity toward longer wavelengths in this deep-sea fish, alongside its unusual far-red bioluminescence.

Toggle the symbolic far-red beam and inspect the same authored prey in both states. The separate wavelength plot compares shorter and longer example signals.

The scene control is **Extra far-red channel**. Available states are Far-red off and Far-red example on. The optional wavelength comparison has an independent control.

**What to notice** · Turn the symbolic far-red channel on and off. The authored prey stays in one position while its contrast changes. The photographed siphonophore shows deep-water context.

The beam and prey are authored cues. The photograph records a siphonophore under expedition lights. Display red is a label for the separate far-red example and carries no measured intensity, distance or subjective colour. [Douglas et al. · Enhanced red sensitivity](https://www.nature.com/articles/30871) · [Douglas et al. · Retinal mechanisms](https://pubmed.ncbi.nlm.nih.gov/11079412/)

### Mexican cavefish · Pachón · *Astyanax mexicanus (Pachón population)*

Prepared illustration. Explore uses Cenote Dos Ojos. Behavioural experiments found attraction to a vibrating stimulus in Pachón cavefish, with a reported response peak near 35 Hz. The lateral line helps detect water movement.

An authored concentric wave drawing represents water movement around a target. Step the wave position while the photographed cave remains visible.

The control is **Wave position**. The range is 0 to 5, in steps of 1.

**What to notice** · Step Wave position and follow the rings spreading from the vibrating target toward the lateral line. The rings illustrate a cue sensed as water movement.

This is a nonvisual mechanism shown visually for explanation. The image contains no flow measurement and the drawing does not reproduce the experience of reduced vision. [Yoshizawa et al. · Vibration attraction behaviour](https://pubmed.ncbi.nlm.nih.gov/20705469/) · [Yoshizawa et al. · Evolution of cavefish sensory traits](https://pubmed.ncbi.nlm.nih.gov/23270452/)

### Larval zebrafish · *Danio rerio (larvae)*

Prepared illustration. Explore uses Khalihamari stream, Assam. Larval zebrafish use a specialized retinal region with UV cones in the portion of the visual field used to detect prey.

A schematic forward and upward inspection region contains one authored prey target. Toggle the example UV contribution to see its contrast change without moving the prey.

The control is **Stimulus channel**. Available states are Visible cue, Added UV cue.

**What to notice** · Toggle Added UV cue. The same authored prey outline becomes easier to see in the upper-frontal test region.

The illustration applies to larvae, with schematic geometry. Prey cues are authored and no UV reflectance is inferred from the photograph. [Yoshimatsu et al. · UV cones and prey capture](https://pmc.ncbi.nlm.nih.gov/articles/PMC7383236/)

