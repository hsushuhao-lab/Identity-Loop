# 316 門廊 · Unity Web 啟動試驗

這個獨立專案用一扇門測量引擎啟動、繁體中文顯示、開關門、鍵盤、觸控與聲音。場景由 [WebTrialBuild](Assets/Editor/WebTrialBuild.cs) 建立，門的碰撞和動畫在 [DoorTrial](Assets/DoorTrial.cs) 執行。網頁沿用本機中文字型，以瀏覽器 Web Audio 播放門扣聲。專案不讀取正式站存檔。

## 建置

使用 Unity 6000.3.30f1、Web Build Support 及 [URP 17.3](https://docs.unity3d.com/Packages/com.unity.render-pipelines.universal@17.3/manual/index.html)。在 Unity 開啟本目錄，切換到 Web，執行 **Night Shift → Build Web trial**。建置會建立或更新 `Assets/Generated` 下的場景、管線與材質，輸出至 `Build/Web`。入口是建置產生的網頁。

也可在儲存庫根目錄用 PowerShell 執行批次建置。下列路徑依 Unity Hub 預設位置填寫。

```powershell
$editorPath = 'C:\Program Files\Unity\Hub\Editor\6000.3.30f1\Editor\Unity.exe'
$projectPath = (Resolve-Path '.\unity-web-probe').Path
& $editorPath -batchmode -quit -projectPath $projectPath -buildTarget WebGL -executeMethod WebTrialBuild.Build -logFile -
```

## 瀏覽器驗收

沿用網頁版專案的 Node、Playwright 與 Chromium 環境。在 `prototype` 目錄執行 `node scripts/measure-unity-web.mjs`。測試用本機 HTTP 提供建置檔，桌機與手機模擬各四次，紀錄存到 `qa-results/unity-web/`。手動試玩可在同目錄執行 `node node_modules/vite/bin/vite.js preview --outDir ../unity-web-probe/Build/Web --host 127.0.0.1`。

- 確認「316　總醫師辦公室」可讀，點門板能打開，點牆沒有反應。按 E 或點「關門」可關上，動作中連按只執行一次。開啟音訊後聽得到門扣聲。
- 以 Unity 首次畫完場景、網頁收到執行個體並啟用控制後的畫面作為起算終點。測試另外確認門板畫面確實變化。資料中的 `wasmCapacityBytes` 代表首幀線性記憶體容量，與實際使用量、GPU 記憶體及整機峰值分開解讀。
- 同機、同時段與現版 316 和四樓的首位元組後時間比較，連同全程、最慢值及下載量一起看。[完整決策門檻](../docs/UNITY_WEB_PRODUCTION_PLAN.md)

目前完成原始碼與網頁介面測試。Unity 編輯器建置、實際 3D 互動與時間數據待啟用引擎後取得。

## P2 與後續場景共用美術

網站與 Unity 試作共用 [八份 GLB](../prototype/public/assets/remaster/)。每份以公尺建模，Y 軸朝上，內嵌 JPEG 或 PNG、金屬度與粗糙度材質。網頁會產生含內容雜湊的壓縮檔，解壓後必須和原檔逐位元組相同。首幀使用基本場景與預先算好的室內反光。場景細節在繪出後才下載，警衛受劇情控制，病床和休息區等玩家離開護理站再載入。

| 來源 | 支點和組裝 | 遊戲端保留的行為 |
|---|---|---|
| [room316](../prototype/scripts/build-room316.mjs) | 固定門框與門扇分開。Door316 中心在 (2.4, 1.14, 2.46)，電話和簿冊放在高 0.82 公尺的檯面。 | 開關門、碰撞、21:17 玻璃背光及來電黃燈 |
| [station4](../prototype/scripts/build-station4.mjs) | CallBay 是玻璃隔間，Call408C 是呼叫燈。Seal409 跟隨門扇。文件、藥車與治療車各自掛回所在的桌面或底盤。 | 表單、核對流程、車輪底盤、通行限制及互動判斷 |
| [guardDesk](../prototype/scripts/bake-guard-desk.mjs) | Wang_NightDesk 原點是警衛台檯面中心，高 1.14 公尺。聽筒中心在警衛台局部座標 (0.72, 1.30, 0.145)。 | 桌面原有的燈光與電話接聽區 |
| [guard](../prototype/scripts/night-guard-art/rig.js) | 角色腳底為原點。在警衛台局部座標 (0.16, 0.005, −0.87) 放置，繞 Y 軸 0.08 弧度。 | 出勤、玩家距離與方向、對話、響鈴、減少動態效果 |
| [emergency2](../prototype/scripts/build-emergency-gallery.mjs) | 第一院區急診檢傷、診間與治療櫃。Treatment2 為整組治療區陳設。 | 檢傷與 00:33 出紙、治療室交接紀錄 |
| [gallery8](../prototype/scripts/build-emergency-gallery.mjs) | 院史長廊相機與借用卡。天橋門左右門板跟隨原有門扇。 | 過門感應與 21:17 鏡頭紅光 |
| [wardRooms](../prototype/scripts/build-ward-rooms.mjs) | 依各床位座標複製 BedFittings。408C 呼叫器放在該床，504B 保留原病人和床面。兩院分別使用暖燈和沙發組。 | 床邊事件、借物簿、呼叫聲與照明 |
| [bridgeWatch](../prototype/scripts/build-bridge-watch.mjs) | Sight1992 在 (53.6, 1.10, −1.78)，繞 Y 軸轉 −0.86 弧度。GlassTrace 在東岸玻璃上，初始隱藏。 | 回程查看測向儀後顯示手印與敲擊聲。禁回頭期間不觸發。 |

以上座標為來源座標。匯入後比對左右手、門的開啟方向與聽筒位置，避免重複轉換軸向。檯燈光源、開門邏輯及碰撞留在引擎端。共用的是這批美術與動作，其他樓層及遊戲系統仍在 Three.js。

### 重建和驗證

以儲存庫內原創幾何與材質製作。人物沿用[原有虛構警衛參考圖](../docs/quality/NIGHT_GUARD_ART.md)。在 `prototype` 目錄執行下列命令。重建貼圖需要 Playwright Chromium 和繁中字型。正式建置直接使用提交的 GLB，避免字型環境改變字形。

```sh
node scripts/build-room316.mjs
node scripts/build-station4.mjs
node scripts/bake-guard-desk.mjs
node scripts/night-guard-art/build.mjs
node scripts/build-emergency-gallery.mjs
node scripts/build-ward-rooms.mjs
node scripts/build-bridge-watch.mjs
node scripts/bake-room-reflection.mjs
node scripts/bake-reservoir-mips.mjs
node scripts/verify-art-assets.mjs
npm run build
node scripts/verify-remaster.mjs dist
node scripts/test-remaster-stream.mjs dist
node scripts/test-remaster-316.mjs dist
node scripts/test-remaster-station.mjs dist
node scripts/test-night-guard-views.mjs dist
node scripts/test-emergency-gallery.mjs dist
node scripts/test-ward-rooms.mjs dist
node scripts/test-east-bank-browser.mjs
node scripts/test-night-rounds.mjs dist
```

### Unity 恢復試作後

1. 保留 P1 的啟動測量，先不把美術放入空場景。準備做 P2 時，依 [Unity glTFast 官方安裝說明](https://docs.unity3d.com/Packages/com.unity.cloud.gltfast@6.12/manual/installation.html) 在 Package Manager 加入 `com.unity.cloud.gltfast`，確認 Animation 和 Image Conversion 已啟用。
2. 執行 **Night Shift → Import and check shared models**。[編輯器指令](Assets/Editor/NightShiftArt.cs) 會將同一批 GLB 複製到 `Assets/Generated/Remaster`，覆蓋此處的生成副本並檢查網格、材質、貼圖、骨架和動畫名稱。若發生匯入器衝突，請依 [Editor Import](https://docs.unity3d.com/Packages/com.unity.cloud.gltfast@6.12/manual/ImportEditor.html) 確認預設匯入器。
3. 在獨立樣段開啟警衛模型，逐段預覽 Idle、Blink、Listen、Speak、LookLeft、LookRight 及 DeskCall。核對眨眼、下巴、手指和左手接觸點。讓來電演出停在話筒上，由玩家接聽後收手。用 [P2 同鏡位和載入條件](../docs/UNITY_WEB_PRODUCTION_PLAN.md) 覆核。

這輪未安裝 Unity。網頁版、GLB 結構與壓縮一致性可以獨立驗證。Unity 匯入、材質色差、動畫播放和 Web 建置仍待實測。
