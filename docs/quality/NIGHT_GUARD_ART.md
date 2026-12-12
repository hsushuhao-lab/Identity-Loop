# Night guard art source

## Shared rig

The P2 version uses [guard.glb](../../prototype/public/assets/remaster/guard.glb) at Wang's post. [The rig builder](../../prototype/scripts/night-guard-art/rig.js) combines the existing fictional desk portrait and standing reference atlas into a 1024 × 1024 texture. The 23-joint skin has seven clips, including eyelids, a speaking jaw, attention turns and a left-handed reach to the receiver. The player still answers the call. The original standing mesh described below remains available when the GLB cannot load. [Assembly and import notes](../../unity-web-probe/README.md).

## Reference views and fallback

OpenAI ImageGen generated four reference images of the fictional guard on 2026-12-10. The character comes from the game's 1998 character bible. The desk portrait established his likeness. The standing front used the portrait, the rear used the front, and the profile used the packed standing front and rear as its reference.

| View | Generated PNG filename | In-game use |
| --- | --- | --- |
| At the desk | `exec-b2424e31-f15d-4d16-ac9f-3b24ddc36f9e.png` | `night-desk.webp`, 576 × 768. Appears during first-campus guard dialogue and in his unlocked personnel file. |
| Standing, front | `exec-d86359d1-da9f-4eea-ac76-7aa02c69941e.png` | Front-facing surfaces of the model |
| Standing, rear | `exec-9b2219a4-86d3-4739-8c74-30ba2fc0556f.png` | Back-facing surfaces |
| Standing, right-facing profile | `exec-da6b5b55-976c-400b-bea1-1577eb6a6968.png` | Skin, hair and fabric on the lateral surfaces. The same single profile supplies both sides. |

The game serves two WebPs. The dialogue portrait uses Lanczos resampling and WebP quality 81. The standing model uses a single 1024 × 864 WebP. Ten cylindrical texture strips wrap the head, neck, trunk, arms, notebook, legs and shoes. Front and rear detail comes from the two 1024 × 1536 originals, each cropped to (160, 0, 864, 1536) and resized to 352 × 768. One right-facing profile supplies the ear, temple and sleeve at both sides. The bake aligns scalp, nose, collar, belt and shoe heights, then blends adjacent views across each strip. Intermediate angles and the opposite profile are mesh reprojections of those three standing references.

`prototype/scripts/night-guard-art/` holds the source WebPs and the Python/Pillow/NumPy bake. Run `python prototype/scripts/night-guard-art/bake.py` at the repository root to regenerate the model atlas. The reference crops stay outside the public build. The head and neck have small yaw and pitch deformations. The guard raises his gaze when a visitor stands in front of the desk and looks toward the receiver during Zhou's or Chen's desk call. Reduced motion keeps the model still, including its breathing.

The actor appears at his first-campus post during the scripted meetings with Zhou and Chen. Story steps and scene changes control his presence. The separate second-campus coffee shift and unidentified callers retain their own speakers. The model and texture load when the actor is called. The desk photo loads when the player sees him speak or reads his file.

## Desk prompt

> Use case: photorealistic-natural. A production asset for a Taiwanese hospital mystery game. Create one authentic late-1990s documentary color photograph, vertical portrait, waist-up, of a fictional 48-year-old Taiwanese night security guard seated at his post looking up at a visitor. Broad, slightly weathered face, receding short salt-and-pepper hair, alert warm eyes with natural asymmetry, lined forehead, one sleeve cuff folded back. Faded charcoal olive security uniform shirt with epaulettes and a left chest pocket, simple metal pen. His left hand rests on a worn duty ledger with an unreadable entry, a little metal thermos and key on a purple fabric tab at image edge. Muted teal-grey tiles, warm desk light from one side and cool fluorescent fill reveal a human face clearly. Eye level, waist-up including the hands, subject centered in the upper middle; natural skin and period film grain, gentle contrast. Small believable lived-in hospital desk background, candid expression in a quiet conversation; only this one fictional person. No text, labels, watermarks, title, page borders, collage or police insignia.

## Standing front prompt

> Use case: photorealistic-natural. Create a full-body transparent game character cutout of exactly the same fictional 48-year-old Taiwanese security guard in the reference photograph. Keep his facial likeness, broad kind tired face, receding short dark hair, period olive-green uniform shirt, patina, realistic lighting. Head to toe fully visible, no clipping, at normal adult anatomical proportions. He stands facing mostly towards camera, looking just slightly to his right, his weight naturally on one foot. One hand rests on a small closed brown pocket notebook at his waist, other hand at hip with a brass key and purple fabric fob. Dark grey pleated trousers, black low leather shoes both clearly grounded at same level. Quiet natural expression of someone who has just been interrupted on night duty. Soft pool of warm sidelight and cool soft fill from a night hospital lobby. Isolated transparent background, no building, no furniture, no surface or drop shadow, no labels, no text, no emblem, no identifying police insignia. One person. Vertical framing.

## Standing rear prompt

> A full body BACK VIEW turnaround photography asset of the same fictional 48-year-old Taiwanese hospital night security guard in the reference. Show ONLY his BACK, exactly turned away 180 degrees; absolutely no view of face. Photograph straight from behind, head to shoes, no top-down angle, long lens. The back of his receding dark short hair and olive drab uniform shirt, broad creased back and elbows, dark gray long trousers, black shoes planted slightly apart. Match reference proportions and the relaxed hand-at-hip pose, purple key by right hip. The subject centered, entire figure from top of head to soles, studio isolation, transparent background, no ground, no text, no sheet or extra views. Soft side lighting, natural realism, high detail 1998 uniform fabric.
