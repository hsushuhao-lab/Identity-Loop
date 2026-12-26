# 用 Blender 做人物

第一位是一院一樓的王世榮（`public/assets/remaster/guard.glb`）。整個人由這個資料夾的腳本在 Blender 裡做出來，重跑一次會得到同一個人。

## 需要的東西

- Python 3.13 與 `bpy`（Blender 5.3）、`numpy`、`pillow`。只在製作時用，遊戲本身不需要。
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

## 換下一個人

抄一份 `wang_shape.py` 改年紀、體型與五官；有照片就在 `wang_face.py` 標出眼角、鼻翼、嘴角等點。關節名稱要留著，動作才接得上。
