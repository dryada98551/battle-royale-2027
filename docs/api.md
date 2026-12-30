# Apps Script API 與自動化

> **後續階段文件。** 第一階段主頁不呼叫 Apps Script，也不設定登入。見 [phase-1.md](phase-1.md)。

本文件描述預定的 Apps Script 介面。程式尚未建立。

部署設定見 [config.md](config.md)。錯誤碼見 [errors.md](errors.md)。

---

## 1. 呼叫約定

- 前端只呼叫已部署的 `/exec` URL。
- 寫入使用 `POST`。
- `Content-Type` 使用 `text/plain`，避免 CORS 預檢。
- `redirect` 使用 `follow`。
- `credentials` 使用 `omit`。
- 請求與回應都是 JSON 字串。
- 時間以 Apps Script 伺服器時間為準。

統一回應：

```json
{
  "ok": true,
  "code": "OK",
  "data": {},
  "server_time": "2027-01-15T21:04:11+08:00"
}
```

失敗時 `ok` 為 `false`，並回傳穩定錯誤碼。

請求共同欄位：

| 欄位 | 說明 |
|---|---|
| `action` | 動作名稱 |
| `player_id` | 除 `health` 外，個人相關動作必填 |
| `client_request_id` | 寫入動作必填 |

禁止使用 Apps Script 保留參數名 `c`、`sid`。

---

## 2. 前端可呼叫動作

| action | 用途 | 主要檢查 |
|---|---|---|
| `health` | 部署探測 | 無 |
| `getPlayerHome` | 個人資產、任務狀態、點數紀錄 | Player ID 存在且 `active` |
| `getMissionDetail` | 單一任務與自己的提交狀態 | 任務已公開 |
| `submitMission` | 提交文字與照片 | 任務開放、格式正確、未重複完成 |

V1 不提供列出全部玩家、列出全部點數、讀取他人提交的動作。

### 2.1 `health`

用途：M0 驗證與維運探測。

成功時回傳系統名稱、伺服器時間、`site_enabled`。不回傳私人 ID 清單。

### 2.2 `getPlayerHome`

請求：

```json
{
  "action": "getPlayerHome",
  "player_id": "K7M2-9QPL-4XWH"
}
```

成功時 `data` 預定包含：

- 玩家名稱及代號
- 目前可用點數
- 累積獲得點數
- 已消耗點數
- 點數異動紀錄
- 已完成任務數量
- 待完成任務數量
- 已公開任務及該玩家自己的狀態

只回傳這位玩家的資料。

### 2.3 `getMissionDetail`

請求需包含 `player_id` 與 `mission_id`。

成功時回傳任務說明、時間、獎勵、完成條件、自己的提交狀態與審核結果。  
不回傳其他玩家的提交。

### 2.4 `submitMission`

請求欄位：

| 欄位 | 說明 |
|---|---|
| `player_id` | 玩家 |
| `mission_id` | 任務 |
| `text_answer` | 文字說明 |
| `photo_base64` | 照片內容，可為空，視任務是否要求照片 |
| `photo_mime` | MIME |
| `photo_name` | 原始檔名 |
| `client_request_id` | 冪等鍵 |

處理順序見第 4 節。

---

## 3. 主持人自動化

V1 不做管理後台。主持人操作 Sheets，Apps Script 負責同步與入帳。

| 觸發 | 預定行為 |
|---|---|
| 時間觸發，每 15 分鐘 | 同步公開任務、關閉逾期任務 |
| `Submissions.status` 改為 `approved` | 入帳、寫 `score_tx_id`、重算餘額 |
| `Submissions.status` 改為 `rejected` | 不入帳 |
| 自訂選單「重算全部餘額」 | 依 `Transactions` 重建 `Balances` |
| 自訂選單「產生 Player ID」 | 為新玩家建立高熵識別碼 |
| 自訂選單「同步公開任務」 | 立即更新公開表 |
| 自訂選單「補跑待入帳審核」 | 處理已核准但尚未入帳的列 |

人工調點不走前端。主持人在 `Transactions` 新增 `manual_adjust` 後重算。

同步頻率待 [decisions.md](decisions.md) Q-008 確認。

---

## 4. 提交主流程

```mermaid
sequenceDiagram
  participant P as 玩家前端
  participant G as Apps Script
  participant D as Drive
  participant S as 私人試算表

  P->>P: 檢查格式、壓縮照片
  P->>G: submitMission
  G->>G: 取得 Script Lock
  G->>S: 驗證玩家、任務、期限、重複
  G->>D: 儲存照片
  G->>S: 寫入 Submissions
  alt score_mode = auto
    G->>S: 寫入 Transactions
    G->>S: 重算該玩家 Balances
  else score_mode = manual
    G->>S: 狀態設為 pending
  end
  G->>G: flush 後釋放 Lock
  G-->>P: 回傳提交結果
```

寫入路徑固定為：

1. 取得 `LockService.getScriptLock()`
2. 檢查 `client_request_id`
3. 檢查任務是否可提交
4. 必要時寫入 Drive
5. 寫入 `Submissions`
6. 自動任務則寫入 `Transactions` 並重算
7. `SpreadsheetApp.flush()`
8. 釋放鎖

---

## 5. 讀取路徑

| 資料 | 讀取方式 |
|---|---|
| 已發布任務、公告 | 前端直接讀公開試算表 |
| 個人資產、自己的提交、點數紀錄 | Apps Script 讀私人試算表後回傳 |
| 審核與全部玩家資料 | 主持人直接看私人試算表 |
| 照片 | 主持人以 Drive file ID 開啟 |

公開試算表可用 Google Visualization / CSV 端點讀取，不需 API key。私人試算表不可對前端開放。

---

## 6. 預定程式分檔

以下是後續實作規劃，現在不建立。

| 檔案 | 職責 |
|---|---|
| `Code.gs` | `doGet` / `doPost` 路由 |
| `Config.gs` | 讀取 Settings |
| `Auth.gs` | Player ID 檢查 |
| `Players.gs` | 玩家資料 |
| `Missions.gs` | 任務狀態 |
| `Submissions.gs` | 提交 |
| `Photos.gs` | Drive 上傳 |
| `Points.gs` | 入帳與重算 |
| `PublicSync.gs` | 同步公開表 |
| `Review.gs` | 審核後入帳 |
| `Locks.gs` | 鎖定 |
| `Utils.gs` | 時間、ID、回應格式 |
