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

加一個人：在 `people.py` 加一筆（414 px 頭像上的座標），再寫一份或沿用一份制服。遊戲裡由 `src/art/PeopleSkin.js` 讓模型跟著原有的關節動作走，關節名稱要留著。新人物要列進 `NightWitnesses.js` 的 `MODELLED`。

`slim.py`：匯出的最後一步。貼圖轉 WebP，網格用 EXT_meshopt_compression 打包（解碼器是 three.js 內附、遊戲本來就用來讀樹的那一個）。座標照匯出時的 1/8192 公尺格點存，逐一比對沒有誤差；`src/art/ModelUnits.js` 讀進遊戲時換回公尺。一個人約 0.35–0.52 MB。
