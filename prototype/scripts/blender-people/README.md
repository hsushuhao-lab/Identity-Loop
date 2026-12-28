# 用 Blender 做人物

第一位是一院一樓的王世榮（`public/assets/remaster/guard.glb`）。整個人由這個資料夾的腳本在 Blender 裡做出來，重跑一次會得到同一個人。

## 需要的東西

- Python 3.13 與 `bpy`（Blender 5.3）、`numpy`、`scipy`、`pillow`。只在製作時用，遊戲本身不需要。
- npm 套件 `ara3d-data` 1.4.0 解開後的 `assets` 資料夾（MakeHuman 的身體、衣服、頭髮與皮膚，CC0）。只讀資料，不執行它的程式。

```sh
cd prototype
BODY_DATA=<ara3d-data/assets> WORK=<空資料夾> PYTHON=<裝好 bpy 的 python> scripts/blender-people/make-wang.sh
```

## 步驟

| 檔案 | 做什麼 |
|---|---|
| `pack.py`、`human.py` | 讀資料、依年齡體型與五官組出身體，把衣服套上去 |
| `wang_shape.py` | 王世榮的年紀、體型、五官與表情 |
| `wang_face.py` | 算出對話框那張照片是從哪個角度拍的，把皺紋、眉毛、斑點轉到皮膚上，去掉照片裡的燈光 |
| `wang_parts.py`、`wang_build.py` | 骨架與權重、制服、捲袖、肩章、口袋、筆、皮帶扣、鑰匙、手錶 |
| `wang_paint.py` | 布料、皮膚、頭髮的顏色，衣服相疊處的陰影，減面 |
| `wang_export.py` | 接上遊戲用的骨架與動作，寫成標準 glTF |

動作片段仍由 `scripts/night-guard-art/build.mjs` 產生；走路、翻簿子、喝茶在 `src/art/GuardRounds.js`。

## 其他人物

林婉真、趙志成、張守恆、李承禮、陳柏勳、持刀的人，以及沈宜庭、陳淑華、四樓等候的母親、羅明遠、何素芬、寶珠姨用同一套程式做，臉由程式依對話頭像自動擬合：

```sh
BODY_DATA=<…> WORK=<…> PYTHON=<…> scripts/blender-people/make-person.sh lin watch resident office bridge stalker triage ward5 mother outpatient pharmacist salon volunteer admin log rounds technician clerk cleaner history monitor second er patient
```

| 檔案 | 做什麼 |
|---|---|
| `people.py` | 每個人的年紀、體型、髮型，以及頭像上的眼角、眉、鼻翼、嘴角、下巴、臉寬 |
| `person_face.py` | 找出讓模型對上這些點的臉型，再把頭像的膚色與細紋轉過來 |
| `skeleton.py`、`tailor.py` | 骨架與權重；口袋、肩章、鈕扣、識別證、長白袍的裁縫工具 |
| `person_coat.py`、`person_watch.py`、`person_bridge.py`、`person_lin.py`、`person_triage.py`、`person_ward5.py`、`person_mother.py`、`person_salon.py`、`person_volunteer.py`、`person_admin.py`、`person_log.py`、`person_rounds.py`、`person_technician.py`、`person_clerk.py`、`person_cleaner.py`、`person_history.py`、`person_monitor.py`、`person_second.py`、`person_er.py`、`person_patient.py` | 每一種制服 |
| `person_patrol.py` | 巡夜警衛的制服。只留在這裡：遊戲裡背後那一位維持原樣（`docs/narrative-v3/keep.md`） |
| `person_build.py`、`person_paint.py`、`person_export.py` | 組裝、上色（皺褶取自一件真的穿過的襯衫）、匯出 |

第三批十二位（阿鳳姨、駱先生、宋以晴、鄭秋霞、邱建成、曾先生、秀蓉、余爺爺、江奶奶、洪伯、游伯、葉佩珊）沒有人畫過頭像。`person_picture.py` 用 `people.py` 的 `MIX` 把兩張現有的頭像依五官位置對齊：頭髮、衣服和光取第一位，眉眼取第二位，鼻、嘴、臉頰取中間，再把衣服染色、頭髮調白或調黑，寫成新的 `witnesses/<id>.webp`；人物再照這張頭像做，步驟跟其他人一樣。素材都是本遊戲的虛構頭像，沒有真人的臉。

```sh
BODY_DATA=<…> WORK=<…> "$PYTHON" scripts/blender-people/person_picture.py
BODY_DATA=<…> WORK=<…> PYTHON=<…> scripts/blender-people/make-person.sh cook library student dialysis theatre waiting carer grandpa grandma gardener mail lab
```

第四批是整間醫院夜裡在做事、等候、睡覺的人（`src/art/HospitalCrew.js`）。七位有名字、有頭像（porter janitor shop launder tech sleeper therapist，頭像同樣由 `person_picture.py` 產生）；另外五種戴帽子和口罩（crewm crewf gown visitorm visitorf，`person_mask.py`），一個檔案給很多人穿，衣服的顏色在遊戲裡換，臉不辨識是誰，所以貼圖只有一半大。

```sh
BODY_DATA=<…> WORK=<…> PYTHON=<…> scripts/blender-people/make-person.sh porter janitor shop launder tech sleeper therapist crewm crewf gown visitorm visitorf
```

加一個人：在 `people.py` 加一筆（414 px 頭像上的座標），再寫一份或沿用一份制服。遊戲裡由 `src/art/PeopleSkin.js` 讓模型跟著原有的關節動作走，關節名稱要留著。新人物要列進 `NightWitnesses.js` 的 `MODELLED`。

## 只有一顆頭的那一位

`shadow_rush`（`src/art/ScareStagings.js`）衝到面前的黑影，臉是依 `public/assets/characters/xiaoman.webp` 做的：小孩的頭，睜大的眼睛、一直不收的笑、貼在臉上的濕髮。沒有身體，下巴以下就沒入黑裡。

```sh
BODY_DATA=<…> WORK=<…> PYTHON=<…> scripts/blender-people/make-child.sh
```

| 檔案 | 做什麼 |
|---|---|
| `child_face.py` | 把畫轉正，在畫上標出眼瞼、鼻、嘴唇四條邊與下巴；先把大人的比例換成小孩的（`child`），再讓 MakeHuman 的小孩頭型、五官與表情對上去；嘴角揉開，不留銳角 |
| `child_paint.py` | 把畫投到頭上：拿掉垂在臉上的髮絲、淚滴和畫裡的燈光，被頭髮蓋住的半邊用另一半補，再退掉血色。牙齒取自畫，眼球另外畫 |
| `child_hair.py` | 濕髮：一束一束貼著頭再垂下來，另有幾根沿著畫裡的位置橫過臉 |
| `child_build.py`、`child_export.py` | 組裝、每一點看得見多少空間（鼻孔、嘴角、眼瞼的陰影）、圓滑與減面；寫成五個零件（皮膚、牙齒、頭髮、兩顆各自會轉的眼睛）的 glTF，再經 `slim.py` |

加上 `child_build.py <圖檔>` 會多算一張正面照。遊戲裡由 `src/art/ShadowHead.js` 打光：光算在她自己的著色器裡，不加樓層的燈；三公尺外全黑，最後幾步臉才從黑裡出來，眼睛一直對著玩家，不眨。檔案還沒到時用原來畫的那張臉。`scripts/test-shadow-head.mjs` 核對。

## 她整個人

`person-xiaoman-body.glb`（遊戲裡是 `src/art/ChildFigure.js`）：同一個小孩，一百一十八公分，五種站著不動的樣子：站著、走到一半、伸手要抱、被抱著、遠遠揮手。遊戲裡沒有人看過她動，燈暗的時候才換。頭用上面那一顆。

只做看得到的部分：脖子、前臂和手、小腿和腳。病人服底下沒有身體，只有一個用圓棒搭的布偶架讓布披著，也不寫進檔案；做檢查圖時一律穿著衣服。

```sh
cd scripts/blender-people   # 環境變數同上，先跑過 make-child.sh
for way in still step reach held wave; do "$PYTHON" child_gown.py $way & done; wait
"$PYTHON" child_dress.py ../../public/assets/remaster/person-xiaoman-body.glb
cd ../.. && node scripts/verify-art-assets.mjs --write
```

| 檔案 | 做什麼 |
|---|---|
| `child_pose.py` | 五種站法：每個關節轉到哪裡，手臂用「朝哪個方向」來寫；布偶架 |
| `child_gown.py` | 裁病人服，讓布在布偶架走到定位時自己垂下來（Blender 的布料模擬，一種站法約一分半鐘） |
| `child_dress.py` | 布料的印花、皮膚、手圈、紗布、下襬的水漬；每一點看得見多少空間；減面；寫成 glTF |

`scripts/test-child-figure.mjs` 核對：身高、腳踩在地上、頭接在脖子上、衣服底下沒有東西、只在暗的時候移動。

`slim.py`：匯出的倒數第二步。貼圖轉 WebP，網格用 EXT_meshopt_compression 打包（解碼器是 three.js 內附、遊戲本來就用來讀樹的那一個）。座標照匯出時的 1/8192 公尺格點存，逐一比對沒有誤差；`src/art/ModelUnits.js` 讀進遊戲時換回公尺。

`repack.mjs`：最後一步。三角形和頂點照繪製順序重排、改用同一格式的三角形編碼，數值一個都不變（寫檔前逐一比對），檔案再小約六分之一。編碼器用 npm 套件 `meshoptimizer`（MIT），遊戲本身不需要；`MESHOPT` 指到套件資料夾。一個人約 0.21–0.48 MB。所有素材合計上限 35 MB（`scripts/check-asset-budget.mjs`），目前 34.9 MB：再加人之前要先騰出空間。
