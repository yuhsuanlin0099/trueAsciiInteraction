// Firebase 與網站設定
export const firebaseConfig = {
  apiKey: "AIzaSyDy2j8RUfSIZ-zeMvs_viXBUwqlhEfCpRs",
  authDomain: "nie-poster.firebaseapp.com",
  projectId: "nie-poster",
  storageBucket: "nie-poster.firebasestorage.app",
  messagingSenderId: "34076204105",
  appId: "1:34076204105:web:27d320d6e1c6f0ef867398",
};
export const FB = "https://www.gstatic.com/firebasejs/13.4.0";
// 管理員：用 Google 帳號的 UID 判斷（不公開 email）
export const ADMIN_UID = "q5NEsbMCLWPh3QkqmKX234hbjq43";
// App Check：Fraud Defense（reCAPTCHA Enterprise）網站金鑰，公開沒關係
export const RECAPTCHA_KEY = "6LcIOEAuAAAAAPLg92ZTvYVBznqzXakaP42FkVSP";

// 初始化 Firebase＋App Check（三個頁面共用）
export async function initFirebase() {
  const { initializeApp } = await import(`${FB}/firebase-app.js`);
  const app = initializeApp(firebaseConfig);
  try {
    // 本機測試（Live Server）時改用除錯權杖：Console 會印出一串權杖，到 Firebase App Check 登記後即可測試
    if (["localhost", "127.0.0.1"].includes(location.hostname)) self.FIREBASE_APPCHECK_DEBUG_TOKEN = true;
    const { initializeAppCheck, ReCaptchaEnterpriseProvider } = await import(`${FB}/firebase-app-check.js`);
    initializeAppCheck(app, { provider: new ReCaptchaEnterpriseProvider(RECAPTCHA_KEY), isTokenAutoRefreshEnabled: true });
  } catch (e) {
    console.warn("App Check unavailable", e);
  }
  return app;
}

// ---- 內容過濾 ----
// 會比對「去掉空格符號、全形轉半形、數字符號還原成字母、重複字縮減」之後的內容，所以「幹 . 你」「f*ck」「$h1t」都抓得到
const BAD_SUBSTR = [
  // 中文
  "幹你", "幹妳", "幹您", "幹拎", "幹恁", "姦你", "操你", "操妳", "肏", "靠北", "靠杯", "靠腰", "靠夭",
  "雞掰", "機掰", "雞巴", "機巴", "屌你", "去死", "死全家", "智障", "白癡", "白痴", "腦殘", "低能", "智缺",
  "廢物", "賤人", "賤貨", "婊子", "三小", "啥小", "你娘", "他媽", "媽的", "王八蛋", "混蛋", "娘炮", "死gay",
  "支那", "黑鬼", "屁眼", "做愛", "打砲", "約砲", "奶子", "陰莖", "雞雞", "口交", "強姦", "性交", "裸照", "色情",
  // 注音、拼音
  "ㄍㄋㄋ", "ㄍㄢˋ", "ㄎㄅ", "ㄐㄅ", "ㄙㄒㄧㄠˇ", "ganniniang", "caonima",
  // 英文
  "fuck", "shit", "bitch", "bastard", "asshole", "cunt", "pussy", "whore", "slut", "nigger", "nigga",
  "faggot", "retard", "penis", "porn", "dildo", "wanker", "twat", "jerkoff", "fck", "fuk", "fxck", "phuck", "motherf",
];
// 太短、容易誤判的字，只在「整個詞」時才擋（例如 sb 不會擋到 usb）
const BAD_WORDS_EXACT = ["wtf", "stfu", "fck", "fk", "fu", "sb", "cnm", "nmsl", "gnn", "cock", "rape", "sex", "kys", "milf"];
const LEET = { "0": "o", "1": "i", "!": "i", "3": "e", "4": "a", "@": "a", "$": "s", "5": "s", "7": "t", "+": "t", "|": "l" };
const squash = (s) => s.replace(/(.)\1+/gu, "$1");
function leet(s) {
  return String(s || "").normalize("NFKC").toLowerCase().replace(/[01!34@$57+|]/g, (c) => LEET[c] || c);
}
// 只留下文字（中英文、注音），其他全部去掉
const lettersOnly = (s) => s.replace(/[^\p{L}\p{N}㄀-ㄯˊˇˋ˙]/gu, "");
const SUB_N = BAD_SUBSTR.map((w) => squash(lettersOnly(leet(w))));
const EXACT_N = BAD_WORDS_EXACT.map((w) => squash(w));
export function hasBad(s) {
  const L = leet(s), flat = squash(lettersOnly(L));
  if (SUB_N.some((w) => w && flat.includes(w))) return true;
  const tokens = L.split(/[^a-z]+/).filter(Boolean).map(squash);
  return tokens.some((t) => EXACT_N.includes(t));
}
// 顯示時：整則含不當字詞就換成提示，不顯示原文
export const FILTERED = "（此留言含不當字詞，已由系統過濾）";
export function mask(s) { return hasBad(s) ? FILTERED : String(s || ""); }

// 清掉會弄亂畫面的字元：控制字元、反轉方向字元、零寬字元；疊太多層的變音符號只留 2 層
export function sanitize(s) {
  return String(s || "")
    .normalize("NFC")
    .replace(/[\u0000-\u0008\u000B-\u001F\u007F-\u009F]/g, "")
    .replace(/[​-‏‪-‮⁠-⁯﻿­]/g, "")
    .replace(/(\p{M}{2})\p{M}+/gu, "$1")
    .replace(/\s+/g, " ")
    .trim();
}
// 遮蔽個資：email、網址、電話、@帳號
const HIDE = "[已遮蔽]";
export function redact(s) {
  return String(s || "")
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, HIDE)
    .replace(/(https?:\/\/|www\.)\S+/gi, HIDE)
    .replace(/\b[\w-]+\.(com|net|org|tw|io|me|cc|co|app|dev|xyz|link|ly)(\/\S*)?\b/gi, HIDE)
    .replace(/(\+?\d[\d\s-]{6,}\d)/g, (m) => (m.replace(/\D/g, "").length >= 8 ? HIDE : m))
    .replace(/@[A-Za-z0-9_.]{2,}/g, HIDE);
}
// 送出前、顯示前都會經過這一道
export const clean = (s) => mask(redact(sanitize(s)));
export const cleanNick = (s) => { const n = redact(sanitize(s)); return hasBad(n) ? "" : n; };

// ---- 時間規則（要跟安全規則一致）----
export const LIMIT_SECONDS = 30; // 每支手機 30 秒一則
export const LIMIT_PER_DAY = 10; // 每支手機每天最多 10 則
// 夜間審核：台北時間 22:00–08:00（= UTC 14:00–24:00）
export const isNight = (ms = Date.now()) => new Date(ms).getUTCHours() >= 14;
// 台北時間的「第幾天」，用來計算每日上限
export const dayIndex = (ms = Date.now()) => Math.floor((ms + 8 * 3600 * 1000) / 86400000);

// 訊息編號：用文件 ID 前 5 碼，手機和大螢幕顯示同一個
export const msgCode = (id) => id.slice(0, 5).toUpperCase();
