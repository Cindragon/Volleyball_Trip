# VolleyTrip

排球球迷的朝聖旅遊規劃網站：選球隊、看賽程、規劃行程並顯示在地圖上。前端 React 19 + Vite，後端 Express，資料庫是 Neon PostgreSQL，前後端都部署在 Vercel。完整架構、API、環境變數與資料更新方式見 `README.md`。

## 指令（Node.js 22.12 以上的 22.x）

- 同時啟動前後端：`bash start-all.sh`（前端 5173、後端 3001）
- 後端（在 `backend/`）：`npm run dev`、`npm test`、`npm run typecheck`、`npm run migrate`、`npm run seed`
- 前端（在 `frontend/`）：`npm run dev`、`npm test`、`npm run lint`、`npm run build`、`npm run test:e2e`

## 環境變數

複製 `backend/.env.example` 和 `frontend/.env.example`，欄位說明見 README「環境變數」。`.env` 不可 commit。

## 限制與慣例

- 開發用的 `DATABASE_URL` 要指向 Neon 的開發 branch，不要連正式資料庫。執行 `migrate`、`seed` 前先確認。
- 改 `backend/src/db/data/` 的球隊或名單後，要更新 `TEAM_DATA_VERSION`；改賽程後，要更新 `MATCH_DATA_VERSION`。否則部署後不會套用。
- 離開聯賽的球隊放進 `RETIRED_TEAMS`，不要刪除，否則會連帶刪掉使用者的行程。
- JWT 只放在 httpOnly cookie；用 cookie 驗證的寫入請求必須帶 `X-Requested-With`。
- 前後端的欄位長度上限（各自的 `utils/limits.ts`）要一致。
- 每批改動各開一個分支和 PR，CI 通過後再合併，全部完成後更新 README。Commit 訊息用英文，README 用繁體中文。
- PR 都從 `main` 開，不要疊在別的 PR 上。疊著的 PR 在 base 合併後要先改指向 `main`，否則改動不會進到 `main`（2026-11-18 發生過）。
- 解衝突時保留兩邊新增的內容，解完確認測試數量沒有變少。`backend/test/api.test.ts` 裡每個 PR 各加自己的 `describe`，要全部留下。
- Dependabot 的 PR 只在 CI 通過時合併。主要版本升級先看 changelog，一次合併一個。

## 交接規則（所有 AI 工具共用）

- 開工前先讀 `HANDOFF.md`（目前進度），並對照 git 狀態與程式碼；不一致時以實際狀況為準，並修正文件。沒有這個檔案就建立一份。
- 收工或 commit 前更新 `HANDOFF.md`：只留現況，沒驗證過的事項標明「未驗證」。
- 指令、架構或慣例有變時，更新本檔。本檔是共用規範的唯一來源；`CLAUDE.md` 只匯入本檔，並放 Claude 專用的內容。
- 不可寫入密鑰、密碼、Token 或個資。
- 這個 repo 是公開的：`HANDOFF.md` 已列入 `.gitignore`，只留在本機，不要 commit。
