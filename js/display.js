import { firebaseConfig, FB, msgCode, mask } from './config.js';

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
let messages = [];

function buildCode() {
  const code = BASE_CODE.slice();
  const at = code.indexOf('       └─ LUMEN > 0') + 1;
  const block = ['', '> tail -f ./messages.log', ''];
  const recent = messages.slice(-8), hi = {};
  if (!recent.length) block.push('  (waiting for messages ...)');
  recent.forEach((m, i) => {
    if (i >= recent.length - 3) hi[m.no] = true;          // 最新 3 則：綠底
    const lines = eng.wrapCols(m.text, 46);
    block.push(`[MSG ${m.no}] ${m.nick || 'GUEST'}：${lines[0]}`);
    for (let k = 1; k < lines.length; k++) block.push('           ' + lines[k]);
  });
  code.splice(at, 0, ...block);
  return { code, hi };
}
function refresh() { const b = buildCode(); eng.setCode(b.code, b.hi); }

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
      if (ready) snap.docChanges().forEach(ch => {
        if (ch.type === 'added') { const m = list.find(x => x.id === ch.doc.id); if (m) eng.pushAlert(m); }
        if (ch.type === 'removed') eng.dropAlert(ch.doc.id);
      });
      messages = list; ready = true;
    }, (err) => console.warn('Firestore error', err));
  } catch (e) { console.warn('Firebase unavailable; poster runs without live messages', e); }
})();

// QR code（qrcode-generator 由 CDN 載入；失敗時只顯示網址）
try {
  const q = qrcode(0, 'M'); q.addData('https://yuhsuanlin0099.github.io/trueAsciiInteraction/send.html'); q.make();
  const n = q.getModuleCount(), m = [];
  for (let r = 0; r < n; r++) { const row = []; for (let c = 0; c < n; c++) row.push(q.isDark(r, c)); m.push(row); }
  eng.setQR(m);
} catch (e) {
  console.warn('QR library unavailable; showing URL instead', e);
  document.getElementById('url').classList.remove('is-hidden');
}

let start = performance.now(), lastT = 0;
refresh();
function frame(now) {
  const t = ((now - start) / 1000) % eng.LOOP;
  if (t < lastT) refresh();
  lastT = t;
  const u = eng.draw(ctx, t);
  const alerting = eng.drawAlert(ctx, now / 1000);
  tt.classList.toggle('is-hidden', !u.show || alerting);
  nm.classList.toggle('is-hidden', !u.name || alerting);
  sb.classList.toggle('is-hidden', !u.sub || alerting);
  u.chars.forEach((c, k) => { const s = tcs[k]; if (s.textContent !== c.ch) s.textContent = c.ch; s.classList.toggle('scr', !c.on); });
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__poster = { eng, refresh, setMessages: (m) => { messages = m; refresh(); } };
