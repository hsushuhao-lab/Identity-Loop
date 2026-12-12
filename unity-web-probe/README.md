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
