# Skeletal quiz audit • December 28, 2026

Reviewed against main at `b1d9696`. [Open the 662-row inventory](skeletal-targets.csv) for labels, explanations, frame groups, marker tests and selected review notes. Each row represents a playable entry. Repeated anatomy across cards counts again. The mixed shoulder card reuses the 13 shoulder bone entries and is excluded from the 29 skeletal cards.

## Follow-up results after corrections

All 662 entries now have visible markers that return the intended target in Study at both 375 × 320 and 395 × 360. The 33 simulated quizzes completed 733 questions in each mode. Run `node check-landmarks.cjs` from the repository root to repeat the two-size marker check. The CSV and tables below preserve the original findings for comparison.

- Full Skeleton now shows each temporal and lacrimal bone from its own side. At 375 × 320 the left temporal highlight grew from two pixels to 5,542. Study and Locate magnify the lacrimals, mental foramen, shoulder landmarks and finger and toe joints. The little toe DIP increased from 25 to 198 pixels at 395 × 360.
- The right patella uses sampled cross sections along its posterior ridge. The lower leg uses surface direction and curved boundaries for the plateaus, eminence, plafond and facets. The separate and combined quizzes use identical rules.
- Upper and lower limb changes refine the humeral joint surfaces and grooves, femoral ridges and posterior neck, scapular oblique ridge and clavicular markings. The elbow explanation no longer suggests a variant from an apparent hole.
- The cervical note heading now includes the specimen level. Notes clarify reconstructed boundaries and ossicle scale. The source mandible mesh (FMA52748) has a depression near each marker without a clearly resolved canal. The explanation now says so.

### Limits of this follow-up

Surface boundaries are estimates on the existing meshes. Joint highlights represent neighboring bone ends. Approximate openings, reconstructed sacrococcygeal surfaces, schematic ossicles and omitted costal cartilage remain limitations. No new mesh details were fabricated. The tests verify selection and visibility, not anatomical certification.

## Original camera finding before correction

In Full Skeleton, choosing **Left temporal bone** in Study or using Locate aims at the **right** side of the skull. The model assigns the bone to the correct half of the skull. Its preset camera obscures it. In `quizzes/skeleton.json` change only `side[2]` from 2 (Right) to 3 (Left). Keep `side[1]` at 2 for the right temporal bone. This audit leaves quiz data unchanged.

| Canvas at pixel ratio 1 | Current Right view, visible target pixels | Tested Left view, visible target pixels |
|---|---:|---:|
| 320 × 240 | 1, no marker | 3,116 |
| 375 × 320 | 2, no marker | 5,542 |
| 395 × 360 | 6 | 7,027 |
| 400 × 400 | 2, no marker | 8,671 |

After editing, retest Study and Hard Locate at those sizes. Rotate to both sides and verify each answer credits only the intended side. The two lacrimal bones also have small anterior footprints (33 and 35 pixels at 395 × 360). Compare their respective lateral views (379 and 432 pixels) before deciding whether to change the teaching angle.

## Anatomical review priorities

| Cards | Entries | Finding and recommendation |
|---|---:|---|
| Full Skeleton | 206 | All side-prefixed bone centroids match their labeled body half. Hyoid center is between C3 and C4 in height, about 43 model mm anterior to their centers. This checks this pose only. See camera issue above. |
| Shoulder bones, scapula, clavicle | 13 + 20 + 9 | Shoulder landmarks are local patches on parent bones. The scapular oblique ridge is a representative band. Verify the trapezoid line and subclavian groove against the inferior surface before teaching exact attachment boundaries. |
| Humerus | 26 | The nutrient foramen is a typical site. Keep its caveat visible. Replace “photograph” in the radial groove explanation with “model”. The olecranon fossa description speculates about an aperture. Prefer “The olecranon of the ulna enters this depression during elbow extension.” Verify any opening on the original specimen before identifying a variant. Review block-shaped trochlea and capitulum edges. |
| Radius, ulna, combined | 12 + 13 + 25 | Labels and facts agree between individual and combined quizzes. Distinguish the proximal radial head from the distal ulnar head. Head and articular rim masks partition overlapping concepts. |
| Carpals, hand | 12 + 39 | Eight bones plus four carpal features. Finger sequence and thumb IP pattern are consistent. Joint highlights include adjacent bone ends. Base, shaft and head examples use the index ray. |
| Hip, femur | 17 + 23 | Obturator foramen uses a rim. Femoral line and crest are on opposite surfaces. Short geometric strips on the posterior proximal femur warrant review against the original scan, especially the obturator externus groove and quadrate tubercle. |
| Patella | 8 | Side labels are consistent with a right patella. A formula divides the posterior facets in quizzes/regions.js. Trace the actual ridge and articular perimeter before assessing precise boundaries. |
| Tibia, fibula, combined | 14 + 8 + 22 | Both versions share the same labels and facts. Rectangular cutoffs in quizzes/lowerleg.js make the plateau, eminence and plafond appear artificially angular. Redraw from superior and inferior views. Keep reciprocal proximal facets on their respective bones. |
| Tarsals, foot | 7 + 39 | Digit order and single hallux IP joint are consistent. As in the hand, joint zones estimate bone ends. The little toe DIP covers 25 pixels at 395 × 360. Encourage zoom. |
| Skull, mandible | 32 + 10 | Suture bands and foramen rims are approximations. Confirm the mental foramen on the unreduced scan. The mandibular foramen is intentionally omitted because the mesh lacks adequate detail. |
| Hyoid, ossicles | 3 + 3 | Body and two types of horns are distinct. The ossicles are enlarged, separated teaching shapes in both quizzes. Avoid testing their true size or spacing. |
| Sternum, ribs | 8 + 19 | Costal notch shows an example pair. Rib numbers accept either side here, unlike Full Skeleton. The seven typical rib landmarks use right rib six. Cartilage connections are described but cartilage is absent. |
| Cervical, thoracic, lumbar | 25 + 20 + 12 | Five cervical names recur across C1, C2 and C5. Keep level context visible when identifying facets, transverse foramina, transverse processes, bodies and spinous processes. Thoracic costal facets are shown on T7. Avoid applying this pattern to every level. |
| Sacrum, coccyx | 12 + 5 | The joint boundary was reconstructed from a common mesh. Foramina use representative rims. Treat the hiatus and cornua as approximate until checked against higher-resolution imaging. |

## What the checks establish

The local harness loaded the production quiz configurations and renderer with a simulated DOM. It selected each entry with show, drew its study view, counted mask pixels and tested visibility and hit detection at the marker. All 662 passed at 395 × 360 and 661 passed at 375 × 320. Separate simulated rounds completed all 33 site cards in both modes at 395 × 360. No live device testing was performed.

The review compared rendered previews, labels, facts, region logic and selected spatial relationships with standard anatomy. A selectable pin does not validate a whole surface. Blank notes mean no additional flag from this screening. No independent expert signed off on the 3D coordinates, tissue attachments, clinical variants or individual explanatory sentences. The inventory is a dated snapshot. Only the homepage totals update automatically.

## Reference material

OpenStax Anatomy and Physiology via University of Hawaiʻi covers [skull](https://pressbooks-dev.oer.hawaii.edu/anatomyandphysiology/chapter/the-skull/), [spine](https://pressbooks-dev.oer.hawaii.edu/anatomyandphysiology/chapter/the-vertebral-column/), [thoracic cage](https://pressbooks-dev.oer.hawaii.edu/anatomyandphysiology/chapter/the-thoracic-cage/), [upper limb](https://pressbooks-dev.oer.hawaii.edu/anatomyandphysiology/chapter/bones-of-the-upper-limb/), [pelvis](https://pressbooks-dev.oer.hawaii.edu/anatomyandphysiology/chapter/the-pelvic-girdle-and-pelvis/) and [lower limb](https://pressbooks-dev.oer.hawaii.edu/anatomyandphysiology/chapter/bones-of-the-lower-limb/). See also [Patellofemoral Mechanics](https://pmc.ncbi.nlm.nih.gov/articles/PMC7251040/) and [model provenance and limitations](DEVELOPMENT.md).
