# 系統架構

| 項目 | 內容 |
|---|---|
| 系統 | 2027 大逃殺｜第二屆生存計畫 |
| 文件性質 | 設計說明，非正式上線文件 |
| 狀態 | 第一版試作已建立 |
| 最後更新 | 2026-12-30 |

第一版試作網站已放在 `frontend/`。試算表、Apps Script 與 Drive 仍未建立。

第一階段產品範圍見 [phase-1.md](phase-1.md)。待確認事項見 [decisions.md](decisions.md)。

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
└── frontend/
    ├── index.html
    ├── css/app.css
    ├── js/story.js
    └── assets/
        ├── bg-fireworks.jpg
        ├── bg-ruins.jpg
        └── bg-battle.jpg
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

## 5. 第一階段與後續階段的關係

開場白已寫明：接下來一年每月會有新委託，參與和選擇可能成為未來籌碼。  
點數、資產、登入、網站提交，都等後續階段再決定何時做。

後續若要做個人資料與計分，再重新確認架構是否足夠。下面保留先前的系統預定，供之後對照，不納入第一階段開發。

---

## 6. 後續階段預定架構

以下是先前討論過的較完整系統，**第一階段不實作**。

### 6.1 預定原則

- 不自行架設後端伺服器
- 不使用 Kubernetes、VM 或 Cloud Run
- 不建立獨立資料庫
- 暫不使用 Firebase Authentication
- 以 Google Sheets 作為主要資料來源及管理介面
- 採用純前端靜態網站
- 使用 Google Apps Script 處理資料寫入及自動化邏輯

### 6.2 預定元件

| 元件 | 技術選型 | 主要用途 |
|---|---|---|
| Frontend | HTML、CSS、JavaScript | 玩家操作介面 |
| Web Hosting | GitHub Pages | 靜態網站託管 |
| 公開資料 | Google Sheets `BR2027-Public` | 已發布任務、公告、公開設定 |
| 正式資料 | Google Sheets `BR2027-Private` | 玩家、提交、點數、審核 |
| File Storage | Google Drive | 任務照片儲存 |
| Serverless Backend | Google Apps Script | 資料寫入、照片上傳、計分及自動化 |
| Player Identification | 玩家專屬識別碼 | 個人頁面及資料讀取 |

### 6.3 預定資料流

1. 公開查詢：前端讀取公開試算表，顯示已發布任務與公告。
2. 個人查詢：玩家輸入 Player ID，由 Apps Script 回傳該玩家資料。
3. 任務提交：前端把文字與照片送到 Apps Script。
4. 照片上傳：Apps Script 存到 Google Drive。
5. 審核及計分：自動任務由系統入帳；人工任務由主持人在 Sheets 審核後入帳。

這些流程都要等第一階段完成、且主持人決定進入下一階段後，再重新確認。

---

## 7. 相關文件

- 第一階段範圍：[phase-1.md](phase-1.md)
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
