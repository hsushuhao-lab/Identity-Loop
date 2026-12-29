# Bedside patients

Everybody in a bed is one of the people made in Blender (`prototype/scripts/blender-people`), the same models that stand beside the beds. No model and no picture is brought in for the beds alone.

- `prototype/src/art/LyingPeople.js` takes a model apart once: head and chest in one piece with two joints left in the neck, and an arm. It lays them on their back, shuts the eyes, and colours skin, hair and cloth a little differently from bed to bed. The men wear the striped shirt of `person-grandpa`. Two faces are seen without the mask that their standing copies wear.
- `Sleepers.js` (wards, intensive care, the home, the cots), `OpenWard.js` (the emergency ward) and `BedsidePatient.js` (the few the story knows: emergency bed 01, 404A, 408C, 504B, and the man in 409 in the films) all use it, under the same blankets.
- All that keeps still in one room is joined, one mesh for each finish. Nobody is drawn behind the shut door of a ward room.
- `y` of a bed in `HospitalCrew.js` is the measured top of its mattress. A blanket that lies lower is cut by the sheet, one that lies higher floats.

`prototype/scripts/test-lying-and-holding.mjs` checks the bodies, the blankets and everybody who holds something. The patients are pressed, one floor at a time, by `prototype/scripts/test-press-everything-browser.mjs`.
