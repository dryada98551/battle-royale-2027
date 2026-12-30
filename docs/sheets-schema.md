# Google Sheets 資料模型

> **後續階段文件。** 第一階段不記錄每人點數，也不建立試算表。見 [phase-1.md](phase-1.md)。

本文件定義預定工作表與欄位。試算表尚未建立。

公開資料與主持人專用資料分離：

- `BR2027-Public`：前端可讀
- `BR2027-Private`：僅主持人與 Apps Script 可讀寫

---

## 1. 私人試算表 `BR2027-Private`

### 1.1 Players

玩家基本資料。

| 欄位 | 型別 | 必填 | 說明 |
|---|---|---|---|
| `player_id` | 文字 | 是 | 唯一識別碼，高熵亂數 |
| `player_code` | 文字 | 是 | 主持人可讀代號，例如 `P07` |
| `display_name` | 文字 | 是 | 玩家名稱 |
| `status` | 列舉 | 是 | `active` / `inactive` |
| `created_at` | 時間 | 是 | 建立時間 |
| `note` | 文字 | 否 | 主持人備註 |

規則：

- `player_id` 不可重複。
- 停用玩家改 `status`，不刪歷史列。
- `player_id` 不寫入公開試算表。

### 1.2 Missions

委託任務設定。

| 欄位 | 型別 | 必填 | 說明 |
|---|---|---|---|
| `mission_id` | 文字 | 是 | 例如 `M2027-01` |
| `title` | 文字 | 是 | 任務名稱 |
| `description` | 文字 | 是 | 任務說明 |
| `rules` | 文字 | 是 | 完成條件 |
| `reward_points` | 數字 | 是 | 完成獎勵 |
| `score_mode` | 列舉 | 是 | `auto` / `manual` |
| `require_photo` | 布林 | 是 | 是否必須上傳照片 |
| `require_text` | 布林 | 是 | 是否必須填寫說明 |
| `starts_at` | 時間 | 是 | 開始時間 |
| `ends_at` | 時間 | 是 | 截止時間 |
| `publish_at` | 時間 | 是 | 對玩家公開的時間 |
| `visibility` | 列舉 | 是 | `draft` / `scheduled` / `published` / `closed` |
| `allow_resubmit` | 布林 | 是 | 退件後是否可重送 |
| `updated_at` | 時間 | 是 | 最後修改時間 |

時間一律使用 `Asia/Taipei`。

### 1.3 Submissions

任務提交紀錄。

| 欄位 | 型別 | 必填 | 說明 |
|---|---|---|---|
| `submission_id` | 文字 | 是 | 例如 `S-20270115-0001` |
| `player_id` | 文字 | 是 | 提交玩家 |
| `mission_id` | 文字 | 是 | 對應任務 |
| `attempt_no` | 數字 | 是 | 第幾次提交 |
| `submitted_at` | 時間 | 是 | 伺服器時間 |
| `text_answer` | 文字 | 否 | 玩家說明 |
| `photo_file_id` | 文字 | 否 | Drive 檔案 ID |
| `photo_file_name` | 文字 | 否 | 檔名 |
| `status` | 列舉 | 是 | `pending` / `approved` / `rejected` / `auto_approved` |
| `reviewer_note` | 文字 | 否 | 審核意見 |
| `reviewed_at` | 時間 | 否 | 審核時間 |
| `client_request_id` | 文字 | 是 | 前端冪等鍵 |
| `score_tx_id` | 文字 | 否 | 對應入帳流水號 |

### 1.4 Transactions

點數異動正式紀錄。只新增，不改舊列金額。

| 欄位 | 型別 | 必填 | 說明 |
|---|---|---|---|
| `tx_id` | 文字 | 是 | 唯一流水號 |
| `player_id` | 文字 | 是 | 玩家 |
| `amount` | 數字 | 是 | 正數增加，負數扣除 |
| `tx_type` | 列舉 | 是 | `mission_reward` / `manual_adjust` / `spend` / `reversal` |
| `ref_type` | 文字 | 是 | `submission` / `mission` / `manual` |
| `ref_id` | 文字 | 否 | 對應提交或任務 ID |
| `idempotency_key` | 文字 | 是 | 防重複入帳鍵 |
| `reason` | 文字 | 是 | 異動原因 |
| `created_at` | 時間 | 是 | 入帳時間 |
| `created_by` | 文字 | 是 | `system` 或主持人 |

### 1.5 Balances

玩家點數餘額快照。由流水重算，不作為人工直接修改的入口。

| 欄位 | 型別 | 必填 | 說明 |
|---|---|---|---|
| `player_id` | 文字 | 是 | 玩家 |
| `available_points` | 數字 | 是 | 目前可用點數 |
| `earned_points` | 數字 | 是 | 累積獲得點數 |
| `spent_points` | 數字 | 是 | 已消耗點數 |
| `completed_missions` | 數字 | 是 | 已完成任務數量 |
| `pending_missions` | 數字 | 是 | 待完成或待審核任務數量 |
| `last_tx_id` | 文字 | 否 | 最後一筆流水 |
| `recalculated_at` | 時間 | 是 | 最近重算時間 |

### 1.6 Settings

全域系統設定。鍵值見 [config.md](config.md)。

| 欄位 | 型別 | 說明 |
|---|---|---|
| `key` | 文字 | 設定名稱 |
| `value` | 文字 | 設定值 |
| `note` | 文字 | 說明 |

### 1.7 AuditLog

建議新增，方便一年活動期間追查異常。

| 欄位 | 型別 | 說明 |
|---|---|---|
| `logged_at` | 時間 | 時間 |
| `actor` | 文字 | `system` 或主持人 |
| `action` | 文字 | 例如 `review_approve`、`recalculate`、`sync_public` |
| `target_type` | 文字 | `player` / `mission` / `submission` / `tx` |
| `target_id` | 文字 | 對象 ID |
| `detail` | 文字 | 摘要 |
| `result` | 文字 | `ok` / `error` |

---

## 2. 公開試算表 `BR2027-Public`

權限預定為「知道連結的任何人可檢視」。只放可公開內容。

### 2.1 PublicMissions

由私人 `Missions` 同步而來。只包含已到 `publish_at` 且 `visibility = published` 的任務。

| 欄位 | 說明 |
|---|---|
| `mission_id` | 任務編號 |
| `title` | 任務名稱 |
| `description` | 任務說明 |
| `rules` | 完成條件 |
| `reward_points` | 任務獎勵 |
| `require_photo` | 是否需要照片 |
| `require_text` | 是否需要文字 |
| `starts_at` | 開始時間 |
| `ends_at` | 截止時間 |
| `score_mode` | 可公開的計分模式說明 |
| `updated_at` | 最後同步時間 |

不同步：審核內部欄位、未公開任務、草稿。

### 2.2 PublicSettings

| 欄位 | 說明 |
|---|---|
| `key` | 設定名稱 |
| `value` | 設定值 |

### 2.3 PublicNotices

| 欄位 | 說明 |
|---|---|
| `notice_id` | 公告編號 |
| `title` | 標題 |
| `body` | 內容 |
| `publish_at` | 公開時間 |
| `visible` | 是否顯示 |

---

## 3. 公開表禁止出現的資料

- `player_id`
- 任何玩家點數
- 提交文字與照片 file ID
- 審核備註
- 主持人內部 note
- Drive 管理資訊

---

## 4. 同步關係

```mermaid
flowchart LR
  Missions[Private.Missions]
  Settings[Private.Settings]
  Sync[Apps Script 同步]
  PublicMissions[Public.PublicMissions]
  PublicSettings[Public.PublicSettings]

  Missions --> Sync
  Settings --> Sync
  Sync --> PublicMissions
  Sync --> PublicSettings
```

同步條件：

- `visibility = published`
- 目前時間已到 `publish_at`
- 目前時間未過且未手動關閉時，任務仍可顯示；截止後可留在列表但標示已截止，或改 `closed` 後移出可提交狀態

實際顯示策略可在前端文件再細分，但公開表不得提前洩漏未到 `publish_at` 的任務。
