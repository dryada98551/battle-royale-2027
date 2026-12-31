# battle-royale-2027

2027 大逃殺｜第二屆生存計畫

目前已完成第一版試作：公開的 RWD 故事主頁。第二階段會員功能已開始開發，試算表、Apps Script、Drive 與 LINE Login 尚未接通。

第一階段頁面介紹開場與委託 001。資訊隨下滑慢慢出現。背景先由煙火轉成黑暗廢墟，頁尾再轉成室內、有槍有補給的黑暗血腥畫面。不登入，不記錄每人點數。

第二階段範圍已確認：LINE 會員、角色顯示、委託 001 效期與完成紀錄。完成與否最終由主持人在 Google Sheet 標記，效期外仍可補登完成。開發已開始。範圍見 [docs/phase-2.md](docs/phase-2.md)，接通步驟見 [docs/phase-2-setup.md](docs/phase-2-setup.md)。

公開網址：

[https://dryada98551.github.io/battle-royale-2027/](https://dryada98551.github.io/battle-royale-2027/)

網站檔案放在 `frontend/`。GitHub Actions 只把這個目錄發布到 GitHub Pages，所以根網址就是故事主頁。`docs/` 不會出現在玩家網站上。

## 本機預覽

```bash
python3 -m http.server 8765
```

打開 `http://127.0.0.1:8765/frontend/`。

## 文件

從 [docs/README.md](docs/README.md) 開始。

- [第一階段範圍](docs/phase-1.md)
- [第二階段範圍](docs/phase-2.md)
- [第二階段設定步驟](docs/phase-2-setup.md)
- [故事正文](docs/story.md)
- [前端頁面](docs/frontend.md)
- [視覺與捲動演出](docs/visual.md)
- [系統架構](docs/architecture.md)
- [決策紀錄](docs/decisions.md)
- [里程碑](docs/milestones.md)
- [設定基準](docs/config.md)
- [資料模型](docs/sheets-schema.md)
- [Apps Script API](docs/api.md)
- [照片儲存](docs/storage.md)
- [計分規則](docs/scoring.md)
- [錯誤處理](docs/errors.md)
- [Runbook](docs/RUNBOOK.md)
