// Firebase 與網站設定
export const firebaseConfig = {
  apiKey: "AIzaSyDy2j8RUfSIZ-zeMvs_viXBUwqlhEfCpRs",
  authDomain: "nie-poster.firebaseapp.com",
  projectId: "nie-poster",
  storageBucket: "nie-poster.firebasestorage.app",
  messagingSenderId: "34076204105",
  appId: "1:34076204105:web:27d320d6e1c6f0ef867398"
};
export const FB = "https://www.gstatic.com/firebasejs/13.4.0";
export const ADMIN_EMAIL = "bonjour0099@gmail.com";
export const BAD_WORDS = ["幹你", "幹妳", "幹您", "幹拎", "操你", "操妳", "靠北", "靠杯", "靠腰", "雞掰", "機掰", "雞巴", "屌你", "去死", "智障", "白癡", "白痴", "腦殘", "廢物", "賤人", "婊子", "fuck", "shit", "bitch", "cunt", "dick", "asshole"];
// 訊息編號：用文件 ID 前 4 碼，手機和大螢幕顯示同一個
export const msgCode = (id) => id.slice(0, 4).toUpperCase();
export function hasBad(s) { const low = String(s || '').toLowerCase(); return BAD_WORDS.some(w => low.includes(w.toLowerCase())); }
export function mask(s) { let o = String(s || ''); BAD_WORDS.forEach(w => { o = o.replace(new RegExp(w, 'gi'), m => '#'.repeat(m.length)); }); return o; }
