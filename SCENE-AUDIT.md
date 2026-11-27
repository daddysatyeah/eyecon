# EYECON. scene audit

## Phase 3.3 final Explore review

The final review audited the 42 perspectives individually using their desktop and mobile renders. The retained scenes and corrected contexts were assessed for species cue, habitat relevance, lighting, camera geometry, legibility, scientific fit, licensing, comparison behaviour and operation at both viewport sizes.

[42 perspectives and final statuses](docs/phase33-verification.md) · [Before and after](docs/screenshots/phase33/BEFORE-AFTER.md) · [Current desktop and mobile captures](docs/screenshots/phase33/README.md) · [New sources and rights](docs/phase33-sources.md)

## Phase 3.1 baseline

Each of the 42 entries was reviewed against actual simulator captures at 1280 × 800 desktop and 390 × 664 mobile CSS pixels. For photographic effects the comparison uses one rendered crop on both sides. Diagrams and the UV inset sit over their common original photo. Typical vision is the untransformed reference.

Of the 42 perspective assignments, **25 retained** their photograph and **17 changed**. Across distinct backgrounds, **10 of 11 original photographs** remain in use and **12 new source photographs** enter Explore. Seceda remains part of the archived Phase 3 evidence. Gubelstrasse and the Drina headwaters were reused for a different lesson with a suitable cue.

Review criteria were scientific relevance, identifiable colour/spatial evidence, foreground and distance cues, lighting, ecological context, source image quality, preservation of evidence in the two crops, and effect/illustration visibility on the same-scene comparison. Each entry records the actionable finding and the relevant limitation.

[All current comparison captures](docs/screenshots/phase31/README.md) · [Changed scenes before and after](docs/screenshots/phase31/SCENE-CHANGES.md) · [Photographic rights](ASSET-LICENSES.md) · [Scientific references](SCIENTIFIC-REFERENCES.md) · [Test and timing report](TEST-REPORT.md)

## Humans

### Typical vision

- **Visual characteristic** · Photographic reference.
- **Previous scene and finding** · Kabukichō. Dense, credible night street gives saturated signs, lamp highlights, pedestrian edges and a clear sightline. Original is the whole view.
- **Retained scene** · Kabukichō, Tokyo. Verify the alley, large signs and some nearer people remain in portrait. This is the photographic RGB baseline.
- **What to notice** · Start with the neon signs, the nearby pedestrians and the buildings down the lane. These are the reference colours and edges for comparison.
- **Scientific suitability** · The renderer shows the image in standard RGB without a simulation transform.
- **Asset** · Basile Morin. [Tokyo street](https://commons.wikimedia.org/wiki/File:Colorful_neon_street_signs_in_Kabukich%C5%8D,_Shinjuku,_Tokyo.jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- **Verification** · Reviewed both rendered crops and the photographic reference. [Desktop](docs/screenshots/phase31/typical-desktop.jpg) · [Mobile](docs/screenshots/phase31/typical-mobile.jpg)
- **Remaining limitation** · The camera, display and viewing conditions all shape this reference. Individual human vision varies.

### Protanopia

- **Visual characteristic** · Red–green colour vision.
- **Previous scene and finding** · Kabukichō. Bright red lanterns and red sign lettering are strong comparison landmarks. A static split places some on the original side only.
- **Retained scene** · Kabukichō, Tokyo. Move the divider across a single red sign. In portrait verify the crop contains red lettering and surrounding green or yellow examples.
- **What to notice** · Move the divider across a red lantern or sign. Watch how saturated red gets darker and some red–green distinctions narrow.
- **Scientific suitability** · The scene uses the published Machado 1.0 protan transform in linear sRGB. Compare the signs and lights on either side of the divider.
- **Asset** · Basile Morin. [Tokyo street](https://commons.wikimedia.org/wiki/File:Colorful_neon_street_signs_in_Kabukich%C5%8D,_Shinjuku,_Tokyo.jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- **Verification** · Reviewed both rendered crops and the same-source comparison. [Desktop](docs/screenshots/phase31/protanopia-desktop.jpg) · [Mobile](docs/screenshots/phase31/protanopia-mobile.jpg)
- **Remaining limitation** · This educational approximation represents colour confusions on an RGB display. Personal experience and viewing conditions vary.

### Tritanopia

- **Visual characteristic** · Blue–yellow colour vision.
- **Previous scene and finding** · Kabukichō. Yellow lettering, blue panels and greenish neon survive into the central corridor. The right half changes markedly.
- **Retained scene** · Kabukichō, Tokyo. Compare the same yellow letters or cool sign panel across the divider. Confirm both hues are still in the portrait crop.
- **What to notice** · Slide the divider over the yellow lettering and the nearby blue and green signs. Notice which cool hues become harder to separate and how the yellows shift.
- **Scientific suitability** · The scene uses the published Machado 1.0 tritan transform in linear sRGB.
- **Asset** · Basile Morin. [Tokyo street](https://commons.wikimedia.org/wiki/File:Colorful_neon_street_signs_in_Kabukich%C5%8D,_Shinjuku,_Tokyo.jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- **Verification** · Reviewed both rendered crops and the same-source comparison. [Desktop](docs/screenshots/phase31/tritanopia-desktop.jpg) · [Mobile](docs/screenshots/phase31/tritanopia-mobile.jpg)
- **Remaining limitation** · This educational approximation represents colour confusions on an RGB display. Personal experience and viewing conditions vary.

### Astigmatism

- **Visual characteristic** · Directional optical blur.
- **Previous scene and finding** · Kabukichō. Many vertical strokes, horizontal cabinet edges and sign borders make directional smearing visible.
- **Retained scene** · Kabukichō, Tokyo. At the same scene landmark compare two approximately perpendicular control positions. Fine lettering is usable in the central portrait strip.
- **What to notice** · Rotate the blur direction while looking at the vertical sign strokes and horizontal sign borders. One set of edges softens more than the other.
- **Scientific suitability** · An elongated point-spread kernel redistributes light along an adjustable axis. Rotate it and look at the vertical and horizontal edges.
- **Asset** · Basile Morin. [Tokyo street](https://commons.wikimedia.org/wiki/File:Colorful_neon_street_signs_in_Kabukich%C5%8D,_Shinjuku,_Tokyo.jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- **Verification** · Reviewed both rendered crops and the same-source comparison. [Desktop](docs/screenshots/phase31/astigmatism-desktop.jpg) · [Mobile](docs/screenshots/phase31/astigmatism-mobile.jpg)
- **Remaining limitation** · The angle describes the on-screen demonstration. The blur does not model a prescription, corneal geometry or accommodation.

### Cataracts

- **Visual characteristic** · Light scatter and glare.
- **Previous scene and finding** · Kabukichō. Bright globes against black sky and white lettering on dark supports demonstrate veiling glare and lowered contrast unusually well.
- **Retained scene** · Kabukichō, Tokyo. Compare one streetlamp and the sign next to it. Ensure at least one lamp–dark boundary stays uncovered in portrait.
- **What to notice** · Move the divider across a bright streetlamp. The light spreads into the darker area around it and nearby lettering loses contrast.
- **Scientific suitability** · A broad scattering kernel spreads light from bright features across surrounding pixels. The veil softens local contrast.
- **Asset** · Basile Morin. [Tokyo street](https://commons.wikimedia.org/wiki/File:Colorful_neon_street_signs_in_Kabukich%C5%8D,_Shinjuku,_Tokyo.jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- **Verification** · Reviewed both rendered crops and the same-source comparison. [Desktop](docs/screenshots/phase31/cataracts-desktop.jpg) · [Mobile](docs/screenshots/phase31/cataracts-mobile.jpg)
- **Remaining limitation** · The effect illustrates one optical mechanism. Cataract type, severity, colour changes and glare differ between people.

### Myopia

- **Visual characteristic** · Distance defocus.
- **Previous scene and finding** · Gubelstrasse. The near curb, scooter and bicycle contrast with measured distant architecture. The scooter straddles the split, and depth-valid regions can be irregular. Existing portrait retains curb and distance.
- **Retained scene** · Gubelstrasse, Zürich. Retain the measured input and crop alignment. Verify a distant façade plus the nearer curb on both device sizes. Preserve unknown depth pixels.
- **What to notice** · Move the divider across a distant façade, then the nearby curb or scooter. Compare how much detail each distance loses as you change the far point.
- **Scientific suitability** · Co-registered laser range supplies distance for the Zürich photograph. The far-point setting controls the positive difference between far-point vergence and object vergence in inverse metres. That difference determines the radius of a depth-aware sample kernel.
- **Asset** · PaGeR authors / ZüriPano. [Gubelstrasse street and LiDAR depth](https://huggingface.co/datasets/prs-eth/ZuriPano) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- **Verification** · Reviewed both rendered crops and the same-source comparison. [Desktop](docs/screenshots/phase31/myopia-desktop.jpg) · [Mobile](docs/screenshots/phase31/myopia-mobile.jpg)
- **Remaining limitation** · The selected far point defines a simplified optical example. Pupil size, visual angle, accommodation and prescription details vary. Unmeasured pixels keep their photographic values.

### Hyperopia

- **Visual characteristic** · Near defocus.
- **Previous scene and finding** · Gubelstrasse. Simulated curb and pavement visibly soften, while the farther building and hedge keep more structure.
- **Retained scene** · Gubelstrasse, Zürich. Test the nearby curb and fine structure on a farther façade at the same divider position. The existing desktop split hides most of the scooter on the simulated side.
- **What to notice** · Slide the divider over the nearby curb or scooter, then over a building farther down the street. In this limited-focus example the nearer edges soften more.
- **Scientific suitability** · The same laser-ranged photograph drives a separate near-defocus model. Blur increases where measured object vergence exceeds the available near-focus capacity. Samples across large measured depth discontinuities receive less weight.
- **Asset** · PaGeR authors / ZüriPano. [Gubelstrasse street and LiDAR depth](https://huggingface.co/datasets/prs-eth/ZuriPano) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- **Verification** · Reviewed both rendered crops and the same-source comparison. [Desktop](docs/screenshots/phase31/hyperopia-desktop.jpg) · [Mobile](docs/screenshots/phase31/hyperopia-mobile.jpg)
- **Remaining limitation** · Some people with hyperopia accommodate successfully at distance or near. This fixed illustrative accommodation scenario has no prescription mapping. Unmeasured pixels keep their photographic values.

### Complete achromatopsia

- **Visual characteristic** · Colour discrimination and detail.
- **Previous scene and finding** · Poppy field. Red petals, green stems, yellow-green leaves and a cool sky supply distinct colour and detail cues.
- **Retained scene** · Poppy field. Confirm poppy and fine stems in the same portrait crop. The two visible effects are hue loss and reduced detail.
- **What to notice** · Compare a poppy petal and the fine stems beneath it. The hue differences drop out and some small edges soften.
- **Scientific suitability** · A linear-light luminance projection and an acuity-limiting spatial kernel illustrate two separable properties on the flower scene.
- **Asset** · Lutz Blohm. [Poppy field](https://commons.wikimedia.org/wiki/File:Alles_bl%C3%BCt_-_Flickr_-_Lutz_Blohm.jpg) · [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/)
- **Verification** · Reviewed both rendered crops and the same-source comparison. [Desktop](docs/screenshots/phase31/achromatopsia-desktop.jpg) · [Mobile](docs/screenshots/phase31/achromatopsia-mobile.jpg)
- **Remaining limitation** · Display luminance remains comfortable and ordinary. This lesson leaves photophobia, nystagmus, rod adaptation and the spectrum of individual acuity unmodelled.

### Glaucoma

- **Visual characteristic** · Regional loss of detail.
- **Previous scene and finding** · Kabukichō. Many peripheral high-frequency signs and faces help. At default split one of the two masks is harder to compare and the selector can veil the far-right region.
- **Selected scene** · Shibuya Crossing, Tokyo. Crosswalk stripes, nearby pedestrians and sign edges across Shibuya give separate peripheral landmarks. Slide over one landmark before moving fixation.
- **What to notice** · Slide the divider over lettering or pedestrians at either edge of the crossing. Change horizontal fixation to see where fine detail fades in local patches.
- **Scientific suitability** · Two soft, asymmetric example regions lose fine detail and local contrast. The control shifts the assumed fixation relative to the example field.
- **Asset** · Yiannis Theologos Michellis. [Shibuya Crossing in Tokyo at night](https://commons.wikimedia.org/wiki/File:Shibuya_Crossing_in_Tokyo_at_night_20140404131650_(27418131742).jpg) · [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)
- **Verification** · Reviewed both rendered crops and the same-source comparison. [Desktop](docs/screenshots/phase31/glaucoma-desktop.jpg) · [Mobile](docs/screenshots/phase31/glaucoma-mobile.jpg) · [Before and after](docs/screenshots/phase31/SCENE-CHANGES.md)
- **Remaining limitation** · This field is an authored example. Binocular compensation, progression and the position, shape and depth of a person’s field loss require individual assessment.

### Macular degeneration

- **Visual characteristic** · Central distortion and detail.
- **Previous scene and finding** · Kabukichō. Central storefront columns and lettering bend very clearly in the existing desktop and portrait renders. Fine detail outside the local region remains recognizable.
- **Selected scene** · Grand Central Terminal. The middle arched windows and surrounding straight masonry give a central target with nearby reference edges. The coordinate warp was reduced for a more restrained example.
- **What to notice** · Follow a straight window mullion or masonry edge near the centre as you move fixation. It bends or softens as the affected area passes over it.
- **Scientific suitability** · The demonstration applies a localized coordinate warp and softened detail around an adjustable assumed fixation point. Follow the straight edges and lettering in the scene.
- **Asset** · D. Benjamin Miller. [Main Concourse, Grand Central Terminal, August 30, 2024 – 001](https://commons.wikimedia.org/wiki/File:Main_Concourse,_Grand_Central_Terminal,_August_30,_2024_-_001.jpg) · [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)
- **Verification** · Reviewed both rendered crops and the same-source comparison. [Desktop](docs/screenshots/phase31/macular-degeneration-desktop.jpg) · [Mobile](docs/screenshots/phase31/macular-degeneration-mobile.jpg) · [Before and after](docs/screenshots/phase31/SCENE-CHANGES.md)
- **Remaining limitation** · The distortion is one authored illustration. Its location, appearance, binocular coverage and compensatory gaze behaviour vary among people.

### Diabetic retinopathy

- **Visual characteristic** · Vitreous shadows.
- **Previous scene and finding** · Kabukichō. Most default shadows are difficult to distinguish from signage, people and natural night shadows. The central dark sky provides too little contrast.
- **Selected scene** · Gubelstrasse, Zürich. Daylight façades, sky and pavement give the translucent shadow a quieter background. The fixed curb and roof edges distinguish shadow movement from scene movement.
- **What to notice** · Change Shadow position while looking at a bright wall, pavement or sky. A soft translucent shadow moves across the fixed scene.
- **Scientific suitability** · Translucent, soft-edged strands and shadows augment the same city photograph. The control steps the shadow position to show a mobile optical obstruction.
- **Asset** · PaGeR authors / ZüriPano. [Gubelstrasse street and LiDAR depth](https://huggingface.co/datasets/prs-eth/ZuriPano) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- **Verification** · Reviewed both rendered crops and the same-source comparison. [Desktop](docs/screenshots/phase31/diabetic-retinopathy-desktop.jpg) · [Mobile](docs/screenshots/phase31/diabetic-retinopathy-mobile.jpg) · [Before and after](docs/screenshots/phase31/SCENE-CHANGES.md)
- **Remaining limitation** · The authored shadows illustrate one possible symptom. They do not represent a universal retinal field pattern or disease stage.

### Monocular viewing

- **Visual characteristic** · Binocular disparity cues.
- **Previous scene and finding** · Gubelstrasse. The scooter, kerb and distant perspective provide useful pictorial depth cues. The left/right authored near and far dots show disparity.
- **Retained scene** · Gubelstrasse, Zürich. Keep both diagram strips readable and the receding street visible behind. The photograph is constant and the dots are explanatory.
- **What to notice** · Select Both eyes and compare the dot positions. The near dot shifts farther between the two rows than the distant dot, while the street’s perspective remains visible.
- **Scientific suitability** · An authored schematic projects a near and far marker onto two horizontally displaced viewpoints. Inspect each eye or both projections. The street remains the same photographic reference.
- **Asset** · PaGeR authors / ZüriPano. [Gubelstrasse street and LiDAR depth](https://huggingface.co/datasets/prs-eth/ZuriPano) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- **Verification** · Reviewed both rendered crops and the same-source comparison, with a full-width phone figure to verify plot legibility. [Desktop](docs/screenshots/phase31/monocular-vision-desktop.jpg) · [Mobile](docs/screenshots/phase31/monocular-vision-mobile.jpg) · [Phone figure](docs/screenshots/phase31/monocular-vision-mobile-figure.jpg)
- **Remaining limitation** · The drawing illustrates cue availability and does not recreate adaptation, lived experience or stereoscopic output on a flat display.

## Animals

### Domestic dog

- **Visual characteristic** · Two cone classes.
- **Previous scene and finding** · Poppy field. Already demonstrates red/green compression clearly, but mostly offers red flowers, green foliage and pale sky. The blue/yellow evidence is weak and the park repeats several times elsewhere.
- **Selected scene** · Yuen Long playground. A red curved slide, green rails, a blue-violet chute and a yellow canopy coexist in the photograph. The same features are available across the divider.
- **What to notice** · Sweep the divider over the red slide and green rails, then the blue-violet slide and yellow roof. Compare how those colour differences change in the display model.
- **Scientific suitability** · A qualitative blue–yellow display map retains a luminance channel and a single opponent colour axis. The four playground colours put different parts of that mapping in one scene.
- **Asset** · Peachyeung316. [A colorful place in playground](https://commons.wikimedia.org/wiki/File:A_colorful_place_in_playground.jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- **Verification** · Reviewed both rendered crops and the same-source comparison. [Desktop](docs/screenshots/phase31/domestic-dog-desktop.jpg) · [Mobile](docs/screenshots/phase31/domestic-dog-mobile.jpg) · [Before and after](docs/screenshots/phase31/SCENE-CHANGES.md)
- **Remaining limitation** · RGB pixels lack the spectral data needed to predict canine cone responses. This illustrates a colour discrimination pattern, without modelling acuity or field of view.

### Domestic cat

- **Visual characteristic** · Slit-aperture defocus.
- **Previous scene and finding** · Poppy field. The background stays fixed and bright stems give a contextual example of edges; the slit test cross carries the evidence.
- **Retained scene** · Poppy field. Retain unless a licensed scene gives a distinctly better near/far edge setup. Keep the test cross large enough to see the change in its arms.
- **What to notice** · Switch from Round to Vertical slit. In the defocused test cross, look at how much the horizontal arm spreads compared with the vertical arm.
- **Scientific suitability** · A physically labelled authored point-spread pattern compares round and vertically elongated apertures on a test cross. It isolates aperture geometry from refraction.
- **Asset** · Lutz Blohm. [Poppy field](https://commons.wikimedia.org/wiki/File:Alles_bl%C3%BCt_-_Flickr_-_Lutz_Blohm.jpg) · [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/)
- **Verification** · Reviewed both rendered crops and the same-source comparison, with a full-width phone figure to verify plot legibility. [Desktop](docs/screenshots/phase31/domestic-cat-desktop.jpg) · [Mobile](docs/screenshots/phase31/domestic-cat-mobile.jpg) · [Phone figure](docs/screenshots/phase31/domestic-cat-mobile-figure.jpg)
- **Remaining limitation** · This stimulus uses a fixed defocus distance and approximate aperture shapes. It cannot estimate pupil size or cat vision from the field photo.

### Horse

- **Visual characteristic** · Horizon-aligned visual streak.
- **Previous scene and finding** · Grasslands National Park. The sky and smooth hills are attractive, but provide few edges within the moving horizontal band. The effect is hard to see at default.
- **Selected scene** · Amisk Field. Near fence posts, individual trees and the distant tree line give the horizontal visual-streak band several useful edges and distances.
- **What to notice** · Move Band height across the fence line or distant trees. Look for the strip that holds fine edges as texture above and below it softens.
- **Scientific suitability** · An adjustable band preserves horizon detail as the spatial kernel progressively reduces finer structure away from it.
- **Asset** · Ben Fedyniak. [Amisk Field](https://commons.wikimedia.org/wiki/File:Amisk_Field.jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- **Verification** · Reviewed both rendered crops and the same-source comparison. [Desktop](docs/screenshots/phase31/horse-desktop.jpg) · [Mobile](docs/screenshots/phase31/horse-mobile.jpg) · [Before and after](docs/screenshots/phase31/SCENE-CHANGES.md)
- **Remaining limitation** · The band represents relative sampling only. Display angle, eye rotation, binocular coverage, anatomy and posture are not calibrated.

### Common chameleon

- **Visual characteristic** · Separate tracking and convergence.
- **Previous scene and finding** · Grasslands National Park. The landscape offers very few distinct left, right and central targets against the chart.
- **Selected scene** · Doñana fern path. Fern banks on both sides, nearer trunks and the bright bend give different candidate targets that make separate eye directions easier to grasp.
- **What to notice** · Pick a near fern and a distant trunk on opposite sides of the path. In the diagram, switch to Converge and follow the two gaze lines toward a shared target.
- **Scientific suitability** · Two authored gaze vectors steer toward separate targets, then toward a shared target when you select convergence.
- **Asset** · Dacowars. [Camino entre helechos](https://commons.wikimedia.org/wiki/File:Camino_entre_helechos.jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- **Verification** · Reviewed both rendered crops and the same-source comparison, with a full-width phone figure to verify plot legibility. [Desktop](docs/screenshots/phase31/chameleon-desktop.jpg) · [Mobile](docs/screenshots/phase31/chameleon-mobile.jpg) · [Phone figure](docs/screenshots/phase31/chameleon-mobile-figure.jpg) · [Before and after](docs/screenshots/phase31/SCENE-CHANGES.md)
- **Remaining limitation** · The drawing is an orientation example and leaves visual field shape, lens optics and neural combination unspecified.

### Western diamondback

- **Visual characteristic** · Infrared-sensitive pit organs.
- **Previous scene and finding** · Grasslands National Park. Open land provides broad outdoor context but repeats multiple other rows. Canadian prairie is not a measurement or exact species site.
- **Retained scene** · Grasslands National Park. Reuse a dry, detailed scene only if it materially improves ecological context and chart contrast. The photograph supplies no temperatures.
- **What to notice** · Move the example target temperature below and above 22 °C. Watch its radiance bar cross the fixed background bar.
- **Scientific suitability** · A schematic radiance stimulus uses explicitly specified target and background temperatures. Its contrast is derived from the ideal blackbody T⁴ law and shown independently of the RGB photograph.
- **Asset** · Ethan Sahagun. [Grasslands National Park](https://commons.wikimedia.org/wiki/File:Cloud_shadows_over_hills_in_Grasslands_National_Park.jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- **Verification** · Reviewed both rendered crops and the same-source comparison, with a full-width phone figure to verify plot legibility. [Desktop](docs/screenshots/phase31/pit-viper-desktop.jpg) · [Mobile](docs/screenshots/phase31/pit-viper-mobile.jpg) · [Phone figure](docs/screenshots/phase31/pit-viper-mobile-figure.jpg)
- **Remaining limitation** · Temperatures are hypothetical inputs for an explanatory model. The chart represents broadband emitted power, with no thermal measurement, geometry, emissivity correction or species threshold.

### Tau emerald dragonfly

- **Visual characteristic** · Selective target tracking.
- **Previous scene and finding** · Poppy field. Stems and bright petals give potential targets, but the repetition and lack of a wetland edge weaken context for target tracking.
- **Selected scene** · Lake Mead reed margin. Fine reeds and ripples provide contrasting small background features. The diagram supplies the separately authored, step-based target motion.
- **What to notice** · Use the fixed reeds as a reference. Step through the authored tracks and follow the selected dot and its prediction circle while the other dot follows a separate path.
- **Scientific suitability** · Step through two authored trajectories. The highlighted trace stays attached to one candidate and shows the predicted region ahead of its last position.
- **Asset** · Andrew Cattoir / U.S. National Park Service. [Close up of grass reeds growing out of water](https://npgallery.nps.gov/AssetDetail/efe22423-6a7b-45e3-90ec-c5e56cbdaf74/) · [U.S. public domain](https://www.nps.gov/aboutus/disclaimer.htm)
- **Verification** · Reviewed both rendered crops and the same-source comparison, with a full-width phone figure to verify plot legibility. [Desktop](docs/screenshots/phase31/dragonfly-desktop.jpg) · [Mobile](docs/screenshots/phase31/dragonfly-mobile.jpg) · [Phone figure](docs/screenshots/phase31/dragonfly-mobile-figure.jpg) · [Before and after](docs/screenshots/phase31/SCENE-CHANGES.md)
- **Remaining limitation** · The drawing illustrates a principle from one class of neuronal response. Its trace and time steps are authored and do not specify full-field perception or timing thresholds.

### Bold jumping spider

- **Visual characteristic** · Principal-eye inspection.
- **Previous scene and finding** · Poppy field. Seed heads, petal edges and stalks give fine landmarks for the local inspection window. Background coarse detail remains obvious.
- **Retained scene** · Poppy field. Verify the centre has a small inspectable flower/seed head and there are additional targets at the available horizontal limits.
- **What to notice** · Move Inspection direction along the stems and flowers. The small inspection window preserves details of whichever target it crosses.
- **Scientific suitability** · A small inspection window preserves detail while the surrounding image retains coarser structure. Move the inspection window to redirect principal-eye attention.
- **Asset** · Lutz Blohm. [Poppy field](https://commons.wikimedia.org/wiki/File:Alles_bl%C3%BCt_-_Flickr_-_Lutz_Blohm.jpg) · [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/)
- **Verification** · Reviewed both rendered crops and the same-source comparison. [Desktop](docs/screenshots/phase31/jumping-spider-desktop.jpg) · [Mobile](docs/screenshots/phase31/jumping-spider-mobile.jpg)
- **Remaining limitation** · The single RGB image demonstrates division of labour. It leaves secondary-eye motion thresholds and the number and angular geometry of eye fields uncalibrated.

### Western honeybee

- **Visual characteristic** · Ultraviolet-sensitive trichromacy.
- **Previous scene and finding** · Matched Rudbeckia captures. The dark central guide in the UV-bandpass inset is directly visible against the photographed flower. Existing portrait keeps the disk and both guide/petal structure.
- **Retained scene** · Rudbeckia flower. Retain the licensed matched evidence, fixed correspondence and false-colour label. A split image should keep the inset large enough to identify the guide.
- **What to notice** · Switch the inset from Visible light to UV bandpass. Compare the petal bases on the same flower and look for the darker guide around its centre.
- **Scientific suitability** · Switch the inset between visible-light and UV-bandpass photographs of the same flower. A dark guide becomes more obvious in the separate UV capture.
- **Asset** · Brandon Antonio Segura Torres & Priscilla Vieto Bonilla. [Rudbeckia visible and UV bandpass](https://commons.wikimedia.org/wiki/File:Flor_de_Rudbeckia_con_patrones_UV_vistos_con_filtro_paso_de_banda.jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- **Verification** · Reviewed both rendered crops and the same-source comparison, with a full-width phone figure to verify plot legibility. [Desktop](docs/screenshots/phase31/honeybee-desktop.jpg) · [Mobile](docs/screenshots/phase31/honeybee-mobile.jpg) · [Phone figure](docs/screenshots/phase31/honeybee-mobile-figure.jpg)
- **Remaining limitation** · The UV photograph uses display colours and has no calibrated receptor response. The inset is a separate registered capture of the same flower, while the comparison background is one unchanged visible photograph.

### Common cuttlefish

- **Visual characteristic** · Polarization contrast.
- **Previous scene and finding** · Red Sea coral reef. A true underwater context with open blue water and intricate coral edges. There is no polarization data in the background.
- **Retained scene** · Red Sea coral reef. Use the full graph to preserve both patch labels and the equal-output state. A different colourful reef alone would not improve the analyzer.
- **What to notice** · Rotate Analyzer orientation. One patch bar rises as the other falls, and the two match near 45°.
- **Scientific suitability** · Two ideal polarized patches have identical input luminance but orthogonal orientations. Rotate an ideal analyzer and compare their physical cos² transmission curves.
- **Asset** · Mausemarie. [Red Sea coral reef](https://commons.wikimedia.org/wiki/File:Gesundes_Korallenriff_im_Roten_Meer_1.jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- **Verification** · Reviewed both rendered crops and the same-source comparison, with a full-width phone figure to verify plot legibility. [Desktop](docs/screenshots/phase31/cuttlefish-desktop.jpg) · [Mobile](docs/screenshots/phase31/cuttlefish-mobile.jpg) · [Phone figure](docs/screenshots/phase31/cuttlefish-mobile-figure.jpg)
- **Remaining limitation** · The result models an ideal optical analyzer, with no estimate of neural sensitivity or real polarization in the reef photograph. Ordinary displays generally cannot present this stimulus as specified.

### Mantis shrimp

- **Visual characteristic** · Receptor count and discrimination.
- **Previous scene and finding** · Red Sea coral reef. Warm coral and cooler water provide broad visual context and useful contrast for the dark plot, though repeated.
- **Retained scene** · Red Sea coral reef. Retain unless an ecologically stronger open-water or intertidal candidate maintains chart legibility. Keep chart markers and number labels visible on portrait.
- **What to notice** · Increase Stimulus separation. Watch the markers move apart and compare their distance with the study range labelled on the plot.
- **Scientific suitability** · Position two monochromatic stimulus markers on a wavelength scale to compare their separation with labelled, protocol-specific evidence. The reef is a photographic backdrop.
- **Asset** · Mausemarie. [Red Sea coral reef](https://commons.wikimedia.org/wiki/File:Gesundes_Korallenriff_im_Roten_Meer_1.jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- **Verification** · Reviewed both rendered crops and the same-source comparison, with a full-width phone figure to verify plot legibility. [Desktop](docs/screenshots/phase31/mantis-shrimp-desktop.jpg) · [Mobile](docs/screenshots/phase31/mantis-shrimp-mobile.jpg) · [Phone figure](docs/screenshots/phase31/mantis-shrimp-mobile-figure.jpg)
- **Remaining limitation** · Marker colour is a display legend. Thresholds depend on stimulus wavelength and experimental conditions. Newer evidence supports some opponency in stomatopods.

## Birds

### American barn owl

- **Visual characteristic** · Spatial detail in dim light.
- **Previous scene and finding** · Black Forest. Near trunks and branch detail support contrast comparison, but broad pale fog looks much brighter than the intended dim setting.
- **Selected scene** · Börnste woodland at night. The genuine night exposure retains a readable track and trunk silhouettes along with finer foliage to compare. Long exposure recorded more light than a viewer would necessarily see.
- **What to notice** · Sweep across the lit path edge and the fine foliage beside it. The approximation retains more of the large outline than the small textures under dim-light conditions.
- **Scientific suitability** · The illustration suppresses fine texture and redistributes tonal contrast in the prepared forest photograph. Shadow detail and coarse structure guide the comparison.
- **Asset** · Dietmar Rabich / Wikimedia Commons · WebP and resize by EYECON. [Dülmen, Kirchspiel, Börnste, Pfad bei Nacht -- 2021 -- 2379.jpg](https://commons.wikimedia.org/wiki/File:D%C3%BClmen,_Kirchspiel,_B%C3%B6rnste,_Pfad_bei_Nacht_--_2021_--_2379.jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- **Verification** · Reviewed both rendered crops and the same-source comparison. [Desktop](docs/screenshots/phase31/barn-owl-desktop.jpg) · [Mobile](docs/screenshots/phase31/barn-owl-mobile.jpg) · [Before and after](docs/screenshots/phase31/SCENE-CHANGES.md)
- **Remaining limitation** · The scene is an illustration of spatial contrast. Display luminance, angular size and dark adaptation are uncalibrated on ordinary screens.

### Wedge-tailed eagle

- **Visual characteristic** · Angular resolution.
- **Previous scene and finding** · Seceda. Desktop has jagged ridges and meadow texture, but substantial empty sky and no readily identifiable distance scale; the old portrait gives the sky and overlay most of the image.
- **Selected scene** · Lauterbrunnen Valley. Rock fractures, forest stands, field boundaries and distant roofs now dominate the frame. The grating, rather than a zoomed photo, demonstrates the angular resolution experiment.
- **What to notice** · Find a distant roof or tree line, then raise Grating frequency through the labelled study range. The grating shows what it means to resolve progressively finer detail.
- **Scientific suitability** · Increase the named angular frequency of an authored grating. The plot compares a reported high estimate with the chart scale and shows where fine structure crosses the example cutoff.
- **Asset** · kuhnmi. [Lauterbrunnen Valley](https://commons.wikimedia.org/wiki/File:Lauterbrunnen_Valley_(50094290591).jpg) · [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)
- **Verification** · Reviewed both rendered crops and the same-source comparison, with a full-width phone figure to verify plot legibility. [Desktop](docs/screenshots/phase31/eagle-desktop.jpg) · [Mobile](docs/screenshots/phase31/eagle-mobile.jpg) · [Phone figure](docs/screenshots/phase31/eagle-mobile-figure.jpg) · [Before and after](docs/screenshots/phase31/SCENE-CHANGES.md)
- **Remaining limitation** · The plot is an educational reconstruction of a lab comparison. CSS pixels have no fixed angular size and the mountain photograph is not a magnified animal percept.

### Eurasian woodcock

- **Visual characteristic** · Rearward and overhead visual coverage.
- **Previous scene and finding** · Grasslands National Park. Empty sky and smooth open hills lack the near ground and nearby flank cues that make a probing orientation concrete.
- **Selected scene** · Lake Mead reed margin. Wetland stems and water boundaries make the probing direction concrete. The field sectors remain a plan view.
- **What to notice** · Switch to Rearward coverage and follow the highlighted sector behind the bill axis in the plan view.
- **Scientific suitability** · A plan-view sector sketch isolates the direction of coverage relative to the bill. The two views contrast a simplified field drawing with its rearward direction highlighted.
- **Asset** · Andrew Cattoir / U.S. National Park Service. [Close up of grass reeds growing out of water](https://npgallery.nps.gov/AssetDetail/efe22423-6a7b-45e3-90ec-c5e56cbdaf74/) · [U.S. public domain](https://www.nps.gov/aboutus/disclaimer.htm)
- **Verification** · Reviewed both rendered crops and the same-source comparison, with a full-width phone figure to verify plot legibility. [Desktop](docs/screenshots/phase31/woodcock-desktop.jpg) · [Mobile](docs/screenshots/phase31/woodcock-mobile.jpg) · [Phone figure](docs/screenshots/phase31/woodcock-mobile-figure.jpg) · [Before and after](docs/screenshots/phase31/SCENE-CHANGES.md)
- **Remaining limitation** · The 2D schematic preserves orientation qualitatively. Its arcs do not reproduce measured 3D boundaries or translate the grassland photograph into a panoramic percept.

### Rock pigeon

- **Visual characteristic** · Hold and thrust stabilization.
- **Previous scene and finding** · Kabukichō. Dense fixed signs, lamps and pedestrians give sharp reference points for the slight reframe. Urban location is a natural setting for the story.
- **Retained scene** · Kabukichō, Tokyo. Check one sign against the frame edge at Hold start, Hold end and Thrust, with the same photograph throughout.
- **What to notice** · Step from Hold start to Hold end and watch one vertical sign. Its position stays steady during the hold and shifts at Thrust.
- **Scientific suitability** · Step through an authored sequence. During consecutive hold steps the photograph stays aligned. A thrust step reframes it to indicate head relocation.
- **Asset** · Basile Morin. [Tokyo street](https://commons.wikimedia.org/wiki/File:Colorful_neon_street_signs_in_Kabukich%C5%8D,_Shinjuku,_Tokyo.jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- **Verification** · Reviewed both rendered crops and the same-source comparison. [Desktop](docs/screenshots/phase31/pigeon-desktop.jpg) · [Mobile](docs/screenshots/phase31/pigeon-mobile.jpg)
- **Remaining limitation** · The still-photo projection has no measured velocity, depth-dependent parallax or retinal timing. The deliberately stepped interaction emits no flicker.

### Broad-tailed hummingbird

- **Visual characteristic** · Nonspectral colour mixtures.
- **Previous scene and finding** · Poppy field. Lit flowers give relevant foraging context and the bar plot has strong contrast. RGB petals carry no measured UV part of the lab stimuli.
- **Retained scene** · Poppy field. Keep blossoms visible around the same chart and retain bar labels.
- **What to notice** · Switch between Red weighted and UV weighted. Watch the two cone-excitation bars exchange which is longer.
- **Scientific suitability** · Compare relative UV and red cone excitation for two experimental UV-plus-red mixtures. The bar lengths use the approximate proportions reported in Figure 2C.
- **Asset** · Lutz Blohm. [Poppy field](https://commons.wikimedia.org/wiki/File:Alles_bl%C3%BCt_-_Flickr_-_Lutz_Blohm.jpg) · [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/)
- **Verification** · Reviewed both rendered crops and the same-source comparison, with a full-width phone figure to verify plot legibility. [Desktop](docs/screenshots/phase31/hummingbird-desktop.jpg) · [Mobile](docs/screenshots/phase31/hummingbird-mobile.jpg) · [Phone figure](docs/screenshots/phase31/hummingbird-mobile-figure.jpg)
- **Remaining limitation** · The bars represent reported relative excitation. The display supplies no physical ultraviolet or subjective colour. Minor contributions from other cone channels are omitted.

### European starling

- **Visual characteristic** · Bill-tip visibility while probing.
- **Previous scene and finding** · Grasslands National Park. The broad sky and distant hills contribute little to the near-field probing task.
- **Selected scene** · Doñana fern path. The fern understory and path supply near-ground vegetation and edges to relate to probing. The wedge and bill-tip locations remain schematic.
- **What to notice** · Switch from Forward to Probing. Check whether the two open bill tips fall within the highlighted wedge.
- **Scientific suitability** · A bill-tip drawing shows two qualitative gaze configurations. Switch between forward and probing positions to inspect where the open tips lie relative to the field.
- **Asset** · Dacowars. [Camino entre helechos](https://commons.wikimedia.org/wiki/File:Camino_entre_helechos.jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- **Verification** · Reviewed both rendered crops and the same-source comparison, with a full-width phone figure to verify plot legibility. [Desktop](docs/screenshots/phase31/starling-desktop.jpg) · [Mobile](docs/screenshots/phase31/starling-mobile.jpg) · [Phone figure](docs/screenshots/phase31/starling-mobile-figure.jpg) · [Before and after](docs/screenshots/phase31/SCENE-CHANGES.md)
- **Remaining limitation** · The schematic illustrates a feeding geometry hypothesis. It does not estimate blind-field extents or assign measured gaze to the background photograph.

### Peregrine falcon

- **Visual characteristic** · Off-axis foveal sightline.
- **Previous scene and finding** · Seceda. A diagonal mountain edge and path start to anchor heading, but the sky-heavy alpine view repeats eagle and is weak in portrait.
- **Selected scene** · Cir Pass, Dolomites. The trail, hikers, asymmetric rock spire and crossing ridge form separate heading and target landmarks. The diagram remains an authored hypothesis example.
- **What to notice** · Find the curved trail and a separate ridge point. Step along the diagram: the heading follows the curve while the sightline continues towards the target.
- **Scientific suitability** · Step along one authored curve to compare heading and target sightline. The plan-view diagram isolates the proposed off-axis viewing geometry.
- **Asset** · Wolfgang Moroder. [Cir Pass Val Gardena](https://commons.wikimedia.org/wiki/File:Cir_Pass_Val_Gardena.jpg) · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)
- **Verification** · Reviewed both rendered crops and the same-source comparison, with a full-width phone figure to verify plot legibility. [Desktop](docs/screenshots/phase31/falcon-desktop.jpg) · [Mobile](docs/screenshots/phase31/falcon-mobile.jpg) · [Phone figure](docs/screenshots/phase31/falcon-mobile-figure.jpg) · [Before and after](docs/screenshots/phase31/SCENE-CHANGES.md)
- **Remaining limitation** · This is one geometric hypothesis consistent with field observations. Real flights and viewing directions vary, and the drawn curve contains no tracked flight data.

### Great cormorant

- **Visual characteristic** · Refocusing after immersion.
- **Previous scene and finding** · Split-level waterline. Above-water trunks and visible underwater fine ripples give two steady locations for the transient blur, and the interface is part of the mechanism.
- **Retained scene** · At the waterline. Verify that both a submerged textured patch and the shoreline fit the portrait crop. Step through states with the divider over the same water patch.
- **What to notice** · Watch the ripples or streambed below the waterline. They soften at Just immersed and regain detail at Refocused while the bank stays visible.
- **Scientific suitability** · Step from the aerial reference through an illustrative transient underwater blur and back toward focus. The split-level photograph holds scene content constant.
- **Asset** · Albert Kok. [Waterline](https://commons.wikimedia.org/wiki/File:Over_under.jpg) · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)
- **Verification** · Reviewed both rendered crops and the same-source comparison. [Desktop](docs/screenshots/phase31/cormorant-desktop.jpg) · [Mobile](docs/screenshots/phase31/cormorant-mobile.jpg)
- **Remaining limitation** · The kernel illustrates the optics of a transition. Step spacing, blur radii, achieved acuity and accommodation times are uncalibrated.

### Oilbird

- **Visual characteristic** · Photon collection in dim light.
- **Previous scene and finding** · Black Forest. Silhouettes and faint branches provide a suitable qualitative low-signal context. The chart keeps capture probability independent of image brightness.
- **Retained scene** · Black Forest. Retain as contextual unless a real dark oilbird-appropriate forest is available without losing identifiable detail. Check both bars and independent-layer language.
- **What to notice** · Raise capture per layer and compare the two bars. The three-layer example has more chances to capture at least one photon than a single layer.
- **Scientific suitability** · The study described irregular rod banks up to three receptors deep. An authored probability example compares one absorber layer with three ideal independent layers, using one minus the probability of passing every layer.
- **Asset** · Klausrxt. [Black Forest](https://commons.wikimedia.org/wiki/File:Enchanted_forest.jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- **Verification** · Reviewed both rendered crops and the same-source comparison, with a full-width phone figure to verify plot legibility. [Desktop](docs/screenshots/phase31/oilbird-desktop.jpg) · [Mobile](docs/screenshots/phase31/oilbird-mobile.jpg) · [Phone figure](docs/screenshots/phase31/oilbird-mobile-figure.jpg)
- **Remaining limitation** · The independent-layer assumption and single-layer probability are explanatory. They do not estimate oilbird sensitivity or illumination in the photographed scene.

### Budgerigar

- **Visual characteristic** · Temporal resolution under light.
- **Previous scene and finding** · Grasslands National Park. Bright sky is consistent with a lit setting, but sky-heavy landscape is visually repetitive. The stationary trace is the actual timing evidence.
- **Retained scene** · Grasslands National Park. Reuse a more detailed bright open scene if useful. Verify that the labelled 93 Hz study observation and waveform remain readable on portrait. The image brightness does not calibrate test luminance.
- **What to notice** · Increase Diagram frequency and watch the peaks crowd together on the stationary trace. The label marks the highest rate observed in one tested bird.
- **Scientific suitability** · A stationary time trace represents requested stimulus frequency and lets users compare spacing with the behavioural result discussed in the paper. No screen flicker is generated.
- **Asset** · Ethan Sahagun. [Grasslands National Park](https://commons.wikimedia.org/wiki/File:Cloud_shadows_over_hills_in_Grasslands_National_Park.jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- **Verification** · Reviewed both rendered crops and the same-source comparison, with a full-width phone figure to verify plot legibility. [Desktop](docs/screenshots/phase31/budgerigar-desktop.jpg) · [Mobile](docs/screenshots/phase31/budgerigar-mobile.jpg) · [Phone figure](docs/screenshots/phase31/budgerigar-mobile-figure.jpg)
- **Remaining limitation** · The trace is a time diagram. Device refresh, subjective motion and the animal’s response under other luminances are separate questions.

## Fish

### Four-eyed fish

- **Visual characteristic** · Aerial and aquatic vision.
- **Previous scene and finding** · Split-level waterline. Trees, horizon, physical waterline and underwater surface texture are simultaneously recognizable. The illustrative geometric shift is modest.
- **Retained scene** · At the waterline. Check both above- and below-water features on portrait and move the divider over a fixed trunk or bed feature.
- **What to notice** · Look at the bank above the waterline and the streambed below it. Both stay open to view in the illustrated aerial and aquatic fields.
- **Scientific suitability** · Both fields are drawn from one split-level photograph. Each half is gently reframed to highlight the two simultaneous views.
- **Asset** · Albert Kok. [Waterline](https://commons.wikimedia.org/wiki/File:Over_under.jpg) · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)
- **Verification** · Reviewed both rendered crops and the same-source comparison. [Desktop](docs/screenshots/phase31/four-eyed-fish-desktop.jpg) · [Mobile](docs/screenshots/phase31/four-eyed-fish-mobile.jpg)
- **Remaining limitation** · The division and framing are illustrative. The photograph is a split-level example of the physical boundary, without calibrated optics or a measured field of view.

### Barreleye

- **Visual characteristic** · Rotating tubular eyes.
- **Previous scene and finding** · Cenote Dos Ojos. The limestone ceiling is an enclosed cave environment, at odds with the open-water upward and forward orientations being explained. Also repeats more credible cavefish context.
- **Selected scene** · Below the surface, Brittany. An actual upward-looking photograph has a directional bright surface above darker water. The plotted rotation provides the biological illustration.
- **What to notice** · Find the bright surface overhead. Rotate Viewing axis from Forward toward Upward and follow the diagram’s narrow wedge between the two directions.
- **Scientific suitability** · An orientation diagram rotates the same authored narrow optical axis between two reported directions. The dark underwater photograph provides spatial context.
- **Asset** · Olivier Dugornay / Ifremer. [Soleil à travers un paysage sous-marin de Bretagne](https://commons.wikimedia.org/wiki/File:Soleil_%C3%A0_travers_un_paysage_sous-marin_de_Bretagne_(Ifremer_00378-48922_-_905).jpg) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- **Verification** · Reviewed both rendered crops and the same-source comparison, with a full-width phone figure to verify plot legibility. [Desktop](docs/screenshots/phase31/barreleye-desktop.jpg) · [Mobile](docs/screenshots/phase31/barreleye-mobile.jpg) · [Phone figure](docs/screenshots/phase31/barreleye-mobile-figure.jpg) · [Before and after](docs/screenshots/phase31/SCENE-CHANGES.md)
- **Remaining limitation** · Angular width, brightness and the role of the eye’s green pigment remain outside this illustration. Intermediate control states are schematic.

### Goldfish

- **Visual characteristic** · Colour constancy.
- **Previous scene and finding** · Drina headwaters. Shallow substrate and blue-cast water are a plausible visual context for illuminant changes, with the chart demonstrating the comparison.
- **Retained scene** · Drina headwaters. Retain and preserve patch rows, especially in portrait. The river photo is not the controlled goldfish experiment.
- **What to notice** · Change Test illuminant. Compare the changing top row of patches with the same surfaces in the stable normalized reference row.
- **Scientific suitability** · Authored surface reflectance patches receive a controlled RGB illuminant. Compare raw patch signals with a simple gain-normalized reference for the same surfaces.
- **Asset** · Liquid Art / Jovana Milanko. [Drina headwaters](https://commons.wikimedia.org/wiki/File:Drina_River_Starting_Point_Underwater_-_The_place_where_Piva_and_Tara_river_waters_meet.jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- **Verification** · Reviewed both rendered crops and the same-source comparison, with a full-width phone figure to verify plot legibility. [Desktop](docs/screenshots/phase31/goldfish-desktop.jpg) · [Mobile](docs/screenshots/phase31/goldfish-mobile.jpg) · [Phone figure](docs/screenshots/phase31/goldfish-mobile-figure.jpg)
- **Remaining limitation** · The patch algebra demonstrates illuminant compensation, without asserting a particular goldfish adaptation model or reconstructing its additional spectral channels.

### Lanternfish

- **Visual characteristic** · Regional retinal filtering.
- **Previous scene and finding** · Cenote Dos Ojos. The patterned limestone wall dominates and reads as cave lighting, not downwelling pelagic light.
- **Selected scene** · Open water at 500 m. A silver smelt photographed at 500 m replaces the enclosed cave. The light comes from the ROV, and the optical filter remains an authored spectrum with a reported peak anchor.
- **What to notice** · Switch between Unfiltered and Shortwave attenuated. Follow the blue background curve near 439 nm and compare it with the signal curve.
- **Scientific suitability** · Switch between schematic spectra before and after a shortwave-attenuating optical filter. Signal and background are separately labelled authored spectra.
- **Asset** · NOAA Ocean Exploration, Windows to the Deep 2021. [Deep-Sea Smelt](https://oceanexplorer.noaa.gov/multimedia/okeanos-explorations-ex2107-gallery-media-dive03-smelt/) · [U.S. public domain](https://oceanexplorer.noaa.gov/expedition-ex2107-media-resources/)
- **Verification** · Reviewed both rendered crops and the same-source comparison, with a full-width phone figure to verify plot legibility. [Desktop](docs/screenshots/phase31/lanternfish-desktop.jpg) · [Mobile](docs/screenshots/phase31/lanternfish-mobile.jpg) · [Phone figure](docs/screenshots/phase31/lanternfish-mobile-figure.jpg) · [Before and after](docs/screenshots/phase31/SCENE-CHANGES.md)
- **Remaining limitation** · The curves illustrate a proposed function. The midwater photograph was lit by the expedition camera system. It supplies no optical spectrum or measured contrast for this model.

### Sevenspot archerfish

- **Visual characteristic** · Refraction at the surface.
- **Previous scene and finding** · Split-level waterline. A credible air–water interface anchors Snell’s-law geometry, with vegetation, air, water and submerged substrate in one source.
- **Retained scene** · At the waterline. Keep air and water visible on portrait and the diagram normal visible. Actual photo surface is locally uneven.
- **What to notice** · Raise the air incidence angle. At the waterline, compare the solid bending ray with the dashed straight continuation.
- **Scientific suitability** · The ray diagram uses Snell’s law with idealized indices 1.00 for air and 1.333 for water. Vary the air incidence angle to compare apparent and geometric directions.
- **Asset** · Albert Kok. [Waterline](https://commons.wikimedia.org/wiki/File:Over_under.jpg) · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)
- **Verification** · Reviewed both rendered crops and the same-source comparison, with a full-width phone figure to verify plot legibility. [Desktop](docs/screenshots/phase31/archerfish-desktop.jpg) · [Mobile](docs/screenshots/phase31/archerfish-mobile.jpg) · [Phone figure](docs/screenshots/phase31/archerfish-mobile-figure.jpg)
- **Remaining limitation** · The flat-water textbook calculation isolates the optical problem and omits surface waves, targeting behaviour and viewing geometry in the photograph.

### Scalloped hammerhead

- **Visual characteristic** · Anterior binocular overlap.
- **Previous scene and finding** · Red Sea coral reef. The reef wall draws attention laterally and competes with the anterior overlap wedge; repeat backdrop elsewhere.
- **Selected scene** · Abrolhos, Brazil. Schooling fish at distinct bearings and a rock–water boundary show a clear approach direction. The photographed fish are not the measured sharks.
- **What to notice** · Rotate Heading and follow the shared wedge. The wedge turns with the heading while its labelled width stays 31.7°.
- **Scientific suitability** · The plan view centres the study’s 31.7° overlap wedge on the heading. Rotate the heading to explore the overlap direction.
- **Asset** · RobertoCostaPinto. [Abrolhos Marine National Park](https://commons.wikimedia.org/wiki/File:Abrolhos_Marine_National_ParkRobertoCostaPinto01.jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- **Verification** · Reviewed both rendered crops and the same-source comparison, with a full-width phone figure to verify plot legibility. [Desktop](docs/screenshots/phase31/hammerhead-desktop.jpg) · [Mobile](docs/screenshots/phase31/hammerhead-mobile.jpg) · [Phone figure](docs/screenshots/phase31/hammerhead-mobile-figure.jpg) · [Before and after](docs/screenshots/phase31/SCENE-CHANGES.md)
- **Remaining limitation** · The wedge represents the mean in one measurement method. It leaves stereopsis, moving eye fields and the full scene projection unresolved.

### Picasso triggerfish

- **Visual characteristic** · Chromatic and luminance acuity.
- **Previous scene and finding** · Red Sea coral reef. Detailed chromatic/brightness edges give context for the remote pattern chart. Existing mobile plot and textured rock are readable.
- **Retained scene** · Red Sea coral reef. Prioritize the two gratings at readable size on mobile. At the default 2.5 cycles/degree setting chart luminance stripes remain while the chromatic example flattens.
- **What to notice** · Raise Pattern frequency and compare the two gratings. In the study examples shown, the chromatic stripes flatten at a lower frequency than luminance stripes.
- **Scientific suitability** · Two authored gratings share a requested angular frequency. The chart uses the study examples of 3.9 cycles/degree for achromatic and 1.7–1.8 for chromatic stimuli and shows which is above its example threshold.
- **Asset** · Mausemarie. [Red Sea coral reef](https://commons.wikimedia.org/wiki/File:Gesundes_Korallenriff_im_Roten_Meer_1.jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- **Verification** · Reviewed both rendered crops and the same-source comparison, with a full-width phone figure to verify plot legibility. [Desktop](docs/screenshots/phase31/triggerfish-desktop.jpg) · [Mobile](docs/screenshots/phase31/triggerfish-mobile.jpg) · [Phone figure](docs/screenshots/phase31/triggerfish-mobile-figure.jpg)
- **Remaining limitation** · Thresholds are study-specific. Luminance differed among experimental conditions, and the browser grating does not calibrate the user’s viewing angle.

### Stoplight loosejaw

- **Visual characteristic** · Longwave sensitivity and emission.
- **Previous scene and finding** · Cenote Dos Ojos. Close patterned walls suggest cave ecology and ambient colour. Far-red signalling is a pelagic research example.
- **Selected scene** · Open water at 500 m. Documented pelagic water and a small fish make depth context credible. The source is under expedition lights and the far-red sensitivity remains a study-linked diagram.
- **What to notice** · Toggle the signal example. Watch the marker move from the blue-green region into the far-red region on the wavelength plot.
- **Scientific suitability** · An authored wavelength plot compares shorter and longer light signals with labelled relative sensing regions. The display palette identifies wavelength categories only.
- **Asset** · NOAA Ocean Exploration, Windows to the Deep 2021. [Deep-Sea Smelt](https://oceanexplorer.noaa.gov/multimedia/okeanos-explorations-ex2107-gallery-media-dive03-smelt/) · [U.S. public domain](https://oceanexplorer.noaa.gov/expedition-ex2107-media-resources/)
- **Verification** · Reviewed both rendered crops and the same-source comparison, with a full-width phone figure to verify plot legibility. [Desktop](docs/screenshots/phase31/loosejaw-desktop.jpg) · [Mobile](docs/screenshots/phase31/loosejaw-mobile.jpg) · [Phone figure](docs/screenshots/phase31/loosejaw-mobile-figure.jpg) · [Before and after](docs/screenshots/phase31/SCENE-CHANGES.md)
- **Remaining limitation** · The curves are schematic. The midwater photograph records a smelt under ROV lighting. The plot supplies no measured wavelength threshold or absolute sensitivity.

### Mexican cavefish · Pachón

- **Visual characteristic** · Vibration-mediated orientation.
- **Previous scene and finding** · Cenote Dos Ojos. Immersive underwater cave structure gives a truthful regional cave context, and the lateral-line diagram stays separate. Existing portrait keeps the wave and lateral-line labels legible.
- **Retained scene** · Cenote Dos Ojos. Retain with context rather than claiming it was photographed at Pachón. Keep the visible photograph static. The mechanically sensed ripple is an authored sensory diagram.
- **What to notice** · Step Wave position. Follow the rings spreading from the vibrating target beside the fish’s labelled lateral line.
- **Scientific suitability** · An authored concentric wave drawing represents water movement around a target. Step the wave position while the photographed cave remains visible.
- **Asset** · Diego Delso. [Cenote Dos Ojos](https://commons.wikimedia.org/wiki/File:Cenote_Dos_Ojos,_Yucat%C3%A1n,_M%C3%A9xico,_2025-12-23,_DD_41.jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- **Verification** · Reviewed both rendered crops and the same-source comparison, with a full-width phone figure to verify plot legibility. [Desktop](docs/screenshots/phase31/cavefish-desktop.jpg) · [Mobile](docs/screenshots/phase31/cavefish-mobile.jpg) · [Phone figure](docs/screenshots/phase31/cavefish-mobile-figure.jpg)
- **Remaining limitation** · This is a nonvisual mechanism shown visually for explanation. The image contains no flow measurement and the drawing does not reproduce the experience of reduced vision.

### Larval zebrafish

- **Visual characteristic** · Regional UV prey detection.
- **Previous scene and finding** · Split-level waterline. Broad aerial trees/glare dominate the larval section, while the study concerns a small prey cue in a shallow-water visual field.
- **Selected scene** · Drina headwaters. A real underwater view contains stones and sun shafts around the authored prey marker. Ultraviolet sensitivity is shown by the labelled cue only.
- **What to notice** · Toggle Added UV cue. The extra outlined prey marker appears within the upper-frontal test region of the diagram.
- **Scientific suitability** · A schematic forward and upward inspection region is overlaid on a diagram of authored prey cues. Toggle the separately labelled example UV cue.
- **Asset** · Liquid Art / Jovana Milanko. [Drina headwaters](https://commons.wikimedia.org/wiki/File:Drina_River_Starting_Point_Underwater_-_The_place_where_Piva_and_Tara_river_waters_meet.jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- **Verification** · Reviewed both rendered crops and the same-source comparison, with a full-width phone figure to verify plot legibility. [Desktop](docs/screenshots/phase31/zebrafish-desktop.jpg) · [Mobile](docs/screenshots/phase31/zebrafish-mobile.jpg) · [Phone figure](docs/screenshots/phase31/zebrafish-mobile-figure.jpg) · [Before and after](docs/screenshots/phase31/SCENE-CHANGES.md)
- **Remaining limitation** · The illustration applies to larvae, with schematic geometry. Prey cues are authored and no UV reflectance is inferred from the photograph.
