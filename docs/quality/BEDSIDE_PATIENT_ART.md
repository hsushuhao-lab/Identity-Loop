# Bedside patients

The emergency observation patient and the patient in bed 504B use two different fictional faces. OpenAI ImageGen generated one reference sheet of two adults in fully buttoned work shirts from a written description on 2026-12-10. Both appearances were created for these encounters. The generator received no photographs or personnel-file portraits as references.

| Runtime asset | Use | Encoded size |
| --- | --- | ---: |
| `characters/patients/bay-01.webp` | First-campus emergency observation bed 01 | 11,106 bytes |
| `characters/patients/ward-504b.webp` | Second-campus ward bed 504B | 9,244 bytes |

The reference sheet is `exec-0cf19aa3-f234-42c2-911b-a31db03ddd43.png`. The cropped build input lives in `prototype/scripts/bedside-art/faces.webp`. The accompanying `bake.py` registers the hairline, ears, jaw and chin, then projects each front view onto its own cylindrical head texture. The sides and back use the same source, with the rear scalp blended from sampled hair. Rebuild with Python, NumPy and Pillow via `python prototype/scripts/bedside-art/bake.py`. The source sheet and script stay outside the public build.

The head mesh supplies the profile of the nose, cheek, ear and skull. The gown and the single draped cotton cover use procedural geometry, woven detail and vertex shading. One arm is uncovered so players can inspect the band. The compiled detail module loads when a patient is drawn. It requests that bed's face. Each initial opening can proceed with neither face. The runtime filenames identify the beds and the assessment text retains the speaker displayed by the story.

To verify clinical interaction and photograph the finished model, build the game and run the following from `prototype/`.

```sh
node scripts/test-er-observation-patient.mjs dist qa-results/er-patient/art-er
node scripts/test-er-observation-patient.mjs dist qa-results/er-patient/art-504 --candidate 504B
```
