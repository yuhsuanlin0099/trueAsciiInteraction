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

- 展示頁用瀏覽器打開，按 **F** 或雙擊畫面進入全螢幕。
- 畫面上方固定十件作品清單，下面是留言板：**新的在最上方**，最新 1 則是螢光綠底深色字；一頁大約 13 則。
- 新訊息送出後約 1 秒內：中央跳出綠色 `INCOMING MESSAGE ／ 新留言 #編號` 大框 6 秒，接著在留言板最上方打字出現，加上 `NEW 新留言` 對焦框；手機會顯示同一個編號。
- 一輪 75 秒：穿插動畫 15 秒（作品清單與程式碼 → 主標解碼 → 「有話想對聶永真說？」＋大 QR）→ 最新一頁 20 秒 → `cat` 重播較早的留言最多 25 秒（分批輪流）→ 最新一頁 → 再穿插。
- 重播只在留言多於一頁、且距離上一則新訊息超過 45 秒時才會跑；有新訊息時，穿插動畫和重播都會立刻中斷，並重新計算 60 秒。
- 用手機（寬度小於 600px）打開展示頁時，留言板文字放大 2 倍、不顯示作品清單（穿插動畫照常）。
- 管理頁按「隱藏」，訊息會立刻從大螢幕消失；按「顯示」可重新顯示。
- 測試：在展示頁按 F12 打開 Console：`__poster.demo()` 模擬一則新訊息、`__poster.skip()` 跳過穿插動畫、`__poster.replayNow()` 立刻重播（都不會寫進資料庫）。

## 五、門口 LED（1024×1536，用筆電 HDMI 輸出）

LED 會把筆電輸出的整張橫畫面硬塞進直式面板，所以要用 **LED 模式**：網址加 `?led`。網頁會先反向拉伸，經過 LED 擠壓後剛好變回正確比例。一般網址完全不受影響。

1. 筆電接 HDMI，Windows 按 **Win + P** 選「**僅第二個螢幕**」（筆電螢幕會關掉，只輸出到 LED）。
2. 先打開校正頁 `…/trueAsciiInteraction/led-test.html`，按 **F11** 全螢幕。中間的圓是正圓、格子是正方形、四個角的文字都看得到，就代表比例正確。
3. 再打開 `…/trueAsciiInteraction/index.html?led`，按 **F11** 全螢幕。
4. Windows「設定 → 系統 → 電源」：接上電源時「關閉螢幕」和「睡眠」都設為「永不」，並插著充電器。
- LED 模式：留言文字放大約 1.5 倍、留言板時不顯示作品清單（穿插動畫照常），角落標籤與日期地點也放大。
- 筆電螢幕上看到的畫面會被拉寬，這是正常的；只看 LED 上的樣子。

## 防護

- **App Check（Fraud Defense／reCAPTCHA Enterprise）**：只接受從這個網站送出的請求，擋掉用程式直接灌訊息。金鑰在 `js/config.js` 的 `RECAPTCHA_KEY`。
- **安全規則**（`firestore.rules`）：一般人只能新增訊息（1–60 字、不能只有空白、暱稱最多 12 字、伺服器時間），讀不到被隱藏的訊息，不能修改或刪除；管理員用 **UID** 判斷，只能改 `hidden` 和現場開關。
- **現場開關**（管理頁）：
  - **緊急暫停**：開啟後，新留言先停在管理頁，按「顯示」才會上大螢幕（由安全規則強制）。
  - **關閉留言**：留言頁顯示「活動已結束」，規則也會拒絕新留言。
- **內容過濾**（送出前、顯示前各一次）：遮蔽電話、email、網址、`@帳號`；清掉隱形字元、反轉方向字元、疊太多層的變音符號；常見髒話變成 `#`。
- **外部套件**：QR code 套件加了 SRI 驗證，檔案被竄改就不會載入（改用網址備案）。
- **斷線提示**：展示頁斷線時右上角顯示 `● 離線 OFFLINE`。
- **伺服器限流**：每支手機用匿名登入取得一個身分，安全規則強制每 30 秒一則、每天最多 10 則（`limits` 集合）。
- **夜間自動審核**：台北時間 22:00–08:00 的新留言自動隱藏，早上到管理頁按「顯示」（由安全規則判斷伺服器時間）。
- **不當字詞**：比對前會去掉空格符號、全形轉半形、數字符號還原（`$h1t`→shit）、重複字縮減；送出時直接拒絕，顯示時整則換成「此留言含不當字詞，已由系統過濾」。清單在 `js/config.js` 的 `BAD_SUBSTR`、`BAD_WORDS_EXACT`，可以自行增減。
- **留言須知**：留言頁輸入框上方有須知，夜間時段另外提示。

### 需要在 Firebase 開啟：匿名登入
Authentication → 登入方式 → 新增供應商 → **匿名** → 啟用。沒開的話留言頁會送不出去。

## 開啟 App Check 強制執行（推上 GitHub、測試正常後再做）

1. https://console.firebase.google.com/project/nie-poster/appcheck → **API** 分頁。
2. 先看 **Cloud Firestore** 的請求指標：「已驗證」的比例應該接近 100%。
3. 點 **Cloud Firestore** → **強制執行**。再對 **Authentication** 做一次。
4. 生效約需 15 分鐘。之後用手機留言、展示頁、管理頁各測一次。

本機用 Live Server 測試時，Console 會印出一串 App Check 除錯權杖；到 App Check → 應用程式 → 選單「管理除錯權杖」新增它，本機才能通過。

## 平常（無人看守時）

- 每天早上、傍晚各打開一次管理頁：點「未顯示／待審核」把夜間留言看過、按「顯示」；點「今天」快速瀏覽當天留言。

## 活動當天

- 安排一個人用手機開著管理頁，有不當留言就按「隱藏」；狀況失控時按「緊急暫停」。
- 展示頁開好後不要重新整理；準備手機熱點當網路備援。

## 活動後

1. **關閉留言**：管理頁按「關閉留言」。
2. **備份**：Firestore → 資料 → `messages` 集合，可以逐筆查看；需要完整匯出時，用 Google Cloud 的 Firestore 匯出功能，或請工作人員協助。
3. **刪除資料**：確認備份後，在 Firestore → 資料 → `messages` 集合旁的選單選「刪除集合」。
4. **下線**（選擇性）：GitHub repo → Settings → Pages → Source 改成 None。
