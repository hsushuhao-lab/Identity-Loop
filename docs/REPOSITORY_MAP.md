# 檔案地圖

正式版本只有 `main`；網站由 `prototype/` 建置。以下文件含劇透。

## 遊戲

| 位置 | 內容 |
| --- | --- |
| `prototype/src/` | 遊戲程式：`story/` 劇情、`world/` 樓層與碰撞、`art/` 場景與人物、`ui/` 對話與文件、`core/` 存檔、`audio/`、`player/` |
| `prototype/public/` | 送到玩家手上的模型、材質、圖片。合計上限 35 MB（`scripts/check-asset-budget.mjs`） |
| `prototype/art-source/` | 只在製作時用到的原始貼圖，不送給玩家 |
| `prototype/scripts/test-*`、`prototype/test_*.js` | 檢查；發布前要跑的清單在 `.github/workflows/deploy-pages.yml` |
| `prototype/scripts/` 其餘 | 製作工具：`blender-people/` 人物、`story/` 劇本轉程式、`build-*`、`bake-*` 模型與貼圖 |

## 文件

| 位置 | 內容 |
| --- | --- |
| `docs/narrative-v3/` | 四條路線的劇本與共用文字。遊戲裡的句子由這裡產生或逐字核對 |
| `docs/narrative-v3/keep.md` | 不能拿掉的設計 |
| `docs/DESIGN.md` | 材質、燈光、佈置與介面的規則 |
| `docs/ANNIE_ASSET_HANDOFF.md`、`docs/quality/*_ART.md`、`docs/ASSET_PROVENANCE_V03.md` | 模型與圖片的製作方式與來源 |
| `docs/quality/playtest-sheet.md` | 給真人試玩用的觀察表 |

## 流程

`deploy-pages.yml` 檢查並發布；`identity-contextual-verification.yml` 在發布後走完四條路線、手機與公開網站。

更早的規格、版本報告、比較圖與試作已從檔案樹移除，需要時可從 Git 歷史取回，不要再放回來。
