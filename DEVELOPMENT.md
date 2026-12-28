# Landmark development

GitHub Pages serves this folder directly. No build or package installation is required.
For local development, run `python -m http.server 8000` at the repository root and visit
http://localhost:8000/. The source homepage fetches relative files, so use **Save offline copy**
for a standalone HTML file. This download embeds all models and any custom quizzes.

## Where to edit

- `index.html` contains the cards, loading and exit behavior, custom diagram editor, and offline export.
- `engine/layout.html` and `engine/viewer.css` control the quiz layout.
- `engine/game.js` handles attempts, timer, notes, scoring, review, rotation, and zoom.
- `engine/renderer.js` decodes geometry, projects it onto the canvas, and caches visible regions.
- `quizzes/<bone>.json` contains labels, explanations, anchor coordinates, preferred views, and credits. Keep labels, facts, side, and anchor in matching order. The mixed round reads these lists from radius and ulna.
- `quizzes/<bone>.js` defines the surface regions, view presets, and camera focus. The three forearm modes use forearm.js.
- `models/<bone>.json` stores the three original base64 buffers. Positions are little-endian signed 16-bit triples in units of 1/64, normals are signed bytes scaled by 125, and faces are little-endian unsigned 16-bit triangle indices.

## Adding a bone

Use an existing quiz with similar geometry as a template. Add the model, configuration, and view code with matching lowercase filenames. Verify redistribution rights and keep source credits in the quiz. Add a homepage card with class specimen and ID play3 followed by the bone name. Check the card layout. The homepage counts each card’s playable labels automatically, including repeated targets in separate quizzes. Run node check-count.cjs to verify totals. The loader and offline exporter discover cards automatically.

## Before merging

1. Check that the homepage requests no files from models/. Open each quiz and check its network requests.
2. On desktop and mobile, select every study item and check the highlighted surface and notes. Verify the mixed forearm views show both bones.
3. Test a wrong guess, retry, score, review, and exit. Cancel an exit once. Switch quizzes during loading.
4. Download an offline copy, disconnect, and open a quiz from the downloaded file.

## Carpal model

The right wrist comes from [BodyParts3D Hand bones](https://commons.wikimedia.org/wiki/File:BodyParts3D_Hand_bones.stl), © The Database Center for Life Science (DBCLS). The adapted mesh and highlighted homepage preview are licensed under [CC BY-SA 2.1 Japan](https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en). Keep these credits and links with the assets.

The eight extracted surfaces were resurfaced, smoothed, simplified, oriented fingers up and slightly separated for visibility. Spread bones exaggerates that spacing. The model is for identification, not distance measurements.

The starts array gives the first vertex of each carpal in label order. No triangle spans bones. The renderer uses visible pixels to position each dot, so a hidden bone does not put a dot on its neighbor. Reference matches in label order are scaphoid (FMA 24435), lunate (24437), triquetrum (24439), pisiform (24441), trapezium (24443), trapezoid (23725), capitate (24446) and hamate (24448).

Verify all eight targets in both grouped and spread mode. From the palmar view with fingers up, the thumb side is on the right. Switch to dorsal to see the triquetrum without the pisiform in front of it.

### Hand context

The same BodyParts3D file supplies the five metacarpals and 14 phalanges. These blue-gray guides follow the eight carpals in the mesh. The first guide vertex is contextStart. Guide triangles must follow all target triangles. A tag of -2 renders the guides without adding answers or attempts. Wrist only and Spread bones omit guide faces. The positionFactor of 3 allows the entire hand to fit the signed 16-bit format. Multiply decoded positions by that factor before applying the usual 1/64 scale.

Test all eight bones at full size, wrist only and spread. Click a finger during a quiz and verify the attempt count stays unchanged. Return to full hand and check the thumb is on the right in palmar view and on the left in dorsal view.

## Hand quiz

Hand reuses models/carpals.json and the same CC BY-SA 2.1 Japan attribution for its preview. Its 39 targets are grouped by index. Bones occupy 0–18, joints 19–32 and example landmarks 33–38. The menu filters the study list and round pool. In mixed rounds the active question chooses the layer because a joint and bone can share a surface.

Keep boneStarts and axes in mesh order. Each axis maps a point in the centered hand to a fraction along that bone from proximal to distal. The end regions are approximate study targets. Joint selection covers the adjacent ends and the narrow gap between them. For the six landmark questions, the index metacarpal and index proximal phalanx demonstrate the base, shaft and head. These regions are not measurements of cartilage or clinical joint margins.

Test each practice set and All 39 on phone and desktop layouts. Check that switching layers keeps the score, retries and last-answer notes. Verify both Hand and Carpals load offline from a single copy of the model.

## Lower leg

Tibia, Fibula and Tibia + Fibula share quizzes/lowerleg.js. The leg card loads both individual configurations in tibia-first order and combines the targets. Keep the two model files in the same coordinate frame. Only the individual camera centers and the optional separation control change their relative display. The medial, lateral, top and bottom presets separate the pair so the facing surfaces can be selected. Anterior and posterior restore the aligned view.

The left [tibia](https://github.com/Kevin-Mattheus-Moerman/BodyParts3D/blob/main/assets/BodyParts3D_data/stl/FMA24478.stl) and [fibula](https://github.com/Kevin-Mattheus-Moerman/BodyParts3D/blob/main/assets/BodyParts3D_data/stl/FMA24481.stl) are BodyParts3D, © The Database Center for Life Science licensed under [CC Attribution-Share Alike 2.1 Japan](https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en). STL conversion by Kevin Mattheus Moerman. The adapted meshes and rendered previews use the same license. Geometry was smoothed with one Loop subdivision, reoriented from source coordinates to (x − 85, 452 − z, −y − 70), and compressed. The 14 tibial and 8 fibular highlights are approximate educational regions, especially subtle ridges and articular margins.

Check all 22 targets in mixed and individual rounds with and without dots. Test Knee and Ankle zoom, separation, orientation presets, the retry round, and offline loading. The two leg models are fetched only when needed.

## Regular and Hard mode

Regular mode retains the timed location game. In Hard mode, players choose an unanswered dot and name it with Enter. A selected dot stays active until answered or revealed. The first miss masks label words in an anatomy clue. The second gives a spelling pattern. The third reveals the answer. Scores 1–3 record the successful try, and 4 records a reveal. Scores above 1 are included in Practice missed. Reduced-motion preferences suppress the 500 ms shake.

Keep accepted terminology in acceptedNames and aliases in engine/game.js. The hand cycles through bones, joints and landmark layers in that order so overlapping surfaces are unambiguous. Check blank input, keyboard repeat, missed-only rounds, the hint sequence, hover privacy, locating a hidden dot and switching back through Study mode. Test both phone and desktop layouts and the saved offline copy.

## Right hip bone, patella and foot

The hip and patella use quizzes/regions.js. Each region contains a radius and a path in model coordinates. The patella also uses surface orientation to separate its posterior facets and ridge. The obturator foramen target follows the bone around the opening. Use the lateral view for the sciatic notches and the medial view for the auricular surface.

The right foot model lives in models/tarsals.json. Its FMA array lists the source identifiers in mesh order. The first seven meshes use the carpal viewer for the full foot, isolated tarsals and spread views. The remaining meshes use the hand viewer with local axes running from base to head. The foot includes 19 bones, 14 joints and six landmarks along ray II. Test all three layers, especially the two interphalangeal joints of toe V. Quiz-specific typed variants live in the aliases field of each quiz.

Source meshes are from [BodyParts3D via Kevin Mattheus Moerman](https://github.com/Kevin-Mattheus-Moerman/BodyParts3D/tree/main/assets/BodyParts3D_data/stl). BodyParts3D © The Database Center for Life Science, [CC BY-SA 2.1 Japan](https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en). The reoriented, selectively subdivided and compressed meshes and derived previews use the same license. Regions are educational approximations.

## Axial skeleton

The five spine quizzes share quizzes/spine.js. Level rounds use contiguous vertex ranges in anatomical order. Isolated groups use the same mesh reframed from the original positions. Each frame lists the first and end vertex, first and end index, center coordinates, and scale factor. A region consists of a target index, radius and sampled 3D path in the isolated frame. Both modes group questions by specimen so the model stays in place while practicing. Select a practice set to restrict a round.

The source identifiers in each model refer to FMA-numbered STL files in [BodyParts3D via Kevin Mattheus Moerman](https://github.com/Kevin-Mattheus-Moerman/BodyParts3D/tree/main/assets/BodyParts3D_data/stl). BodyParts3D © The Database Center for Life Science. Adapted meshes and previews use [CC BY-SA 2.1 Japan](https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en). FMA16202 contains the sacrum and coccyx together. The cut at source Z = 824 and the closed surfaces on both sides approximate the joint. The coccyx was subdivided. Foramina are indicated by their rims. Small landmarks and boundaries are approximate.

Verify region tabs with arrows, Home and End. Test both modes and missed-only rounds, automatic transitions from levels to isolated views, atlas and axis aliases, superior and inferior views, and the exported offline site.

## Right shoulder and upper arm

Five launch cards share models/shoulder.json and quizzes/shoulder.{js,json}. Profile keys select the allowed groups. Piece starts are vertex offsets in one coordinate frame. Bone landmark centers use millimeters in that frame and refer to the ordered piece index. Keep start offsets, group order and mesh order synchronized when replacing geometry. Negative tag -3 hides inactive geometry, while -1 retains visible context.

Study in All systems steps from superficial to deep muscles, nerves and arteries, bones and landmarks. Use the practice selector to isolate a group. During rounds zoom is independent of the question layer. Verify all five profiles in both modes, resets, practice filters, missed-only replay, leaving a round, and offline export.

Source meshes and thumbnails are adapted from BodyParts3D © The Database Center for Life Science via the STL collection linked above, under CC BY-SA 2.1 Japan. The nerve paths and vessels other than the subclavian artery are schematic, enlarged, and incomplete. Review their courses and the approximate landmark regions with an anatomy instructor before using for assessment.

Reading for anatomical relationships includes TeachMeAnatomy on [upper limb arteries](https://teachmeanatomy.info/upper-limb/vessels/arteries/), the [axillary nerve](https://teachmeanatomy.info/upper-limb/nerves/axillary-nerve/), the [radial nerve](https://teachmeanatomy.info/upper-limb/nerves/radial-nerve/) and the [musculocutaneous nerve](https://teachmeanatomy.info/upper-limb/nerves/musculocutaneous-nerve/).

## Skull, jaw, hyoid, middle ear and thorax

The six new axial quizzes use the frame controls in quizzes/spine.js. Each maps entry is a base64 array of signed bytes, one per vertex in the matching frame. A value of -1 identifies background anatomy. Paired bones can share a target. The rib quiz accepts either rib in a pair and isolates right rib six for typical rib landmarks. Costal cartilage is omitted. The skull has separate views for bone groups, sutures, the cranial base and palate. Openings are marked on their rims. All regions are approximate. Fine openings absent from the mesh, including the mandibular foramen, are omitted from testing.

Source identifiers in each model are BodyParts3D STL file numbers from the collection cited above. Meshes were reduced, reoriented and quantized. The original three ossicle shapes are schematic, deliberately separated, and not scaled to the skull. They teach identification and sequence only.

Anatomy references include [UAMS thorax tables](https://medicine.uams.edu/neuroscience/education/medical-school-courses/human-structure-module/anatomy-tables/bone-tables/bones-of-the-thorax/), [the skull](https://pressbooks.publishdot.com/anatomyphysiology/chapter/10-9-the-skull/) and [Baylor otolaryngology curriculum](https://www.bcm.edu/sites/default/files/2013/ec/otolaryngology-core-curriculum.pdf).

When editing, verify both quiz modes at narrow and wide viewport sizes, transitions between practice groups, lateral views, surface hit tests, missed-only rounds, the existing vertebral quizzes and the single-file offline export.

## Full skeleton and upper limb updates

The Full skeleton card under Skeletal loads its own model on demand. Its 206 separate targets use the adult count of 80 axial and 126 appendicular bones. Within that quiz, sided names are required. The same bone can occur in a regional quiz, so the home total counts quiz targets, not unique anatomy terms.

The skeleton mesh uses BodyParts3D FMA files from the collection above, reduced and reoriented in their common coordinate system. The FMA list follows the labels. The left scapula is mirrored from the right. Three sternal components make one target. FMA16202 is divided near 824 mm into sacrum and coccyx. The six zero-source entries reuse the schematic ossicles with one chain per side. They are enlarged and separated for teaching. Bone positions and joint boundaries are approximate.

The skeleton alone opts into 32-bit triangle indices and wider region IDs. Its position factor of 2 expands the encoded 1/32 mm units. Each range is half-open. The renderer restricts both projection and triangle drawing to the active range. Study starts with a whole-body view. Quiz mode groups a shuffled pool by region and shows close-ups. Use anatomical left and right as seen from the subject’s perspective.

Check all 206 pins with Find an unanswered dot, the axial and appendicular pools and each individual set. Confirm that rib hint two hides numbers in both quizzes. The wrist has separate bone and landmark layers with shared geometry. The mixed forearm uses the 12 radius labels followed by the 13 ulna labels. Retest the end-on views and separate quizzes if their order changes.

## Layered right forearm and wrist/hand

The shoulder, forearm and wristhand card families use the shared layer controller in quizzes/shoulder.js. The radius and ulna landmark quizzes still use quizzes/forearm.js. Each regional JSON configuration supplies five profiles for All systems, Muscular, Nervous, Arterial and Skeletal. A negative group marks guide geometry, which stays out of the question pool. Landmark centers refer to the ordered bone piece and use the same scaled coordinates as the model. The home counter counts each profile separately.

| Region | Muscles or groups | Nerves | Arteries | Bones | Landmarks | Combined |
|---|---:|---:|---:|---:|---:|---:|
| Forearm | 19 | 6 | 6 | 2 | 7 | 40 |
| Wrist and hand | 10 | 7 | 6 | 27 | 7 | 57 |

Muscles and bones come from [BodyParts3D via Kevin Mattheus Moerman](https://github.com/Kevin-Mattheus-Moerman/BodyParts3D/tree/main/assets/BodyParts3D_data/stl), © The Database Center for Life Science. Adapted geometry and rendered previews are [CC BY-SA 2.1 Japan](https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en). See the FMA field in each model for source identifiers. Meshes were reduced, reoriented together and quantized. Context shafts are cropped. Nerve and vessel paths are enlarged schematic selections. They omit branches and do not represent measured diameters, individual variation or exact surgical planes. Muscle layers are study groups. Only the radial head of flexor digitorum superficialis is included. Extensor carpi ulnaris is absent. Lumbricals and each interosseous group are collective answers.

Reference reading covers the [anterior forearm](https://teachmeanatomy.info/upper-limb/muscles/anterior-forearm/), [posterior forearm](https://teachmeanatomy.info/upper-limb/muscles/posterior-%20forearm/), [hand muscles](https://teachmeanatomy.info/upper-limb/muscles/hand/) and [upper limb arteries](https://teachmeanatomy.info/upper-limb/vessels/arteries/).

Run node check-layers.cjs from the repository root to exercise profile filters, depth transitions, marker selection, typed answers, hints, scoring and missed-only replay in memory. Run node check-count.cjs and node check-landmarks.cjs for counts and skeletal marker checks. Review real-device pan, rotation and touch behavior separately.
