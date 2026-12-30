# 文件地圖

本目錄只放說明文件與設定基準，供後續討論與實作對照。

目前階段：**第一版試作已放在 `frontend/`。試算表、Apps Script 與 Drive 仍未建立。**

目前產品範圍以第一階段為準：先做一個公開的 RWD 故事主頁。資訊隨下滑慢慢出現。背景先由煙火轉成黑暗廢墟，頁尾再轉成室內、有槍有補給的黑暗血腥畫面。不登入，不記錄每人點數。

| 文件 | 用途 | 後續討論時先看 |
|---|---|---|
| [phase-1.md](phase-1.md) | 第一階段要做什麼、不做什麼 | 目前範圍 |
| [story.md](story.md) | 開場白與委託 001 正文 | 頁面內容 |
| [frontend.md](frontend.md) | 第一階段頁面與後續頁面預定 | 玩家看到什麼 |
| [visual.md](visual.md) | 捲動出現文字、三張背景轉變 | 主頁演出 |
| [architecture.md](architecture.md) | 第一階段架構，以及後續系統預定 | 整體方向 |
| [decisions.md](decisions.md) | 已確認事項、待確認事項 | 開會拍板 |
| [milestones.md](milestones.md) | 文件階段與之後的開發里程碑 | 何時算完成 |
| [config.md](config.md) | 後續階段預定設定 | 環境與參數 |
| [sheets-schema.md](sheets-schema.md) | 後續階段試算表欄位 | 資料模型 |
| [api.md](api.md) | 後續階段 Apps Script 介面 | 寫入與同步 |
| [storage.md](storage.md) | 後續階段 Drive 照片結構 | 上傳與審核看圖 |
| [scoring.md](scoring.md) | 後續階段計分規則 | 遊戲規則落地 |
| [errors.md](errors.md) | 後續階段錯誤碼與防重 | 穩定性 |
| [RUNBOOK.md](RUNBOOK.md) | 後續系統上線後的操作手冊 | 維運步驟 |

建議閱讀順序：

1. `phase-1.md`
2. `story.md`
3. `frontend.md`
4. `visual.md`
5. `architecture.md`
6. `decisions.md`
7. `milestones.md`
8. 若開始討論點數、登入、提交系統，再讀其餘後續階段文件

文件狀態約定：

- **已確認**：目前第一階段依此執行。
- **建議**：目前設計基準，可討論後修改。
- **待確認**：尚未拍板，不應直接當成實作結論。
- **預留**：系統尚未建立，實際上線值之後再填。
- **後續階段**：先保留，不納入第一階段開發。
