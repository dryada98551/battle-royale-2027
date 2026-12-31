# 系統架構

| 項目 | 內容 |
|---|---|
| 系統 | 2027 大逃殺｜第二屆生存計畫 |
| 文件性質 | 設計說明，非正式上線文件 |
| 狀態 | 第一階段網站已公開；第二階段範圍已確認，尚未開發 |
| 最後更新 | 2026-12-31 |

第一版試作網站已放在 `frontend/`。試算表、Apps Script 與 Drive 仍未建立。

第一階段產品範圍見 [phase-1.md](phase-1.md)。第二階段見 [phase-2.md](phase-2.md)。待確認事項見 [decisions.md](decisions.md)。

---

## 1. 第一階段目標與範圍

第一階段先做一個公開的 RWD 網頁，介紹遊戲故事設定，並公布開場白與委託 001。

這一階段只做：

- 公開故事主頁
- 手機與電腦都能閱讀的版面
- 展示 [story.md](story.md) 正文
- 捲動時文字慢慢出現
- 背景先由煙火轉成黑暗廢墟，頁尾再轉成室內、有槍有補給的黑暗血腥畫面

這一階段不做：

- 登入
- 記錄每人點數
- 個人資產查詢
- 網站內任務提交與照片上傳
- Google Sheets、Apps Script、Drive

第一份委託依原文分享至群組，不經過本網站收件。

---

## 2. 第一階段架構

第一階段只需要靜態網頁。故事正文可直接放在頁面中，不必先接資料庫或後端。  
捲動演出用瀏覽器端的 CSS 與少量 JavaScript 即可。

| 元件 | 預定作法 | 用途 |
|---|---|---|
| 主頁 | HTML、CSS、少量 JavaScript | 顯示開場白與委託 001 |
| 版面 | RWD | 手機與電腦都能閱讀 |
| 捲動演出 | 依捲動進度控制文字出現與背景轉變 | 見 [visual.md](visual.md) |
| 背景圖 | 煙火圖、黑暗廢墟圖、室內槍械補給圖 | 頁首、中段、頁尾的氣氛變化 |
| 內容來源 | [story.md](story.md) | 正式文案 |
| 託管 | GitHub Pages；GitHub Actions 只發布 `frontend/` | 根網址即故事主頁 |

```mermaid
flowchart LR
  Player[玩家瀏覽器]
  Page[公開故事主頁]
  Group[活動群組]

  Player --> Page
  Page -->|閱讀委託 001| Player
  Player -->|分享照片與一句話| Group
```

這個範圍不需要 Player ID、點數表或照片儲存。先前規劃的 Sheets / Apps Script 架構，改列為後續階段預定，見本文第 6 節之後。

---

## 3. 第一階段目錄規劃

第一版試作已建立 `frontend/`。

```text
battle-royale-2027/
├── README.md
├── .gitignore
├── .github/workflows/pages.yml
├── docs/
│   ├── README.md
│   ├── phase-1.md
│   ├── phase-2.md
│   ├── phase-2-setup.md
│   ├── story.md
│   ├── visual.md
│   ├── architecture.md
│   ├── decisions.md
│   ├── frontend.md
│   ├── milestones.md
│   ├── config.md
│   ├── sheets-schema.md
│   ├── api.md
│   ├── storage.md
│   ├── scoring.md
│   ├── errors.md
│   └── RUNBOOK.md
├── frontend/
│   ├── index.html
│   ├── callback.html
│   ├── member.html
│   ├── css/app.css
│   ├── js/
│   └── assets/
└── gas/
    ├── Code.gs
    └── appsscript.json
```

---

## 4. 第一階段安全邊界

第一階段頁面全部公開。頁面上只放故事與委託說明。

不得放入：

- Player ID
- 個人點數
- 私人照片
- GitHub Token 或任何存取憑證

---

## 5. 第二階段預定架構

第二階段做 LINE 會員、角色顯示、委託 001 效期與完成紀錄。產品規則見 [phase-2.md](phase-2.md)。  
**開發已開始。雲端項目尚未接通。**

已確認：

- 故事主頁維持公開
- 會員用 LINE 登入
- 登入後進入會員頁
- 會員資料寫入 Google Sheet
- 後端使用 Google Apps Script
- 角色資料放在 `Characters`，主持人在 `Members.character_id` 配對
- 角色圖放在 Google Drive 私人資料夾
- 委託 001 是否完成由主持人在 Sheet 標記
- 委託 001 效期由主持人在 `Missions` 設定
- 效期外完成時，主持人仍可標記完成
- 不檢查活動群組
- 不做點數、網站提交、照片上傳

| 元件 | 作法 | 用途 |
|---|---|---|
| 網站 | GitHub Pages 上的 `frontend/` | 故事主頁、LINE 登入入口、會員頁 |
| 身分 | LINE Login | 確認玩家是哪一個 LINE 使用者 |
| 後端 | Google Apps Script | 驗證登入、讀寫會員、角色與任務完成資料 |
| 資料庫 | `BR2027-Private` 的 `Members`、`Characters`、`Mission001`、`Missions` | 保存資料，供主持人維護角色、配對會員、設定效期、標記任務、刪除會員 |

```mermaid
flowchart LR
  Player[玩家瀏覽器]
  Page[公開網站]
  Line[LINE Login]
  Member[會員頁]
  Gas[Apps Script]
  Sheet[Google Sheet]

  Player --> Page
  Page --> Line
  Line --> Member
  Member --> Gas
  Gas --> Sheet
```

LINE Channel Secret、私人試算表 ID 不得放進前端或公開 repo。

---

## 6. 第一階段與後續階段的關係

開場白已寫明：接下來一年每月會有新委託，參與和選擇可能成為未來籌碼。  
第二階段先做會員、角色與委託 001 完成紀錄。點數、資產、網站提交，都等之後再決定何時做。

後續若要做個人資料與計分，再重新確認架構是否足夠。下面保留先前的系統預定，供之後對照，不納入第一階段開發。

---

## 7. 後續階段預定架構

以下是先前討論過的較完整系統，**第一階段與第二階段都不實作點數與提交**。

### 7.1 預定原則

- 不自行架設後端伺服器
- 不使用 Kubernetes、VM 或 Cloud Run
- 不建立獨立資料庫
- 暫不使用 Firebase Authentication
- 以 Google Sheets 作為主要資料來源及管理介面
- 採用純前端靜態網站
- 使用 Google Apps Script 處理資料寫入及自動化邏輯

### 7.2 預定元件

| 元件 | 技術選型 | 主要用途 |
|---|---|---|
| Frontend | HTML、CSS、JavaScript | 玩家操作介面 |
| Web Hosting | GitHub Pages | 靜態網站託管 |
| 公開資料 | Google Sheets `BR2027-Public` | 已發布任務、公告、公開設定 |
| 正式資料 | Google Sheets `BR2027-Private` | 玩家、提交、點數、審核 |
| File Storage | Google Drive | 任務照片儲存 |
| Serverless Backend | Google Apps Script | 資料寫入、照片上傳、計分及自動化 |
| Player Identification | 第二階段改為 LINE Login；舊案 Player ID 不再作為第二階段方案 | 個人頁面及資料讀取 |

### 7.3 預定資料流

1. 公開查詢：前端讀取公開試算表，顯示已發布任務與公告。
2. 個人查詢：舊案是輸入 Player ID；第二階段改為 LINE 登入後再讀會員資料。
3. 任務提交：前端把文字與照片送到 Apps Script。
4. 照片上傳：Apps Script 存到 Google Drive。
5. 審核及計分：自動任務由系統入帳；人工任務由主持人在 Sheets 審核後入帳。

這些流程都要等第一階段完成、且主持人決定進入下一階段後，再重新確認。

---

## 8. 相關文件

- 第一階段範圍：[phase-1.md](phase-1.md)
- 第二階段範圍：[phase-2.md](phase-2.md)
- 故事正文：[story.md](story.md)
- 前端頁面：[frontend.md](frontend.md)
- 視覺與捲動演出：[visual.md](visual.md)
- 決策紀錄：[decisions.md](decisions.md)
- 里程碑：[milestones.md](milestones.md)
- 後續設定：[config.md](config.md)
- 後續資料模型：[sheets-schema.md](sheets-schema.md)
- 後續 API：[api.md](api.md)
- 後續儲存：[storage.md](storage.md)
- 後續計分：[scoring.md](scoring.md)
- 後續錯誤處理：[errors.md](errors.md)
- 後續維運：[RUNBOOK.md](RUNBOOK.md)
