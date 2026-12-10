# Night guard art source

The three original fictional portraits were generated with OpenAI ImageGen on 2026-12-10 for Identity Loop. The character reference is the game's 1998 character bible. The desk view established the actor, the standing front view used the desk view as its reference, and the reverse angle used the standing front view. There were no external photographs.

| View | Generated PNG filename | In-game use |
| --- | --- | --- |
| At the desk | `exec-b2424e31-f15d-4d16-ac9f-3b24ddc36f9e.png` | `night-desk.webp`, 576 × 768. Appears during first-campus guard dialogue and in his unlocked personnel file. |
| Standing, front | `exec-d86359d1-da9f-4eea-ac76-7aa02c69941e.png` | Left half of `night-guard.webp` |
| Standing, rear | `exec-9b2219a4-86d3-4739-8c74-30ba2fc0556f.png` | Right half of `night-guard.webp` |

The build serves only the two WebPs. The portrait was resized with Lanczos and encoded at WebP quality 81. The two 1024 × 1536 standing sources were each cropped to (160, 0, 864, 1536), resized to 352 × 768 and placed side by side with their alpha channels intact, then encoded at quality 83. The resulting 704 × 768 atlas wraps a single mesh with independently shaped limbs, head, trunk and shoes. Source-image measurements and front-to-back registration landmarks are in `prototype/src/art/NightGuard.js`. A small breathing deformation leaves the soles planted and respects reduced motion.

The actor appears at his first-campus post during the scripted meetings with Zhou and Chen. Story steps and scene changes control his presence. The separate second-campus coffee shift and unidentified callers retain their own speakers. The model and texture load when the actor is called. The desk photo loads when the player sees him speak or reads his file.

## Desk prompt

> Use case: photorealistic-natural. A production asset for a Taiwanese hospital mystery game. Create one authentic late-1990s documentary color photograph, vertical portrait, waist-up, of a fictional 48-year-old Taiwanese night security guard seated at his post looking up at a visitor. Broad, slightly weathered face, receding short salt-and-pepper hair, alert warm eyes with natural asymmetry, lined forehead, one sleeve cuff folded back. Faded charcoal olive security uniform shirt with epaulettes and a left chest pocket, simple metal pen. His left hand rests on a worn duty ledger with an unreadable entry, a little metal thermos and key on a purple fabric tab at image edge. Muted teal-grey tiles, warm desk light from one side and cool fluorescent fill reveal a human face clearly. Eye level, waist-up including the hands, subject centered in the upper middle; natural skin and period film grain, gentle contrast. Small believable lived-in hospital desk background, candid expression in a quiet conversation; only this one fictional person. No text, labels, watermarks, title, page borders, collage or police insignia.

## Standing front prompt

> Use case: photorealistic-natural. Create a full-body transparent game character cutout of exactly the same fictional 48-year-old Taiwanese security guard in the reference photograph. Keep his facial likeness, broad kind tired face, receding short dark hair, period olive-green uniform shirt, patina, realistic lighting. Head to toe fully visible, no clipping, at normal adult anatomical proportions. He stands facing mostly towards camera, looking just slightly to his right, his weight naturally on one foot. One hand rests on a small closed brown pocket notebook at his waist, other hand at hip with a brass key and purple fabric fob. Dark grey pleated trousers, black low leather shoes both clearly grounded at same level. Quiet natural expression of someone who has just been interrupted on night duty. Soft pool of warm sidelight and cool soft fill from a night hospital lobby. Isolated transparent background, no building, no furniture, no surface or drop shadow, no labels, no text, no emblem, no identifying police insignia. One person. Vertical framing.

## Standing rear prompt

> A full body BACK VIEW turnaround photography asset of the same fictional 48-year-old Taiwanese hospital night security guard in the reference. Show ONLY his BACK, exactly turned away 180 degrees; absolutely no view of face. Photograph straight from behind, head to shoes, no top-down angle, long lens. The back of his receding dark short hair and olive drab uniform shirt, broad creased back and elbows, dark gray long trousers, black shoes planted slightly apart. Match reference proportions and the relaxed hand-at-hip pose, purple key by right hip. The subject centered, entire figure from top of head to soles, studio isolation, transparent background, no ground, no text, no sheet or extra views. Soft side lighting, natural realism, high detail 1998 uniform fabric.
