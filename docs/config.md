# 設定基準

> **後續階段文件。** 第一階段只做公開故事主頁。第二階段會用到私人 Google Sheet、Apps Script 與 LINE Login，但這些設定都還沒建立。見 [phase-1.md](phase-1.md)、[phase-2.md](phase-2.md)。

本文件記錄預定設定，不是已上線環境。  
實際 ID、URL、帳號一律標為 **預留**，系統建立後再填。

相關決策見 [decisions.md](decisions.md)。

---

## 1. 環境總表

| 項目 | 預定值 | 實際上線值 |
|---|---|---|
| 系統名稱 | `2027 大逃殺` | 預留 |
| 時區 | `Asia/Taipei` | 預留 |
| GitHub repo | `battle-royale-2027` | `dryada98551/battle-royale-2027` |
| GitHub Pages URL | `https://dryada98551.github.io/battle-royale-2027/` | `https://dryada98551.github.io/battle-royale-2027/` |
| 私人試算表名稱 | `BR2027-Private` | 預留 |
| 私人試算表 ID | 不進前端、不進公開文件以外的秘密管道 | 預留 |
| 公開試算表名稱 | `BR2027-Public` | 預留 |
| 公開試算表 ID | 可放前端 | 預留 |
| Apps Script 專案名稱 | `BR2027-Backend` | 預留 |
| Apps Script `/exec` URL | 可放前端 | 預留 |
| Drive 根資料夾 | `BR2027` | 預留 |
| Drive 根資料夾 ID | 只放 Apps Script / Settings | 預留 |
| 角色圖資料夾 | `BR2027/characters`，第二階段使用 | 預留 |
| 主持人 Google 帳號類型 | 待確認，見 Q-004 | 預留 |
| 測試 Player ID | 與正式玩家分開 | 預留 |

---

## 2. 前端公開設定

未來若建立 `frontend/js/config.js`，只允許放入公開值：

```javascript
window.BR2027_CONFIG = {
  eventName: "2027 大逃殺",
  timezone: "Asia/Taipei",
  lineChannelId: "<LINE_CHANNEL_ID>",
  appsScriptUrl: "<APPS_SCRIPT_EXEC_URL>",
  sessionStorageKey: "br2027_session"
};
```

禁止放入：

- GitHub Token
- LINE Channel Secret
- Google OAuth client secret 或任何存取憑證
- 私人試算表 ID
- Drive 資料夾的管理權資訊
- 正式會員的 `line_user_id` 清單

`playerIdStorage` 目前建議 `sessionStorage`，待 Q-002 確認。

---

## 3. 私人試算表 `Settings`

| key | 建議初始值 | 說明 |
|---|---|---|
| `event_name` | `2027 大逃殺` | 活動名稱 |
| `timezone` | `Asia/Taipei` | 統一時區 |
| `photo_max_bytes` | `1572864` | 壓縮後目標上限，1.5 MB |
| `photo_hard_max_bytes` | `4194304` | 伺服器硬上限，4 MB |
| `photo_allowed_types` | `image/jpeg,image/png,image/webp` | 允許格式 |
| `photo_max_edge_px` | `1600` | 前端壓縮最長邊 |
| `photo_jpeg_quality` | `0.8` | 前端 JPEG 品質 |
| `public_sheet_id` | 預留 | 公開試算表 ID |
| `drive_root_folder_id` | 預留 | Drive 根資料夾 ID |
| `site_enabled` | `false` | 建置完成前保持關閉提交 |
| `leaderboard_enabled` | `false` | V1 不開排行榜 |
| `public_sync_interval_minutes` | `15` | 公開任務同步間隔，待 Q-008 確認 |
| `allow_resubmit_default` | `true` | 新任務預設可否重送，待 Q-007 確認 |

---

## 4. 公開試算表 `PublicSettings`

| key | 建議初始值 | 說明 |
|---|---|---|
| `event_name` | `2027 大逃殺` | 網站標題 |
| `site_enabled` | `false` | 前端可顯示暫停提交 |
| `notice` | 空白 | 首頁公告 |
| `timezone` | `Asia/Taipei` | 顯示用 |

公開設定不得出現 Player ID、點數、審核備註、照片 file ID。

---

## 5. Apps Script 部署設定

| 項目 | 預定值 |
|---|---|
| 執行身分 | 我 |
| 存取權 | 任何人，包含匿名使用者 |
| 使用網址 | `/exec`，不用 `/dev` |
| 前端呼叫 | `credentials: 'omit'` |
| 寫入 Content-Type | `text/plain` |
| 重新導向 | `redirect: 'follow'` |
| 指令碼時區 | `Asia/Taipei` |
| 鎖定等待 | 最多 30 秒 |

修改程式後必須更新部署版本，只儲存不會更新線上 `/exec`。

---

## 6. Google Sheets 權限

| 檔案 | 預定權限 |
|---|---|
| `BR2027-Private` | 僅主持人與 Apps Script |
| `BR2027-Public` | 知道連結的任何人可檢視 |
| Drive `BR2027/` | 僅主持人，不開公開連結 |

---

## 7. GitHub Pages 預定

| 項目 | 預定值 |
|---|---|
| Repo 可見性 | 公開。GitHub Free 的 Pages 需要公開儲存庫 |
| 發布來源 | GitHub Actions workflow `.github/workflows/pages.yml`，只上傳 `frontend/` |
| 公開網址 | `https://dryada98551.github.io/battle-royale-2027/` |
| 自訂網域 | V1 可不做，待 Q-005 |
| 前端內容 | 靜態 HTML / CSS / JavaScript |

---

## 8. 識別碼規則

| 項目 | 預定規則 |
|---|---|
| `player_id` | 高熵亂數，建議 12 碼以上，避免 `P01`、`1234` |
| `player_code` | 主持人可讀代號，例如 `P07` |
| `mission_id` | 例如 `M2027-01` |
| `submission_id` | 例如 `S-20270115-0001` |
| `tx_id` | 唯一流水號 |
| `client_request_id` | 前端產生的 UUID |
| 任務獎勵冪等鍵 | `mission_reward:{player_id}:{mission_id}` |

---

## 9. 填寫時機

下列值要等真正建立雲端資產後再補：

1. 兩個試算表 ID
2. Drive 資料夾 ID
3. Apps Script `/exec` URL
4. GitHub Pages URL
5. 測試 Player ID

補齊後，同步更新 [RUNBOOK.md](RUNBOOK.md) 第 2 節資產清單。
