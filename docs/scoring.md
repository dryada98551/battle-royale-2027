# 點數計算及任務狀態管理規則

> **後續階段文件。** 第一階段不記錄每人點數。見 [phase-1.md](phase-1.md)。

本文件定義預定遊戲規則如何落到資料與狀態。系統尚未實作。

點數正式來源是 `Transactions`。前端計算結果不能作為正式依據。

---

## 1. 計分模式

### A. 自動計分 `auto`

玩家成功提交符合基本格式要求的任務資料後，由系統自動發放點數。

預定結果：

- `Submissions.status = auto_approved`
- 立即寫入一筆 `mission_reward`
- 回寫 `score_tx_id`
- 重算該玩家 `Balances`

### B. 人工審核 `manual`

玩家提交任務後進入待審核狀態，由主持人確認符合任務要求後發放點數。

預定結果：

- 提交後 `status = pending`，不加點
- 主持人改為 `approved` 後入帳
- 退件改為 `rejected`，不加點

---

## 2. 任務對玩家的狀態

| 狀態 | 意義 |
|---|---|
| `locked` | 尚未到公開或開始時間 |
| `open` | 可提交 |
| `pending` | 已提交，待人工審核 |
| `completed` | 已通過並完成入帳或自動核准 |
| `rejected` | 未通過 |
| `closed` | 已截止且主持人尚未標記完成 |

狀態由任務時間、公開狀態、提交紀錄共同決定。前端只顯示，不自行改正式狀態。

---

## 3. 提交規則

- 未公開、未開始、已截止的任務不可由玩家自行提交。
- 是否完成最終以主持人認定為準。效期外若主持人仍標記完成，該玩家視為已完成。
- `require_photo = true` 時必須有合格照片。
- `require_text = true` 時必須有文字說明。
- `pending` 中不可再送。
- `completed` 後不可再送。
- `rejected` 且 `allow_resubmit = true` 時可重送，`attempt_no + 1`。
- `rejected` 且 `allow_resubmit = false` 時不可重送。
- 舊提交列保留，不覆蓋歷史。

`allow_resubmit` 預設值待 Q-007 確認。

---

## 4. 點數公式

對每位玩家：

- `earned_points` = 所有正向流水合計
- `spent_points` = 所有負向流水絕對值合計
- `available_points` = `earned_points - spent_points`

`Balances` 在每次入帳後重算該玩家。主持人也應能全量重算。  
若快照與流水不一致，以流水為準。

---

## 5. 點數異動類型

| `tx_type` | 用途 | 金額方向 |
|---|---|---|
| `mission_reward` | 任務獎勵 | 正數 |
| `manual_adjust` | 人工調整 | 可正可負 |
| `spend` | 消耗點數，V1 可先保留給未來商店 | 負數 |
| `reversal` | 沖銷錯誤入帳 | 與原金額相反 |

所有點數異動都必須建立獨立紀錄，並支援：

- 防止重複計分
- 防止重複領取獎勵
- 點數增加及扣除
- 人工點數調整
- 歷史紀錄追蹤
- 點數重新計算及核對

---

## 6. 防重複領獎

同一玩家同一任務，獎勵最多入帳一次。冪等鍵固定為：

```text
mission_reward:{player_id}:{mission_id}
```

寫入前先查這個鍵。已存在就不再加點。

人工調點使用獨立唯一鍵，不走任務獎勵鍵。  
撤銷誤發時新增 `reversal`，保留原紀錄。

---

## 7. 主持人禁止事項

- 不直接改 `Balances.available_points`
- 不修改舊流水金額
- 不刪除已入帳流水來「重來」
- 不在前端或公開表維護正式點數

修正方式一律是新增調整或沖銷，然後重算。
