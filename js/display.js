import { firebaseConfig, FB, msgCode, mask } from './config.js';

// ---- 畫面縮放與全螢幕 ----
const stage = document.getElementById('stage');
function fit() { const s = Math.min(innerWidth / 1080, innerHeight / 1920); stage.style.transform = `translate(-50%, -50%) scale(${s})`; }
addEventListener('resize', fit); fit();
const fs = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {});
addEventListener('keydown', (e) => { if (e.key.toLowerCase() === 'f') fs(); });
addEventListener('dblclick', fs);

const eng = makeGlowPoster(BASE_CODE);
const ctx = document.getElementById('cv').getContext('2d');
const tcs = document.querySelectorAll('.tc');
const tt = document.getElementById('tt'), nm = document.getElementById('nm'), sb = document.getElementById('sb');

// ---- QR code（qrcode-generator 由 CDN 載入；失敗時改顯示網址） ----
try {
  const q = qrcode(0, 'M'); q.addData('https://yuhsuanlin0099.github.io/trueAsciiInteraction/send.html'); q.make();
  const n = q.getModuleCount(), m = [];
  for (let r = 0; r < n; r++) { const row = []; for (let c = 0; c < n; c++) row.push(q.isDark(r, c)); m.push(row); }
  eng.setQR(m);
} catch (e) {
  console.warn('QR library unavailable; showing URL instead', e);
  document.getElementById('url').classList.remove('is-hidden');
}

// ---- 狀態 ----
const INTERLUDE = 15;     // 完整原版動畫：作品清單與程式碼 → 主標 → 留言提示＋大 QR
const GAP = 90;           // 每 90 秒穿插一次；有新訊息就重新計算
const TAKEOVER = 6;       // 綠色大框停留秒數
const HOLD = 20;          // 留言多於一頁時：停在最新 20 秒，再從頭慢慢捲一次
const ROLL_STEP = 0.5;    // 捲動速度：每 0.5 秒一行
const now = () => performance.now() / 1000;
let messages = [];
let mode = 'interlude', interStart = now(), nextInter = Infinity;
let newId = null, newStart = 0, alertsEnd = 0;
let roll = { phase: 'hold', since: now(), top: null };

function onNewMessage(m) {
  const c = now();
  eng.pushAlert(m);
  alertsEnd = Math.max(alertsEnd, c) + TAKEOVER;
  newId = m.id; newStart = alertsEnd;
  nextInter = alertsEnd + GAP;
  if (mode === 'interlude') mode = 'board';              // 立即中斷穿插動畫
  roll = { phase: 'hold', since: alertsEnd, top: null };  // 回到最新
}

// ---- Firebase 即時訊息 ----
(async () => {
  try {
    const { initializeApp } = await import(`${FB}/firebase-app.js`);
    const { getFirestore, collection, query, where, onSnapshot } = await import(`${FB}/firebase-firestore.js`);
    const db = getFirestore(initializeApp(firebaseConfig));
    let ready = false;
    onSnapshot(query(collection(db, 'messages'), where('hidden', '==', false)), (snap) => {
      const list = [];
      snap.forEach(d => { const v = d.data({ serverTimestamps: 'estimate' }); list.push({ id: d.id, no: msgCode(d.id), text: mask(v.text), nick: mask(v.nick).trim(), ts: v.createdAt ? v.createdAt.toMillis() : Date.now() }); });
      list.sort((a, b) => a.ts - b.ts);
      messages = list;
      if (ready) snap.docChanges().forEach(ch => {
        if (ch.type === 'added') { const m = list.find(x => x.id === ch.doc.id); if (m) onNewMessage(m); }
        if (ch.type === 'removed') { eng.dropAlert(ch.doc.id); if (newId === ch.doc.id) newId = null; }
      });
      ready = true;
    }, (err) => console.warn('Firestore error', err));
  } catch (e) { console.warn('Firebase unavailable; board runs without live messages', e); }
})();

// ---- 留言多於一頁時的自動捲動 ----
function updateRoll(c) {
  const { total, rows } = eng.boardInfo(messages);
  if (total <= rows) { roll = { phase: 'hold', since: c, top: null }; return null; }
  if (roll.phase === 'hold') {
    if (c - roll.since > HOLD) roll = { phase: 'roll', since: c, top: 0 };
    return null;
  }
  const top = Math.floor((c - roll.since) / ROLL_STEP);
  if (top >= total - rows) { roll = { phase: 'hold', since: c, top: null }; return null; }
  return top;
}

// ---- 主迴圈 ----
function frame() {
  const c = now();
  if (mode === 'interlude' && c - interStart >= INTERLUDE) { mode = 'board'; nextInter = c + GAP; roll = { phase: 'hold', since: c, top: null }; }
  if (mode === 'board' && c >= nextInter && c >= alertsEnd) { mode = 'interlude'; interStart = c; }
  let ui = { show: false, name: false, sub: false, chars: [] };
  if (mode === 'interlude') ui = eng.draw(ctx, c - interStart);
  else { eng.drawBoard(ctx, c, messages, { top: updateRoll(c), newId, newStart }); eng.drawSmallQR(ctx); }
  const alerting = eng.drawAlert(ctx, c);
  tt.classList.toggle('is-hidden', !ui.show || alerting);
  nm.classList.toggle('is-hidden', !ui.name || alerting);
  sb.classList.toggle('is-hidden', !ui.sub || alerting);
  ui.chars.forEach((ch, k) => { const s = tcs[k]; if (s.textContent !== ch.ch) s.textContent = ch.ch; s.classList.toggle('scr', !ch.on); });
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// 測試用：在 console 輸入 __poster.demo() 會模擬一則新訊息
window.__poster = {
  eng,
  setMessages: (m) => { messages = m; },
  demo: (text = '這是一則測試訊息，看看會不會立即出現在留言板上。', nick = 'TEST') => {
    const m = { id: 'demo' + Date.now(), no: 'DEMO', text, nick, ts: Date.now() };
    messages = [...messages, m]; onNewMessage(m);
  }
};
