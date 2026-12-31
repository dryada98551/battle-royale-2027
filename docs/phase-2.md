# 第二階段：LINE 會員、角色與委託 001 紀錄

| 項目 | 內容 |
|---|---|
| 階段 | 第二階段 |
| 狀態 | 開發中。程式已開始建立，雲端項目尚未接通 |
| 最後更新 | 2026-12-31 |

本文件定義第二階段目前已確認的產品內容。  
**開發已開始。前端與 Apps Script 程式已放入 repo。試算表、Drive、LINE Login 與正式部署仍待主持人建立。**  
接通步驟見 [phase-2-setup.md](phase-2-setup.md)。

第一階段網站維持公開故事主頁，見 [phase-1.md](phase-1.md)。  
決策紀錄見 [decisions.md](decisions.md)。

---

## 1. 這一階段要做什麼

在現有公開故事主頁之外，新增會員功能。

已確認方向：

- 會員用 LINE 連動
- 資料庫使用 Google Sheet
- 後端使用 Google Apps Script
- 玩家在網站按「使用 LINE 登入」
- 第一次登入時建立會員資料
- 之後再登入，讀回同一位會員
- 登入成功後進入會員頁
- 會員頁顯示 LINE 名稱、角色資訊、已完成任務，以及效期內的任務
- 每位玩家有自己的角色，由主持人在 Google Sheet 指定
- 會員與角色分開存放：`Members` 只記 `character_id`，角色資料放在 `Characters`
- 角色資訊包含名稱、簡介、角色圖
- 角色圖放在 Google Drive 私人資料夾，Sheet 只記檔案位置
- 尚未指定角色時，會員頁顯示尚未指定
- 先記錄委託 001 是否完成，由主持人在 Google Sheet 標記
- 委託 001 有效期；效期由主持人在 Google Sheet 的 `Missions` 設定
- 效期只規範一般完成時間。是否完成，最終以主持人在 `Mission001` 的標記為準
- 效期外完成時，主持人仍可把該玩家標記為完成
- 故事主頁維持公開，未登入也能閱讀

這一階段不做網站內任務提交、點數、照片上傳。

---

## 2. 已確認規則

| 項目 | 決定 |
|---|---|
| 誰可以加入 | 任何能用 LINE 登入的人 |
| 是否限制活動群組 | 先不限制 |
| 登入入口 | 網站上的「使用 LINE 登入」 |
| 登入後 | 另開會員頁 |
| 顯示名稱 | 先使用 LINE 名稱 |
| 新會員 | 第一次 LINE 登入成功後，寫入 Google Sheet |
| 舊會員 | 再次登入時，讀回原本資料 |
| 移除會員 | 主持人直接到 Google Sheet 刪除該列 |
| 刪除後再登入 | 視為新會員，重新建立一筆資料 |
| 未登入的人 | 仍可看故事主頁 |
| 會員頁內容 | LINE 名稱、角色資訊、已完成任務與效期內任務；不顯示任務效期 |
| 角色 | 每位玩家有自己的角色 |
| 角色欄位 | 名稱、簡介、角色圖 |
| 角色圖 | 放在 Google Drive 私人資料夾，Sheet 只記檔案位置 |
| 角色來源 | 主持人先在 `Characters` 建立角色，再於 `Members.character_id` 配對 |
| 尚未指定角色 | 會員頁顯示尚未指定 |
| 任務紀錄 | 先只記錄委託 001 |
| 任務效期 | 主持人在 `Missions` 設定 `starts_at`、`ends_at`；時間使用 `Asia/Taipei` |
| 任務完成方式 | 主持人在 Google Sheet 標記完成，會員頁只負責顯示 |
| 效期外完成 | 主持人仍可在 `Mission001` 標記完成；系統不因截止而改寫已完成紀錄 |
| 資料庫 | 私人試算表 `BR2027-Private` |
| 工作表 | `Members`、`Characters`、`Mission001`、`Missions` |
| 後端 | Google Apps Script |
| LINE Channel | 由主持人建立 LINE Login Channel |

---

## 3. 使用情境

1. 玩家打開公開網站，先閱讀序章。
2. 玩家按「使用 LINE 登入」。
3. LINE 確認身分後回到網站，並進入會員頁。
4. 若 Sheet 裡還沒有這位 LINE 使用者，就建立會員資料。
5. 若已經有資料，就視為同一位會員。
6. 會員頁顯示該玩家的 LINE 名稱、角色名稱、簡介、角色圖。任務只列出已完成，或目前仍在效期內的項目；不顯示任務效期。若尚未指定角色，顯示尚未指定。
7. 主持人在 `Characters` 維護角色資料，並在 `Members.character_id` 為玩家配對角色；同時可設定委託 001 效期，並標記委託 001 是否完成。
8. 效期截止後，未完成的委託不再出現在會員頁。若主持人仍認定某人完成，可在 `Mission001` 標記完成，該任務會再出現並顯示已完成。
9. 主持人不想保留某位會員時，到 Google Sheet 刪除該列。
10. 被刪除的人若再次登入，會再被建成新會員。

委託 001 仍依正文分享到群組。網站不接收提交。效期由 `Missions` 決定；完成與否由主持人在 `Mission001` 標記。

---

## 4. 這一階段不做

- 檢查玩家是否在活動 LINE 群組
- LINE Bot、LIFF
- 玩家自行修改顯示名稱
- 玩家自行選擇或建立角色
- 網站內提交任務或上傳照片
- 點數、流水、餘額、排行榜
- 委託 001 以外的任務紀錄
- 公開試算表
- Player ID 輸入登入
- 管理後台
- 道具、交易、商店、組隊
- 點數、完整任務系統與網站提交

---

## 5. 架構

| 項目 | 作法 |
|---|---|
| 網站 | 繼續放在 GitHub Pages 的 `frontend/` |
| 身分 | LINE Login |
| 後端 | Google Apps Script 驗證 LINE 登入，再讀寫 Sheet |
| 資料庫 | 私人試算表 `BR2027-Private`，工作表 `Members`、`Characters`、`Mission001`、`Missions` |
| LINE 密鑰 | 不放前端，不放公開 repo |

GitHub Pages 是靜態網站，不能安全保存 LINE Channel Secret。  
Google Sheet 適合當資料庫與主持人管理介面，但不適合讓瀏覽器直接寫入。

```mermaid
flowchart LR
  Player[玩家]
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

---

## 6. 待確認

目前沒有未拍板的產品規則。程式已開始建立，仍需實際建立 Google Sheet、Google Drive、Apps Script 與 LINE Login Channel。見 [phase-2-setup.md](phase-2-setup.md)。

---

## 7. 完成定義

主持人說開始開發之後，第二階段完成的標準先暫定為：

- 未登入仍可閱讀故事主頁
- 玩家可在網站使用 LINE 登入
- 登入成功後進入會員頁
- 第一次登入會在 Google Sheet 建立會員資料
- 再次登入會回到同一位會員
- 會員頁顯示 LINE 名稱、角色名稱、簡介、角色圖；任務只顯示已完成與效期內項目，不顯示效期
- 尚未指定角色時，會員頁顯示尚未指定
- 主持人可在 Google Sheet 維護角色表、為會員配對角色、設定委託效期、標記委託 001 完成、刪除會員
- 效期截止後，主持人仍可將特定玩家標記為完成
- 被刪除的人再次登入時，會重新建立會員資料
- 沒有把點數、網站提交或其他後續系統提前做進去
