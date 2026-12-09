import { initFirebase, FB, msgCode, clean, cleanNick } from './config.js';
import { setLogMessages, setLogEnabled } from './log.js';

// ---- 畫面縮放與全螢幕 ----
const stage = document.getElementById('stage'), hero = document.getElementById('hero');
// LED 模式（網址加 ?led）：LED 會把筆電輸出的整張橫畫面硬塞進 1024×1536 的直式面板。
// 這裡先在 1024×1536 的虛擬畫面排版，再把它反向拉伸到撐滿視窗，經過 LED 擠壓後剛好變回正確比例。
const LED = new URLSearchParams(location.search).has('led');
const LED_W = 1024, LED_H = 1536;
if (LED) document.body.classList.add('is-led');
function fit() {
  if (LED) hero.style.transform = `scale(${innerWidth / LED_W}, ${innerHeight / LED_H})`;
  const w = LED ? LED_W : hero.clientWidth, h = LED ? LED_H : hero.clientHeight;
  const s = Math.min(w / 1080, h / 1920);
  stage.style.transform = `translate(-50%, -50%) scale(${s})`;
}
addEventListener('resize', fit); fit();
const fs = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {});
addEventListener('keydown', (e) => { if (e.key.toLowerCase() === 'f') fs(); });
addEventListener('dblclick', () => { if (LED || !mq.matches) fs(); }); // 手機點兩下不切全螢幕

const eng = makeGlowPoster(BASE_CODE);
// 手機（寬度 < 600px）：留言板文字放大 2 倍、收起作品清單
const mq = matchMedia('(max-width: 599px)');
const applyMobile = () => {
  if (LED) { eng.setLayout('led'); setLogEnabled(false); fit(); return; } // LED 模式不受手機版判斷影響
  eng.setMobile(mq.matches); document.body.classList.toggle('is-mobile', mq.matches); setLogEnabled(mq.matches); fit();
};
mq.addEventListener('change', applyMobile); applyMobile();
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

// ---- 狀態與時間安排（一輪 75 秒）----
// 0:00 穿插動畫 15 秒 → 0:15 最新一頁 20 秒 → 0:35 cat 重播最多 25 秒 → 1:00 最新一頁 15 秒 → 再穿插
const INTERLUDE = 15;       // 原版動畫：作品清單與程式碼 → 主標 → 留言提示＋大 QR
const GAP = 60;             // 留言板停留 60 秒後穿插一次；有新訊息就重新計算
const TAKEOVER = 6;         // 綠色大框停留秒數
const REPLAY_AT = 20;       // 回到留言板 20 秒後開始重播較早的留言
const REPLAY_MAX = 25;      // 每次重播最多 25 秒
const QUIET_AFTER_NEW = 45; // 新訊息後 45 秒內不重播
const now = () => performance.now() / 1000;
let messages = [];
let mode = 'interlude', interStart = now(), nextInter = Infinity, boardStart = 0;
let newId = null, newStart = 0, alertsEnd = 0, lastNewAt = -999;
let replay = null, replayDoneThisCycle = false, replayCursor = null;

function enterBoard(c) { mode = 'board'; boardStart = c; replay = null; }
function onNewMessage(m) {
  const c = now();
  eng.pushAlert(m);
  alertsEnd = Math.max(alertsEnd, c) + TAKEOVER;
  newId = m.id; newStart = alertsEnd; lastNewAt = c;
  nextInter = alertsEnd + GAP;
  enterBoard(c);                                   // 立即中斷穿插動畫或重播
  replayDoneThisCycle = false;
}

// 決定這次要重播哪幾則（分批輪流；最新一頁本來就看得到，從下一則開始）
function nextReplay(c) {
  const page = eng.pageCount(messages), total = messages.length;
  if (total <= page) return null;
  if (replayCursor == null || replayCursor < page || replayCursor >= total) replayCursor = page;
  let count = 1;
  while (replayCursor + count < total && eng.replayDuration(messages, { from: replayCursor, count: count + 1 }) <= REPLAY_MAX) count++;
  const rp = { from: replayCursor, count, start: c };
  replayCursor += count;
  return rp;
}

// ---- 斷線提示 ----
const net = document.getElementById('net');
function setNet(ok) { net.classList.toggle('is-hidden', ok); }
addEventListener('offline', () => setNet(false));
addEventListener('online', () => setNet(true));
setNet(navigator.onLine);

// ---- Firebase 即時訊息 ----
(async () => {
  try {
    const app = await initFirebase();
    const { getFirestore, collection, query, where, onSnapshot } = await import(`${FB}/firebase-firestore.js`);
    const db = getFirestore(app);
    let ready = false;
    onSnapshot(query(collection(db, 'messages'), where('hidden', '==', false)), (snap) => {
      const list = [];
      snap.forEach(d => { const v = d.data({ serverTimestamps: 'estimate' }); list.push({ id: d.id, no: msgCode(d.id), text: clean(v.text), nick: cleanNick(v.nick), ts: v.createdAt ? v.createdAt.toMillis() : Date.now() }); });
      list.sort((a, b) => a.ts - b.ts);
      messages = list;
      setLogMessages(list);
      if (ready) snap.docChanges().forEach(ch => {
        if (ch.type === 'added') { const m = list.find(x => x.id === ch.doc.id); if (m) onNewMessage(m); }
        if (ch.type === 'removed') { eng.dropAlert(ch.doc.id); if (newId === ch.doc.id) newId = null; }
      });
      ready = true;
    }, (err) => { console.warn('Firestore error', err); setNet(false); });
  } catch (e) { console.warn('Firebase unavailable; board runs without live messages', e); }
})();

// ---- 主迴圈 ----
function frame() {
  const c = now();
  if (mode === 'interlude' && c - interStart >= INTERLUDE) { enterBoard(c); nextInter = c + GAP; replayDoneThisCycle = false; }
  if (mode !== 'interlude' && c >= nextInter && c >= alertsEnd) { mode = 'interlude'; interStart = c; replay = null; }
  if (mode === 'board' && !replayDoneThisCycle && c >= alertsEnd
      && c - boardStart >= REPLAY_AT && c - lastNewAt >= QUIET_AFTER_NEW && nextInter - c > 12) {
    replayDoneThisCycle = true;
    replay = nextReplay(c);
    if (replay) mode = 'replay';
  }
  let ui = { show: false, name: false, sub: false, chars: [] };
  if (mode === 'interlude') ui = eng.draw(ctx, c - interStart);
  else if (mode === 'replay') {
    const done = eng.drawReplay(ctx, c, messages, replay);
    eng.drawSmallQR(ctx);
    if (done || c - replay.start > REPLAY_MAX + 2) enterBoard(c);
  } else { eng.drawBoard(ctx, c, messages, { newId, newStart }); eng.drawSmallQR(ctx); }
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
  setMessages: (m) => { messages = m; setLogMessages(m); },
  skip: () => { const c = now(); enterBoard(c); nextInter = c + GAP; },          // 跳過穿插動畫
  replayNow: () => { const c = now(); replay = nextReplay(c); if (replay) mode = 'replay'; }, // 立刻重播
  demo: (text = '這是一則測試訊息，看看會不會立即出現在留言板上。', nick = 'TEST') => {
    const m = { id: 'demo' + Date.now(), no: 'DEMO', text, nick, ts: Date.now() };
    messages = [...messages, m]; setLogMessages(messages); onNewMessage(m);
  }
};

// 滑鼠停止移動 3 秒後隱藏游標，移動或按鍵時再出現
(() => {
  const root = document.documentElement;
  let t;
  const wake = () => {
    root.classList.remove('cursor-idle');
    clearTimeout(t);
    t = setTimeout(() => root.classList.add('cursor-idle'), 3000);
  };
  ['mousemove', 'mousedown', 'keydown', 'wheel'].forEach((e) => addEventListener(e, wake, { passive: true }));
  wake();
})();
