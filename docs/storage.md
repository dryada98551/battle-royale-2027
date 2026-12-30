# Google Drive 照片儲存結構

> **後續階段文件。** 第一階段的委託 001 把照片分享至群組，不在網站上傳，也不建立 Drive 資料夾。見 [phase-1.md](phase-1.md)。

本文件描述預定照片存放方式。Drive 資料夾尚未建立。

---

## 1. 目標

玩家可直接透過網站提交任務照片。系統應自動：

- 記錄玩家 ID
- 記錄任務 ID
- 記錄提交時間
- 驗證檔案格式及大小
- 將照片儲存至 Google Drive
- 將照片檔案 ID 及提交紀錄寫入 Google Sheets
- 更新任務完成或待審核狀態

---

## 2. 資料夾結構

```text
BR2027/
├── missions/
│   ├── M2027-01/
│   │   ├── P07_S-20270115-0001.jpg
│   │   └── P12_S-20270116-0004.jpg
│   └── M2027-02/
└── rejected/
```

規則：

- 根資料夾僅主持人可管理。
- 不開「知道連結即可檢視」。
- 檔名：`{player_code}_{submission_id}.{ext}`
- 試算表只存 `photo_file_id`，不存公開網址。
- 上傳失敗或提交寫入失敗的檔案，移到 `rejected/` 並記 `AuditLog`。

---

## 3. 上傳流程

1. 前端檢查副檔名與 MIME。
2. 前端壓縮：最長邊 1600px、JPEG 品質約 0.8、目標小於 1.5 MB。
3. 以 Base64 隨 `submitMission` 送到 Apps Script。
4. 伺服器再驗證格式與大小。
5. 寫入對應任務資料夾。
6. 把 file ID 寫入 `Submissions`。

允許格式預定為 `image/jpeg`、`image/png`、`image/webp`。  
大小上限見 [config.md](config.md)，待 Q-006 確認。

---

## 4. 主持人查看

主持人從 `Submissions.photo_file_id` 組成：

```text
https://drive.google.com/file/d/{photo_file_id}/view
```

必須使用已登入的主持人 Google 帳號開啟。  
不要把照片連結轉貼到公開群組。

---

## 5. 前端與權限

- 前端不回傳他人照片。
- 不把 Drive 檔案改成公開。
- 玩家是否可回看自己的照片，待 Q-003 確認。
- 匿名視窗應無法打開任務照片。

---

## 6. 失敗處理

| 情況 | 處理 |
|---|---|
| 格式不符 | 拒絕提交，回傳 `FILE_TYPE` |
| 檔案太大 | 拒絕提交，回傳 `FILE_TOO_LARGE` |
| Drive 寫入失敗 | 不建立有效提交，回傳錯誤 |
| Drive 成功但 Sheets 失敗 | 檔案移到 `rejected/`，記 `AuditLog` |
| 重複提交 | 不新增第二份有效照片紀錄 |

細節見 [errors.md](errors.md)。
