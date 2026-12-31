# 文件地圖

本目錄只放說明文件與設定基準，供後續討論與實作對照。

目前階段：**第一階段網站已公開。第二階段開發已開始，雲端項目尚未接通。**

第一階段是公開的 RWD 故事主頁。第二階段做 LINE 會員、角色顯示、委託 001 效期，以及完成紀錄。資料放在 Google Sheet，由 Apps Script 讀寫。完成與否最終由主持人在 Sheet 標記。點數與網站提交仍未納入。

| 文件 | 用途 | 後續討論時先看 |
|---|---|---|
| [phase-1.md](phase-1.md) | 第一階段要做什麼、不做什麼 | 已上線的故事主頁 |
| [phase-2.md](phase-2.md) | 第二階段會員、角色與委託 001 紀錄 | 現在要看的範圍 |
| [phase-2-setup.md](phase-2-setup.md) | Sheet、Drive、LINE、Apps Script 接通步驟 | 要把登入真正接通時 |
| [story.md](story.md) | 開場白與委託 001 正文 | 頁面內容 |
| [frontend.md](frontend.md) | 第一階段頁面與第二階段會員入口預定 | 玩家看到什麼 |
| [visual.md](visual.md) | 捲動出現文字、三張背景轉變 | 主頁演出 |
| [architecture.md](architecture.md) | 第一階段架構，以及第二階段與後續系統預定 | 整體方向 |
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

1. `phase-2.md`
2. `decisions.md`
3. `phase-1.md`
4. `story.md`
5. `frontend.md`
6. `architecture.md`
7. `milestones.md`
8. 若開始討論點數、提交系統，再讀其餘後續階段文件

文件狀態約定：

- **已確認**：目前階段依此執行。
- **建議**：目前設計基準，可討論後修改。
- **待確認**：尚未拍板，不應直接當成實作結論。
- **預留**：系統尚未建立，實際上線值之後再填。
- **後續階段**：先保留，不納入第一階段開發。
