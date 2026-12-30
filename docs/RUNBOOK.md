# 2027 大逃殺｜玩家資產與任務管理系統 Runbook

> **後續階段文件。** 第一階段只做公開故事主頁，不使用本手冊的試算表、審核與計分步驟。見 [phase-1.md](phase-1.md)。

| 項目 | 內容 |
|---|---|
| 系統 | 2027 大逃殺 V1.0 |
| 文件用途 | 部署、日常維運、審核計分、異常處理 |
| 適用對象 | 主持人、協助維運者 |
| 時區 | `Asia/Taipei` |
| 狀態 | 後續階段設計基準，系統尚未上線 |
| 最後更新 | 2026-12-30 |

本文件是操作手冊。架構、欄位、API 與待確認事項以 `docs/` 其他規格為準，入口見 [README.md](README.md)。系統尚未建置完成前，文中的網址、ID、選單名稱先以預留欄位記錄，上線後補齊。

---

## 0. 緊急快速處理

### 0.1 先做這五件事

1. 確認玩家回報的是「全站都不能用」還是「單一玩家 / 單一任務」。
2. 打開私人試算表，確認 `Settings.site_enabled`。
3. 打開 [Apps Script 執行紀錄](https://script.google.com/home/executions)，查看最近失敗。
4. 打開 GitHub Pages 網站，用測試 Player ID 走一次登入與任務列表。
5. 若正在重複入帳或資料錯亂，立刻把 `site_enabled` 改成 `false`，停止新提交。

### 0.2 常見狀況

| 狀況 | 玩家看到什麼 | 先檢查 | 立即動作 |
|---|---|---|---|
| 全站打不開 | GitHub Pages 空白或 404 | Repo Pages 設定、最近一次 push | 確認 `frontend/` 已發布 |
| 任務列表空白 | 網站開得了，沒有任務 | 公開試算表權限、`PublicMissions`、同步是否成功 | 手動執行「同步公開任務」 |
| 識別碼無效 | 無法進入個人頁 | `Players.player_id`、`status` | 確認玩家未停用、ID 無空白 |
| 無法提交 | 按鈕失敗或系統忙碌 | Apps Script 部署版本、執行紀錄、Lock 逾時 | 確認使用最新 `/exec`；必要時請玩家稍後重試 |
| 照片上傳失敗 | 提示檔案太大或格式錯誤 | 檔案格式、壓縮後大小、Drive 權限 | 請玩家改傳 JPG，並確認未超過上限 |
| 點數沒增加 | 任務顯示完成但點數不變 | `Submissions.status`、`score_tx_id`、`Transactions` | 先核對流水，再決定補跑入帳或重算 |
| 點數重複增加 | 同一任務出現兩筆獎勵 | `Transactions.idempotency_key` | 立刻關閉提交，新增沖銷列，禁止直接刪流水 |
| 照片外流疑慮 | 非主持人能打開 Drive 檔 | 資料夾與檔案共用設定 | 立刻改回私人，清查共用連結 |

### 0.3 緊急關閉提交

1. 打開私人試算表 `Settings`。
2. 將 `site_enabled` 設為 `false`。
3. 用測試帳號確認提交會被拒絕。
4. 在群組公告：「系統暫停提交，查詢仍可使用 / 全站暫停」。
5. 修復並完成第 12 節核對後，再改回 `true`。

關閉提交期間，不要直接改 `Balances` 數字。

---

## 1. 系統範圍與原則

### 1.1 系統做什麼

- 玩家用 Player ID 查看自己的資產與任務。
- 玩家提交任務說明與照片。
- 系統或主持人完成計分。
- 主持人用 Google Sheets 管理玩家、任務、審核與點數。

### 1.2 系統不做什麼

- 不自架後端伺服器。
- 不使用 Kubernetes、VM、Cloud Run。
- 不建立獨立資料庫。
- V1 不使用 Firebase Authentication。
- V1 不做管理後台、公開排行榜、玩家互看資產。

### 1.3 資料權威

1. `Transactions` 是點數正式來源。
2. `Balances` 是重算後的快照。
3. 前端畫面只供閱讀，不能作為入帳依據。
4. 發現不一致時，以流水重算，不手改餘額。

### 1.4 元件

| 元件 | 位置 | 用途 |
|---|---|---|
| 前端網站 | GitHub Pages | 玩家操作介面 |
| 公開試算表 | Google Sheets `BR2027-Public` | 已發布任務、公告、公開設定 |
| 私人試算表 | Google Sheets `BR2027-Private` | 玩家、提交、點數、審核 |
| 照片 | Google Drive `BR2027/` | 任務照片，預設不公開 |
| 寫入與計分 | Google Apps Script | 驗證、上傳、入帳、同步 |
| 程式碼 | GitHub repo `battle-royale-2027` | 前端與文件版本管理 |

---

## 2. 資產清單

上線後把實際值填進本表。空白代表尚未建立。

| 資產 | 值 | 誰能存取 |
|---|---|---|
| GitHub repo | `dryada98551/battle-royale-2027` | 主持人 |
| GitHub Pages URL | `https://dryada98551.github.io/battle-royale-2027/` | 公開 |
| 前端設定檔 | `frontend/js/config.js` | 公開，僅含公開 ID |
| 私人試算表名稱 / ID | `BR2027-Private` / | 主持人、Apps Script |
| 公開試算表名稱 / ID | `BR2027-Public` / | 知道連結者可檢視 |
| Apps Script 專案 | | 主持人 |
| Apps Script `/exec` URL | | 公開，可被呼叫 |
| Drive 根資料夾 | `BR2027/` / | 主持人 |
| 主持人 Google 帳號 | | 主持人 |
| 測試 Player ID | | 主持人 |
| 玩家聯絡管道 | | 主持人 |

禁止事項：

- 不要把 GitHub Token、Google 憑證、私人試算表編輯權放進前端或公開 repo。
- 不要把私人試算表改成「知道連結即可檢視」。
- 不要把 Drive 照片資料夾改成公開。
- 不要把 Player ID 貼到公開試算表或公開網頁。

---

## 3. 角色與權限

| 角色 | 可以做 | 不可以做 |
|---|---|---|
| 玩家 | 用自己的 Player ID 查資產、看已公開任務、提交任務 | 查看管理表、改點數、看他人照片 |
| 主持人 | 管理 Sheets、審核、調點、同步、關閉提交 | 把正式點數改在前端或只改 `Balances` |
| Apps Script | 以主持人帳號讀寫私人表、寫入 Drive、同步公開表 | 對玩家暴露私人表 |

V1 採朋友間信任機制。知道他人 Player ID 的人，仍可能查到對方資料。正常介面不得主動顯示其他玩家資產。

---

## 4. 首次建置

系統尚未建立時，依下列順序做。任一雲端權限步驟失敗，先停在該步，不要繼續開發後續功能。

### 4.1 建立 Google 資產

負責人：主持人 Google 帳號。

1. 建立私人試算表 `BR2027-Private`。
2. 建立工作表：`Players`、`Missions`、`Submissions`、`Transactions`、`Balances`、`Settings`、`AuditLog`。
3. 建立公開試算表 `BR2027-Public`。
4. 建立工作表：`PublicMissions`、`PublicSettings`、`PublicNotices`。
5. 公開試算表權限設為「知道連結的任何人可檢視」。
6. 私人試算表維持私人，只分享給必要的主持人。
7. 建立 Drive 資料夾 `BR2027/missions` 與 `BR2027/rejected`。
8. 確認 Drive 資料夾不是公開共用。
9. 把兩個試算表 ID、Drive 資料夾 ID 填入第 2 節。

`Settings` 至少先放入：

| key | 建議初始值 |
|---|---|
| `event_name` | `2027 大逃殺` |
| `timezone` | `Asia/Taipei` |
| `photo_max_bytes` | `1572864` |
| `photo_allowed_types` | `image/jpeg,image/png,image/webp` |
| `public_sheet_id` | 公開試算表 ID |
| `drive_root_folder_id` | Drive 根資料夾 ID |
| `site_enabled` | `false` |
| `leaderboard_enabled` | `false` |

首次建置完成前保持 `site_enabled = false`。

### 4.2 建立 Apps Script

1. 從私人試算表開啟 Apps Script，或建立獨立專案後綁定該試算表。
2. 貼上或用 `clasp` 部署 `gas/` 程式。
3. 確認指令碼可讀寫私人試算表、公開試算表與 Drive 資料夾。
4. 第一次執行時完成授權。
5. 部署為網頁應用程式：
   - 執行身分：我
   - 存取權：任何人
6. 複製 `/exec` URL，不要使用 `/dev`。
7. 用無痕視窗開啟 `/exec`，確認不是要求登入的頁面。

若「任何人」無法選取，代表帳號或 Workspace 政策不允許匿名 Web App。先解決部署權限，再繼續。

修改 Apps Script 後，必須到「管理部署作業」更新版本。只按儲存不會更新線上 `/exec`。

### 4.3 建立 GitHub Pages

1. 確認 repo 為公開。GitHub Free 的 Pages 需要公開儲存庫。
2. 將前端放到 `frontend/`。
3. 在 `frontend/js/config.js` 填入：
   - 公開試算表 ID
   - Apps Script `/exec` URL
4. 開啟 GitHub Pages，來源使用 GitHub Actions。workflow 只發布 `frontend/`。
5. 用手機與電腦打開 `https://dryada98551.github.io/battle-royale-2027/`。

`config.js` 只能放公開識別碼。

### 4.4 建立測試資料

1. 在 `Players` 新增至少 2 名測試玩家，狀態 `active`。
2. 產生高熵 Player ID，不要用 `P01`、`1234` 這類可猜測值。
3. 新增 1 個自動計分任務、1 個人工審核任務。
4. 任務先保持未公開，直到 M0 與功能驗收通過。

---

## 5. M0 可行性驗證

正式對玩家開放前，必須全部通過。這是上線門檻。

| 編號 | 驗證項目 | 作法 | 通過標準 |
|---|---|---|---|
| M0-1 | 公開試算表讀取 | 在 Pages 讀取公開任務 | 無痕視窗可看到測試任務 |
| M0-2 | Apps Script 呼叫 | Pages 呼叫 `health` 或等價探測 | 回傳 JSON，瀏覽器無 CORS 錯誤 |
| M0-3 | 跨網域 POST | 從 Pages 送出測試提交 | 使用 `text/plain`，沒有 OPTIONS 預檢失敗 |
| M0-4 | 匿名存取 | 無痕視窗、未登入 Google | 仍可查詢與提交 |
| M0-5 | 多 Google 帳號手機 | 手機同時登入多個 Google 帳號 | 呼叫不會被改寫到無法使用的帳號路徑 |
| M0-6 | 照片上傳 | 用手機上傳一張任務照片 | Drive 出現檔案，`Submissions` 有 file ID |
| M0-7 | 私人資料隔離 | 無痕視窗打開私人試算表與照片連結 | 無法讀取 |
| M0-8 | 部署權限 | 主持人帳號部署「任何人」Web App | `/exec` 可供匿名呼叫 |

M0 失敗時的處理：

| 失敗現象 | 可能原因 | 處理 |
|---|---|---|
| 瀏覽器出現 CORS / OPTIONS 錯誤 | 前端送了 `application/json` 或自訂標頭 | 改回 `POST` + `text/plain` + `redirect: 'follow'` |
| 回傳 HTML 登入頁 | Web App 不是「任何人」 | 重新部署並選任何人 |
| 手機網址變成 `/u/4/` | 請求帶了 Google Cookie | 前端改 `credentials: 'omit'` |
| 讀不到公開表 | 公開表未開放檢視，或工作表名稱不符 | 檢查共用權限與工作表名稱 |
| 照片寫入失敗 | 未授權 Drive、資料夾 ID 錯誤、檔案過大 | 重新授權、核對 ID、先壓縮再傳 |
| 無法選「任何人」 | Workspace 管理員限制 | 改用可部署帳號，或請管理員開放 |

M0 未全部通過前，不得把正式 Player ID 發給玩家。

---

## 6. 發布與更新

### 6.1 更新前端

1. 在本機確認頁面可開啟。
2. 確認 `config.js` 沒有誤填私人 ID 或密鑰。
3. Push 到 GitHub。
4. 等待 Pages 部署完成。
5. 用無痕視窗重開網站，避免舊快取。
6. 用測試 Player ID 走一次：登入、資產、任務列表、任務詳情。

### 6.2 更新 Apps Script

1. 更新程式。
2. 儲存。
3. 「部署」→「管理部署作業」→ 編輯現有部署 → 新版本。
4. 確認 `/exec` URL 沒有改變。若 URL 改變，同步更新 `config.js` 並重新發布前端。
5. 查看執行紀錄，用測試提交驗證。

### 6.3 更新後必做檢查

- [ ] Pages 可開啟
- [ ] 公開任務可讀取
- [ ] 測試 Player ID 可進入
- [ ] 錯誤 Player ID 會被拒絕
- [ ] 測試任務可提交
- [ ] 照片可上傳到私人 Drive
- [ ] 點數只增加一次
- [ ] `site_enabled` 狀態符合預期

---

## 7. 主持人日常作業

### 7.1 每日

1. 查看 `Submissions` 中 `status = pending` 的列。
2. 依 `photo_file_id` 打開 Drive 照片。
3. 核准或退件。
4. 確認核准列已寫入 `score_tx_id`。
5. 抽查 1 至 2 名玩家的 `Balances` 與 `Transactions` 是否一致。
6. 查看 Apps Script 是否有失敗執行。

### 7.2 每週

1. 執行「重算全部餘額」。
2. 核對每位玩家：
   - `available_points = earned_points - spent_points`
   - `earned_points` 等於正向流水合計
   - `spent_points` 等於負向流水絕對值合計
3. 查看 `AuditLog` 是否有同步失敗、上傳失敗、重複提交。
4. 確認 Drive 與試算表仍為私人。
5. 備份私人試算表：檔案 → 下載 → `.xlsx`，或建立副本並標日期。

### 7.3 每月發布任務

1. 在私人表 `Missions` 新增任務，先設 `visibility = draft`。
2. 填寫名稱、說明、完成條件、獎勵、開始與截止時間、公開時間。
3. 選擇計分模式：
   - `auto`：格式正確即入帳
   - `manual`：主持人核准後入帳
4. 設定是否必須照片、是否必須文字、退件後可否重送。
5. 自己先用測試帳號預覽文案與時間。
6. 將 `visibility` 改為 `scheduled` 或 `published`。
7. 執行「同步公開任務」，或等待自動同步。
8. 打開公開試算表與玩家網站，確認任務已出現。
9. 公告本月任務已發布。

任務時間一律使用 `Asia/Taipei`。截止後系統應拒絕新提交。

### 7.4 每月結束

1. 確認逾期任務已關閉。
2. 處理完所有 `pending`。
3. 全量重算餘額。
4. 匯出當月 `Transactions`、`Submissions`、`Balances` 備份。
5. 記錄本月人工調點原因。

---

## 8. 玩家管理

### 8.1 新增玩家

1. 在 `Players` 新增一列。
2. 填寫 `player_code`、`display_name`、`status = active`。
3. 執行「產生 Player ID」，或貼上預先產生的高熵 ID。
4. 確認 `player_id` 未重複。
5. 在 `Balances` 建立對應列，初始點數為 0；若系統會自動建立，則執行一次重算確認。
6. 用私下管道把 Player ID 交給該玩家。
7. 請玩家登入一次，確認看得到自己的名稱與 0 點。

不要把完整 Player ID 清單貼到公開群組。

### 8.2 停用玩家

1. 將 `Players.status` 改為 `inactive`。
2. 保留歷史提交與流水，不刪除。
3. 用該 Player ID 測試，確認無法再進入或提交。

### 8.3 玩家遺失識別碼

1. 核對玩家身分，至少確認名稱與代號。
2. 從 `Players` 查出原 Player ID，私下重送。
3. 若懷疑 ID 外流，產生新 ID，舊 ID 作廢，並在 `note` 記錄時間與原因。

---

## 9. 任務審核與計分

### 9.1 自動計分任務

玩家提交成功且通過格式檢查後，系統應：

1. 寫入 `Submissions`，狀態 `auto_approved`。
2. 寫入 `Transactions`，`tx_type = mission_reward`。
3. 寫入冪等鍵 `mission_reward:{player_id}:{mission_id}`。
4. 回寫 `score_tx_id`。
5. 重算該玩家 `Balances`。

主持人抽查：同一玩家同一任務只能有一筆獎勵流水。

### 9.2 人工審核任務

1. 篩選 `Submissions.status = pending`。
2. 核對玩家、任務、提交時間、文字說明。
3. 用 `photo_file_id` 開啟照片：

```text
https://drive.google.com/file/d/{photo_file_id}/view
```

4. 符合條件：將 `status` 改為 `approved`，必要時填 `reviewer_note`。
5. 不符合條件：將 `status` 改為 `rejected`，寫明原因。
6. 等待觸發器完成，或手動執行審核入帳。
7. 確認：
   - 核准列有 `score_tx_id`
   - `Transactions` 新增一筆對應獎勵
   - 玩家 `available_points` 已更新
   - 退件列沒有新增獎勵

審核時不要手動在 `Balances` 加點。

### 9.3 退件後重送

- 若任務 `allow_resubmit = true`，玩家可再次提交，`attempt_no` 加 1。
- 若為 `false`，該任務對此玩家結束，不再接受提交。
- 舊提交列保留，不覆蓋歷史。

### 9.4 任務狀態對照

| 狀態 | 意義 | 主持人動作 |
|---|---|---|
| `pending` | 待審核 | 看照片與說明後核准或退件 |
| `approved` | 人工核准 | 確認已入帳 |
| `auto_approved` | 自動通過 | 抽查是否重複入帳 |
| `rejected` | 未通過 | 確認未入帳；必要時通知玩家 |

---

## 10. 點數調整、重算與核對

### 10.1 人工加點或扣點

1. 在 `Transactions` 新增一列。
2. 填寫：
   - `player_id`
   - `amount`：加點為正數，扣點為負數
   - `tx_type = manual_adjust`
   - `reason`：寫清楚原因
   - `created_by`：主持人
   - `idempotency_key`：使用新的唯一值，例如 `manual:{timestamp}:{player_id}`
3. 執行「重算全部餘額」。
4. 核對該玩家 `Balances`。
5. 在 `AuditLog` 確認有紀錄。

禁止直接修改 `Balances.available_points`。

### 10.2 沖銷錯誤入帳

1. 找到錯誤的原始 `tx_id`。
2. 新增一筆 `tx_type = reversal`，金額為原金額的相反數。
3. `reason` 寫明沖銷哪一筆、為什麼。
4. 重算餘額。
5. 保留原流水，不刪除、不改金額。

### 10.3 全量重算

適用時機：每週核對、人工調點後、懷疑餘額不一致、修復事故後。

1. 暫停提交：`site_enabled = false`。若只是例行核對且無人提交，可不停站，但事故處理必須停。
2. 執行「重算全部餘額」。
3. 逐列檢查 `Balances`。
4. 抽查至少 3 名玩家的流水加總。
5. 恢復 `site_enabled`。

### 10.4 核對公式

對每位玩家：

- `earned_points` = 所有 `amount > 0` 的合計
- `spent_points` = 所有 `amount < 0` 的絕對值合計
- `available_points` = `earned_points - spent_points`

同一 `idempotency_key` 不得出現兩次。  
同一玩家同一任務的 `mission_reward` 最多一筆有效獎勵；若曾誤發，必須有對應沖銷。

---

## 11. 照片作業

### 11.1 正常存放

```text
BR2027/
├── missions/
│   └── {mission_id}/
│       └── {player_code}_{submission_id}.jpg
└── rejected/
```

### 11.2 主持人查看照片

1. 在 `Submissions` 找到 `photo_file_id`。
2. 用已登入的主持人 Google 帳號開啟 Drive 連結。
3. 審核完成後，不要把連結轉貼到公開群組。

### 11.3 上傳失敗

1. 請玩家確認檔案是 JPG / PNG / WebP。
2. 請玩家改傳較小照片，或重新從網站提交，讓前端壓縮。
3. 若 Drive 已有檔案但 `Submissions` 沒有列，到 `BR2027/rejected` 或 `AuditLog` 查找孤立檔。
4. 孤立檔不要直接當成有效提交；確認後再決定補登或刪除。

### 11.4 權限檢查

每月至少一次：

- [ ] 根資料夾未公開
- [ ] 任務子資料夾未公開
- [ ] 隨機抽 3 個檔案，無痕視窗無法開啟
- [ ] 主持人帳號可以開啟

---

## 12. 異常處理

### 12.1 網站無法開啟

1. 打開 GitHub repo 的 Pages 設定與最近部署。
2. 確認最近一次 push 成功。
3. 確認網址正確。
4. 若只有部分人打不開，請對方改用無痕視窗或換網路。
5. 修復後用測試帳號重走主流程。

### 12.2 看得到網站，但沒有任務

1. 檢查公開試算表是否仍為「知道連結可檢視」。
2. 檢查 `PublicMissions` 是否有資料。
3. 檢查私人表任務是否已到 `publish_at`，且 `visibility = published`。
4. 執行「同步公開任務」。
5. 重新整理玩家網站。

### 12.3 玩家無法登入

1. 請玩家重貼 Player ID，排除空白與全形字元。
2. 在 `Players` 搜尋該 ID。
3. 確認 `status = active`。
4. 用同一 ID 由主持人測試。
5. 若主持人可登入、玩家不可，請玩家換瀏覽器或關閉無痕限制後再試。

### 12.4 提交失敗

1. 查看 Apps Script 執行紀錄。
2. 對照錯誤碼：

| 錯誤碼 | 意義 | 處理 |
|---|---|---|
| `INVALID_PLAYER` | 識別碼無效 | 核對 `Players` |
| `MISSION_NOT_OPEN` | 未開始或已截止 | 核對任務時間與公開狀態 |
| `NEED_PHOTO` | 缺少照片 | 請玩家補傳 |
| `FILE_TYPE` | 格式不符 | 請改傳 JPG / PNG / WebP |
| `FILE_TOO_LARGE` | 檔案太大 | 請壓縮或重拍 |
| `DUPLICATE_SUBMISSION` | 已提交過 | 查看既有提交，不要再手動加一列 |
| `BUSY` | 系統忙碌 | 稍後重試；若持續發生，檢查是否有卡住的執行 |
| `SITE_DISABLED` | 暫停提交 | 確認是否為計畫性關閉 |

3. 若執行紀錄顯示授權錯誤，重新授權 Apps Script。
4. 若顯示找不到試算表或資料夾，核對 `Settings` 內的 ID。

### 12.5 審核後沒有入帳

1. 確認 `Submissions.status` 已是 `approved`。
2. 查看 `score_tx_id` 是否空白。
3. 查看 Apps Script 觸發器是否存在、最近是否失敗。
4. 搜尋 `Transactions.idempotency_key = mission_reward:{player_id}:{mission_id}`。
5. 若流水已存在，只補 `score_tx_id` 並重算餘額。
6. 若流水不存在，手動執行審核入帳，不要直接改餘額。
7. 再次確認沒有第二筆相同冪等鍵。

### 12.6 重複入帳

1. 立刻設 `site_enabled = false`。
2. 找出重複的 `idempotency_key` 或同一任務的多筆 `mission_reward`。
3. 保留最早一筆正確流水。
4. 對多出來的流水做沖銷。
5. 全量重算。
6. 檢查觸發器是否被重複安裝。
7. 用測試任務重跑一次核准，確認只入帳一次。
8. 恢復提交。

### 12.7 餘額與流水不一致

1. 停止提交。
2. 不要手改 `Balances`。
3. 執行全量重算。
4. 若重算後仍不一致，匯出 `Transactions` 與 `Balances`，逐筆加總。
5. 找出缺漏或重複流水後，用補登或沖銷修正。
6. 再重算一次。

### 12.8 懷疑資料外洩

1. 立刻檢查私人試算表、公開試算表、Drive 的共用設定。
2. 公開試算表只應包含任務與公告。
3. 若 Player ID 或點數曾出現在公開表，先改回私人，再評估是否重發 Player ID。
4. 若照片被公開，立刻取消共用，並更換必要連結。
5. 記錄時間、暴露範圍、已採取措施。

---

## 13. 備份與還原

### 13.1 備份頻率

| 對象 | 頻率 | 方式 |
|---|---|---|
| 私人試算表 | 每週，以及每月任務結束後 | 下載 `.xlsx` 或建立日期副本 |
| 公開試算表 | 每次大量改任務後 | 下載或建立副本 |
| Apps Script | 每次更新前 | 保留 Git 版本或專案版本 |
| 前端 | 每次更新 | Git commit |
| Drive 照片 | 每月 | 確認資料夾完整；必要時下載該月任務資料夾 |

備份檔放在主持人私人位置，不放進公開 GitHub repo。

### 13.2 還原原則

1. 先停止提交。
2. 先還原私人試算表，再處理公開表。
3. 還原後執行全量重算。
4. 抽查玩家資產、待審提交、照片 file ID。
5. 確認無誤後再恢復提交。

不要用公開試算表覆蓋私人試算表。

---

## 14. 上線與開放檢查表

對玩家發出正式 Player ID 前，逐項勾選。

### 14.1 建置

- [ ] 私人試算表已建立且未公開
- [ ] 公開試算表只含可公開資料
- [ ] Drive 資料夾已建立且未公開
- [ ] Apps Script 已部署為「執行身分：我 / 存取權：任何人」
- [ ] GitHub Pages 可開啟
- [ ] `config.js` 無密鑰、無私人試算表 ID

### 14.2 M0

- [ ] M0-1 至 M0-8 全部通過

### 14.3 功能

- [ ] 正確 Player ID 可進入個人頁
- [ ] 錯誤 Player ID 被拒絕
- [ ] 畫面不顯示其他玩家點數
- [ ] 未公開任務不會出現
- [ ] 截止後不能提交
- [ ] 自動計分任務只入帳一次
- [ ] 人工審核任務先進入 `pending`
- [ ] 核准後入帳，退件後不加點
- [ ] 照片可上傳，匿名無法開啟
- [ ] 重算後餘額與流水一致

### 14.4 維運準備

- [ ] 第 2 節資產清單已填完
- [ ] 測試 Player ID 與正式 Player ID 已分開
- [ ] 主持人會操作審核、調點、重算、關閉提交
- [ ] 已完成一次試算表備份
- [ ] `site_enabled` 在正式開放時改為 `true`

---

## 15. 對玩家的最短說明

可直接轉貼：

```text
請用主持人私下提供的 Player ID 進入活動網站。
進入後可查看自己的點數與本月任務。
完成任務後依頁面指示提交說明或照片。
請勿把 Player ID 轉給其他人。
若無法登入或提交失敗，請截圖錯誤畫面並聯絡主持人。
```

---

## 16. 文件維護

以下情況要更新本 Runbook：

- Pages URL、試算表 ID、Apps Script URL、Drive 資料夾有變更
- 審核或計分流程有變更
- 新增錯誤碼或新的主持人選單
- 發生事故並改變了標準處理步驟

更新後修改文首「最後更新」日期。

相關規格：

- [文件地圖](README.md)
- [系統架構](architecture.md)
- [待確認決策](decisions.md)
- [設定基準](config.md)
- [資料模型](sheets-schema.md)
- [Apps Script API](api.md)
- [計分規則](scoring.md)
- [錯誤處理](errors.md)
