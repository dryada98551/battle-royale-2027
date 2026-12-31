# 第二階段設定步驟

本文件說明要把 LINE 會員功能真正接通時，主持人需要建立的雲端項目。  
產品規則見 [phase-2.md](phase-2.md)。

請依序做。前一步沒完成，後一步通常會失敗。

**Channel Secret、試算表 ID、Drive 檔案位置不要寫進前端，也不要提交到公開 repo。**

---

## 0. 開始前先知道這些

這次要準備 4 樣東西：

| 項目 | 用途 | 誰看得到 |
|---|---|---|
| Google Sheet `BR2027-Private` | 會員、角色總表、委託效期、委託 001 完成紀錄 | 只有你 |
| Google Drive `BR2027/characters` | 角色圖 | 只有你 |
| LINE Login Channel | 讓玩家用 LINE 登入 | Channel ID 可公開；Secret 只有你 |
| Apps Script `BR2027-Backend` | 驗證登入、讀寫 Sheet、讀角色圖 | `/exec` 網址可公開 |

請用**同一個 Google 帳號**建立 Sheet、Drive、Apps Script。  
LINE Developers Console 則用你的 LINE 帳號登入。

目前第二階段程式還在本機，尚未提交、也還沒發布到 GitHub Pages。  
所以現在應先在本機測試：

```bash
python3 -m http.server 8765
```

打開 [http://127.0.0.1:8765/frontend/](http://127.0.0.1:8765/frontend/)。  
請用 `127.0.0.1`，不要改成 `localhost`。LINE 登記的 callback 網址必須完全一致。

正式網站 [https://dryada98551.github.io/battle-royale-2027/](https://dryada98551.github.io/battle-royale-2027/) 目前仍是第一階段故事頁。等本機登入成功、你也決定發布後，才把前端推上 `main`。

---

## 1. 建立 Google Sheet

這張表是會員資料庫。玩家不會直接打開它。網站讀寫資料時，是 Apps Script 用你的權限去處理。

### 1.1 建立試算表

1. 打開 [Google 試算表](https://sheets.google.com)
2. 按「空白」建立新試算表
3. 左上角名稱改成 `BR2027-Private`
4. 先不用自己建欄位，也不用改預設的「工作表1」

### 1.2 確認權限是私人

1. 按右上角「共用」
2. 一般存取權維持「限制」
3. 不要改成「知道連結的任何人」
4. 不要把這張表分享給玩家

### 1.3 複製試算表 ID

打開試算表後，網址通常長這樣：

```text
https://docs.google.com/spreadsheets/d/1AbCDefGhIJkLmNoPqRsTuVwXyZ0123456789/edit
```

`/d/` 和 `/edit` 中間那一段就是 ID：

```text
1AbCDefGhIJkLmNoPqRsTuVwXyZ0123456789
```

先複製到自己的記事本。稍後要貼到 Apps Script 的 `SPREADSHEET_ID`。  
這個 ID 不要寫進 `frontend/js/config.js`，也不要提交到 GitHub。

### 1.4 這一步完成的樣子

- 你的雲端硬碟裡有一張叫 `BR2027-Private` 的試算表
- 只有你能打開
- 你手上有試算表 ID

工作表 `Members`、`Characters`、`Mission001`、`Missions` 會在後面執行 Apps Script 的 `setup` 時自動建立。

---

## 2. 建立 Google Drive 角色圖資料夾

角色圖放在私人 Drive。Sheet 只記檔案位置，不把圖片本身公開。

### 2.1 建立資料夾

1. 打開 [Google 雲端硬碟](https://drive.google.com)
2. 新增資料夾 `BR2027`
3. 進入 `BR2027`，再新增資料夾 `characters`
4. 兩個資料夾都維持私人，不要開「知道連結的任何人」

### 2.2 現在要不要先上傳圖片

可以先不傳。玩家第一次登入時，`character_id` 會是空白，會員頁顯示「尚未指定」。

之後要放角色圖時：

1. 把角色圖上傳到 `BR2027/characters`
2. 檔名盡量用角色名稱，例如 `恩里克・普奇.jpeg`
3. 回到 Apps Script 執行 `fillCharacterImages` 或 `setup`
4. 打開 `Characters`，確認 `character_image` 已自動填入圖片檔連結

若要手動貼，打開該圖片，不要停在資料夾，再複製檔案 ID 或完整連結，貼回對應列的 `character_image`。

檔案網址通常長這樣：

```text
https://drive.google.com/file/d/1a2B3c4D5e6F7g8H9i0JklmnOP/view
```

中間這段就是檔案 ID：

```text
1a2B3c4D5e6F7g8H9i0JklmnOP
```

也可以直接貼完整連結。程式會自己取出檔案 ID。  
不要貼資料夾連結，例如 `https://drive.google.com/drive/u/0/folders/...`。

### 2.3 這一步完成的樣子

- 雲端硬碟裡有私人資料夾 `BR2027/characters`
- 資料夾沒有公開連結

Apps Script 讀圖時，用的是 Sheet 裡的檔案 ID，不是資料夾 ID。資料夾是給你整理圖片用的。

---

## 3. 建立 LINE Login Channel

這一步讓網站可以把玩家送到 LINE 登入頁。  
請建立 **LINE Login** Channel，不要建成 Messaging API、LINE Bot 或 LIFF。

### 3.1 登入並建立 Provider

1. 打開 [LINE Developers Console](https://developers.line.biz/console/)
2. 用你的 LINE 帳號登入
3. 若第一次使用，先完成開發者註冊
4. 建立 Provider，名稱可用 `2027 大逃殺`

Provider 建立後，之後不能把 Channel 搬到另一個 Provider。請用你自己要長期管理的帳號建立。

### 3.2 建立 LINE Login Channel

在該 Provider 裡建立新 Channel，類型選 **LINE Login**。可參考這些值：

| 欄位 | 建議填法 |
|---|---|
| Channel type | LINE Login |
| Region to provide the service | Taiwan |
| Company or owner's country or region | Taiwan |
| Channel name | `2027 大逃殺`。名稱不能包含 `LINE` 這類字 |
| Channel description | `2027 大逃殺會員登入` |
| App types | **Web app** |
| Email address | 你收得到信的信箱 |

Channel icon、隱私權政策網址、使用條款網址目前可先空白。  
這個階段不讀玩家 email，所以不用申請 Email address permission。

### 3.3 記下 Channel ID 與 Channel Secret

進入剛建立的 Channel，打開 **Basic settings**：

- **Channel ID**：可放前端
- **Channel secret**：只放 Apps Script，不要放前端，不要提交到 GitHub

兩個都先複製到自己的記事本。

### 3.4 登記 Callback URL

打開 **LINE Login** 分頁，找到 Callback URL，按 Edit，貼上這兩行：

```text
https://dryada98551.github.io/battle-royale-2027/callback.html
http://127.0.0.1:8765/frontend/callback.html
```

注意：

- 一行一個網址
- 不要多空白、不要少 `http` / `https`
- 本機一定要用 `127.0.0.1`，不要寫 `localhost`
- 本機路徑有 `/frontend/`，正式網站沒有 `/frontend/`
- 存檔後再確認一次

網站實際送出的 callback 網址，會依你當下打開的頁面自動產生。所以本機測試時，瀏覽器網址也必須是 `http://127.0.0.1:8765/frontend/`。

### 3.5 先保持 Developing，方便自己測試

Channel 剛建立時，狀態是 **Developing**。這時只有 Admin 或 Tester 能登入。

你自己測試時：

1. 確認登入 LINE Developers 的 Business ID，已綁定你要用來測試的 LINE 帳號
2. 用那個 LINE 帳號登入網站
3. 不要用 Business ID 的 email / 密碼去登入網站

等你自己測過、也準備讓其他玩家登入時，再把 Channel 改成 **Published**。  
改成 Published 後，不能改回 Developing。

### 3.6 這一步完成的樣子

- 有一個 LINE Login Channel
- App types 是 Web app
- 兩個 Callback URL 都已登記
- 你手上有 Channel ID 和 Channel Secret
- Channel 狀態先維持 Developing

---

## 4. 部署 Apps Script

Apps Script 是後端。它負責：

- 用 Channel Secret 向 LINE 驗證登入
- 在 Sheet 建立或讀回會員
- 讀取私人 Drive 角色圖
- 回傳會員頁需要的資料

### 4.1 建立專案並貼上程式

1. 打開 [Apps Script](https://script.google.com/)
2. 按「新專案」
3. 左上角專案名稱改成 `BR2027-Backend`
4. 打開本機的 `gas/Code.gs`，全選複製
5. 回到 Apps Script，把原本的 `myFunction` 全部刪掉，貼上 `Code.gs` 內容
6. 按儲存

接著放入設定檔：

1. 左側齒輪「專案設定」
2. 勾選「在編輯器中顯示『appsscript.json』資訊清單檔案」
3. 回到左側「編輯器」
4. 打開 `appsscript.json`
5. 用本機 `gas/appsscript.json` 的內容整份取代
6. 再按儲存

`appsscript.json` 會把時區設成 `Asia/Taipei`，並讓網頁應用程式以你的身分執行。

### 4.2 填入指令碼屬性

1. 打開「專案設定」
2. 找到「指令碼屬性」
3. 新增這 3 筆：

| 屬性 | 值從哪裡來 |
|---|---|
| `SPREADSHEET_ID` | 第 1 步複製的試算表 ID |
| `LINE_CHANNEL_ID` | 第 3 步的 Channel ID |
| `LINE_CHANNEL_SECRET` | 第 3 步的 Channel Secret |

屬性名稱必須完全一樣，大小寫也要一致。  
這裡可以放秘密值，因為玩家看不到 Apps Script 專案。

### 4.3 執行一次 `setup`

1. 回到編輯器
2. 上方函式選單選 `setup`
3. 按「執行」
4. 第一次會要求授權：
   - 選你的 Google 帳號
   - 若出現「Google 尚未驗證這個應用程式」，按「進階」
   - 再按「前往 BR2027-Backend（不安全）」
   - 允許試算表與雲端硬碟權限
5. 執行完成後，打開 `BR2027-Private`

這時應看到四個工作表：

- `Members`
- `Characters`
- `Mission001`
- `Missions`

第一列會自動出現欄位名稱。`Characters` 會自動出現第一屆 32 個角色。`Missions` 會自動出現委託 001 那一列。預設的「工作表1」可以刪，也可以留著。

若 `Members` 還是舊欄位 `character_name`、`character_bio`、`character_image`，`setup` 會改成 `character_id`。若舊角色名稱對得上 `Characters`，會自動配對。  
若 `Characters` 還有 `team`、`first_season_name`，`setup` 會拿掉這兩欄，並保留角色編號、名稱、簡介、圖片。  
若 `BR2027/characters` 裡已有角色圖，`setup` 或 `fillCharacterImages` 會依檔名把圖片檔連結寫入 `character_image`。

如果執行失敗，先檢查：

- `SPREADSHEET_ID` 是否貼錯
- 試算表是不是同一個 Google 帳號建立的
- 有沒有把 ID 前後空白一起貼進去

### 4.4 部署成網頁應用程式

1. 右上角「部署」→「新增部署作業」
2. 類型選「網頁應用程式」
3. 說明可填 `phase-2`
4. 執行身分選 **我**
5. 誰可以存取選 **任何人**
6. 按「部署」
7. 若再次要求授權，同樣允許
8. 複製「網頁應用程式」網址

這個網址結尾必須是 `/exec`，例如：

```text
https://script.google.com/macros/s/AKfycbxxxxxxxx/exec
```

不要用結尾是 `/dev` 的測試網址。`/dev` 只有你自己能開，網站不能拿來當正式後端。

把 `/exec` 網址先存起來。這個網址可以放前端。

### 4.5 先確認後端有活著

用瀏覽器打開剛才的 `/exec` 網址。若看到類似下面的 JSON，代表部署成功：

```json
{"ok":true,"code":"OK","data":{"service":"BR2027-Backend","status":"ready"}}
```

之後如果改了 `Code.gs`：

1. 先儲存
2. 「部署」→「管理部署作業」
3. 編輯現有部署
4. 版本選「新版本」
5. 再部署

只按儲存，線上 `/exec` 不會更新。  
只改指令碼屬性時，通常不必重新部署。

### 4.6 這一步完成的樣子

- Apps Script 專案裡有 `Code.gs` 與 `appsscript.json`
- 3 個指令碼屬性都已填
- `setup` 已成功，Sheet 出現 `Members`、`Characters`、`Mission001`、`Missions`
- 你手上有 `/exec` 網址
- 打開 `/exec` 看得到 `BR2027-Backend` 的 ready 回應

---

## 5. 填入前端公開設定

前端只放公開值。打開 `frontend/js/config.js`，改成：

```javascript
window.BR2027_CONFIG = {
  eventName: "2027 大逃殺",
  timezone: "Asia/Taipei",
  lineChannelId: "這裡貼 Channel ID",
  appsScriptUrl: "這裡貼 /exec 網址",
  sessionStorageKey: "br2027_session"
};
```

可以放：

- LINE Channel ID
- Apps Script `/exec` URL

不可以放：

- LINE Channel Secret
- 試算表 ID
- Drive 資料夾 ID 或檔案管理資訊

存檔後，重新整理本機頁面。  
如果這兩個值還是空白，按「使用 LINE 登入」會看到「會員系統尚未完成設定。」

---

## 6. 本機驗收

先在本機測，不要急著推上正式網站。

### 6.1 啟動本機網站

在專案根目錄執行：

```bash
python3 -m http.server 8765
```

打開：

- 故事主頁：[http://127.0.0.1:8765/frontend/](http://127.0.0.1:8765/frontend/)
- 會員頁：[http://127.0.0.1:8765/frontend/member.html](http://127.0.0.1:8765/frontend/member.html)

### 6.2 依序檢查

1. 未登入仍可閱讀故事主頁
2. 右上角看得到「使用 LINE 登入」
3. 按登入後，會跳到 LINE 授權頁
4. 同意後回到網站，並進入會員頁
5. 會員頁顯示你的 LINE 名稱
6. 角色顯示「尚未指定」
7. 若委託 001 目前在效期內，會員頁顯示「尚未完成」；若尚未開始或已截止且未完成，會員頁不列出這份委託
8. 打開 `BR2027-Private` 的 `Members`，應出現一列新會員
9. 登出後再登入一次，`Members` 不應多出第二列同一人
10. 直接打開會員頁且未登入時，應看到「請先使用 LINE 登入。」

登入狀態目前最長約 6 小時。逾時後需要重新登入。

### 6.3 指定角色

角色資料放在 `Characters`，會員只填角色編號。

1. 打開 `Characters`，確認角色名單已在
2. 若要補簡介，填在該角色那一列的 `character_bio`。角色圖可放到 `BR2027/characters` 後執行 `fillCharacterImages`
3. 打開 `Members`，找到該玩家
4. 在 `character_id` 填角色編號，例如 `C26`
5. 重新整理會員頁

`character_id` 有填，而且 `Characters` 找得到對應角色時，會員頁才會顯示角色。  
同一個角色編號只配給一位會員。不要再把角色名稱、簡介、圖片填回 `Members`。

### 6.4 設定委託 001 效期

效期放在 `Missions`，由你自己改：

1. 打開 `Missions`
2. 找到 `mission_id` 為 `001` 的那一列
3. `starts_at` 預設是 `2027-01-01T00:00:00+08:00`，可依實際開始時間修改
4. `ends_at` 填截止時間，一定要包含時分，例如 `2027-01-31T23:59:00+08:00`。若只填日期，系統會當成當天 `00:00`
5. 重新整理故事主頁，應看到效期

時間一律用台北時間。`ends_at` 空白時，故事主頁會顯示開始時間，委託維持進行中。  
`ends_at` 當下仍算效期內。會員頁不顯示效期；尚未開始或已截止且未完成的委託，不會出現在會員頁。

### 6.5 標記委託 001 完成

網站不會自動新增任務列。要由你在 Sheet 手動標記：

1. 從 `Members` 複製該玩家的 `line_user_id`
2. 打開 `Mission001`
3. 新增一列：
   - `line_user_id`：貼上剛才複製的值
   - `mission_id`：`001`
   - `completed`：`TRUE` 或 `已完成`
   - `completed_at`：可填時間，例如 `2027-01-01T21:00:00+08:00`
   - `note`：可空白
4. 重新整理會員頁，應顯示「已完成」

`completed` 也可填 `yes`、`1`、`完成`。其他值都會視為尚未完成。

效期截止後，你仍可用同樣方式標記完成。例如有人逾期才分享，但你決定算完成，就把該列 `completed` 改成 `TRUE`，並可在 `note` 寫原因。會員頁會再列出這份委託，並顯示「已完成」。

### 6.6 刪除後再登入

1. 在 `Members` 刪除該玩家那一列
2. 若 `Mission001` 也有同一人的列，一併刪除
3. 該玩家重新登入
4. `Members` 應再出現一列新會員
5. 角色會回到「尚未指定」，委託 001 會回到「尚未完成」。`Characters` 裡的角色資料會保留

---

## 7. 之後要上正式網站時

本機驗收通過後，才需要處理正式網站。

1. 確認 `frontend/js/config.js` 只有 Channel ID 和 `/exec` 網址
2. 確認沒有把 Channel Secret、試算表 ID 寫進任何會提交的檔案
3. 把前端變更提交並推上 `main`
4. 等 GitHub Actions 發布完成
5. 打開 [https://dryada98551.github.io/battle-royale-2027/](https://dryada98551.github.io/battle-royale-2027/)
6. 用正式網址再登入一次
7. 若要讓其他玩家登入，把 LINE Channel 從 Developing 改成 Published

正式網站的 callback 是：

```text
https://dryada98551.github.io/battle-royale-2027/callback.html
```

這個網址必須已登記在 LINE Login 的 Callback URL。

---

## 8. 之後你平常怎麼管資料

| 你想做的事 | 去哪裡做 |
|---|---|
| 看有誰登入過 | `Members` |
| 看角色名單 | `Characters` |
| 修改角色名稱、簡介、圖片 | `Characters` 對應那一列 |
| 幫會員配對角色 | `Members` 的 `character_id`，例如 `C26` |
| 取消某人的角色 | 清空該會員的 `character_id` |
| 設定委託 001 開始與截止時間 | `Missions` 的 `starts_at`、`ends_at` |
| 標記委託 001 完成 | `Mission001` 新增或修改該玩家那一列 |
| 效期外仍算某人完成 | 同樣在 `Mission001` 把該玩家標成完成，必要時在 `note` 寫原因 |
| 移除會員 | 刪除 `Members` 該列；建議也刪 `Mission001` 對應列 |
| 更換角色圖 | 上傳新圖到 `BR2027/characters`，再執行 `fillCharacterImages`；或直接改 `Characters.character_image` |
| 更換 Channel Secret | 只改 Apps Script 指令碼屬性 |

不要改 `Members` 的 `line_user_id`。系統靠這個值判斷是不是同一人。  
不要改 `Characters` 的 `character_id`。會員配對靠這個編號。  
玩家再次登入時，系統會更新 `display_name` 和 `last_login_at`，但不會覆蓋你填的 `character_id`。

---

## 9. 常見狀況

| 你看到的情況 | 先檢查什麼 |
|---|---|
| 按登入後出現「會員系統尚未完成設定。」 | `config.js` 的 Channel ID 或 `/exec` 網址還是空白 |
| LINE 頁面出現 400 或 redirect_uri 錯誤 | Callback URL 沒登記，或和實際網址不一致。本機要用 `127.0.0.1`，不要用 `localhost` |
| 只有你能登入，別人不能 | Channel 還在 Developing。測試可先加 Tester；正式開放前再改 Published |
| 登入後顯示驗證失敗 | Channel ID / Secret 填錯，或 callback 網址不一致 |
| 打開 `/exec` 不是 ready JSON | 還沒部署成網頁應用程式，或複製到 `/dev` |
| `setup` 失敗 | `SPREADSHEET_ID` 錯誤，或試算表不是同一個 Google 帳號 |
| 會員頁沒有角色圖 | `Members.character_id` 是否已填、`Characters.character_image` 是否為圖片檔連結、Apps Script 是否已授權雲端硬碟 |
| 會員頁仍顯示尚未指定 | `character_id` 是否填對，例如 `C26`；`Characters` 是否有同一編號 |
| 改了 Apps Script 程式但網站沒變 | 只儲存不夠，要在「管理部署作業」建立新版本 |
| 故事主頁看不到委託效期 | 尚未把新版 `Code.gs` 部署成新版本，或還沒再執行一次 `setup` |
| 截止後某人仍應算完成 | 到 `Mission001` 把該玩家 `completed` 標成完成。效期不會覆蓋你的標記 |
| 正式網站還沒有登入按鈕 | 第二階段前端還沒推上 `main`，GitHub Pages 仍是第一階段頁面 |

---

## 10. 哪些值放哪裡

| 值 | 可放位置 | 不可放位置 |
|---|---|---|
| LINE Channel ID | LINE Console、Apps Script、`frontend/js/config.js` | 無特別限制，但仍不要和 Secret 搞混 |
| LINE Channel Secret | LINE Console、Apps Script 指令碼屬性 | 前端、GitHub、聊天公開訊息 |
| 試算表 ID | 你的記事本、Apps Script 指令碼屬性 | 前端、公開文件、GitHub |
| Apps Script `/exec` URL | Apps Script、`frontend/js/config.js` | 無特別限制 |
| Drive 角色圖檔案 ID | 你的 Drive、`Characters.character_image` | 前端原始碼 |

全部做完後，第二階段才算真正接通。若卡在某一步，把畫面或錯誤訊息留下來，再一起看。
