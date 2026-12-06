# 「真」的來了 — 聶永真 講座＋互動專題評圖｜即時留言海報

| 檔案 | 用途 | 網址 |
|---|---|---|
| `index.html` | 門口大螢幕的展示頁（動態海報＋即時訊息） | https://yuhsuanlin0099.github.io/trueAsciiInteraction/ |
| `send.html` | 手機留言頁（掃 QR code 進入） | https://yuhsuanlin0099.github.io/trueAsciiInteraction/send.html |
| `admin.html` | 管理頁（Google 登入後可隱藏訊息） | https://yuhsuanlin0099.github.io/trueAsciiInteraction/admin.html |
| `css/display.css`、`css/form.css` | 樣式（展示頁／手機與管理頁） | — |
| `js/` | `config.js` 設定、`poster-engine.js` 動畫、`display.js`、`send.js`、`admin.js` | — |
| `firestore.rules` | Firestore 安全規則（貼到 Firebase 後台） | — |

## 一、貼上安全規則（必做）

1. 打開 https://console.firebase.google.com/project/nie-poster/firestore/rules
2. 把 `firestore.rules` 的內容整個貼上，取代原本的規則，按「發布」。

沒做這步，訊息會送不出去、大螢幕也讀不到。

## 二、Firebase 登入設定

1. Authentication → 登入方式 → 啟用 **Google**。
2. Authentication → 設定 → 已授權網域 → 新增 `yuhsuanlin0099.github.io`。

## 三、推上 GitHub Pages

1. 把這個資料夾的檔案 push 到 `trueAsciiInteraction` repo 的 `main` 分支根目錄。
2. repo 的 Settings → Pages → Source 選 `Deploy from a branch`、`main`、`/ (root)`，按 Save。
3. 約一分鐘後打開 https://yuhsuanlin0099.github.io/trueAsciiInteraction/

## 四、現場使用

- 展示頁用 Chrome 打開，按 **F** 或雙擊畫面進入全螢幕。
- 每 15 秒一個循環：程式碼 → 主標 → 留言網址提示（停 6 秒）。
- 新訊息送出後約 1 秒內，大螢幕中央跳出綠底的 `INCOMING MESSAGE #編號` 停 6 秒；手機會顯示同一個編號。之後訊息會出現在捲動的程式碼裡，最新 3 則是綠底。
- 管理頁按「隱藏」，訊息會立刻從大螢幕消失；按「恢復」可重新顯示。

## 防護

- 每則最多 60 字、暱稱最多 12 字（由安全規則強制）。
- 送出前和顯示時都會過濾常見髒話。
- 同一支手機每 30 秒只能送一則（存在瀏覽器裡，換瀏覽器可以繞過，主要靠管理頁把關）。
- 一般人只能新增訊息，不能修改、刪除，也讀不到被隱藏的訊息。
