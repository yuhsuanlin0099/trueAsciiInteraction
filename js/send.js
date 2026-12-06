import { firebaseConfig, FB, msgCode, hasBad } from './config.js';
const { initializeApp } = await import(`${FB}/firebase-app.js`);
const { getFirestore, collection, addDoc, serverTimestamp } = await import(`${FB}/firebase-firestore.js`);
const db = getFirestore(initializeApp(firebaseConfig));

const f = document.getElementById('f'), text = document.getElementById('text'), nick = document.getElementById('nick');
const go = document.getElementById('go'), log = document.getElementById('log'), count = document.getElementById('count');
const cool = document.getElementById('cool'), done = document.getElementById('done');
const WAIT = 30000;
text.addEventListener('input', () => { count.textContent = text.value.length + ' / 60'; });
function left() { let last = 0; try { last = +localStorage.getItem('lastSend') || 0; } catch (e) {} return Math.max(0, WAIT - (Date.now() - last)); }
function tick() { const l = left(); go.disabled = l > 0; cool.textContent = l > 0 ? `${Math.ceil(l / 1000)}s 後可再送出` : ''; if (l > 0) setTimeout(tick, 500); }
tick();
f.addEventListener('submit', async (e) => {
  e.preventDefault();
  const t = text.value.trim(), n = nick.value.trim();
  if (!t) { log.textContent = '[FAIL] 請先輸入內容'; text.focus(); return; }
  if (t.length > 60 || n.length > 12) { log.textContent = '[FAIL] 字數超過上限'; return; }
  if (hasBad(t) || hasBad(n)) { log.textContent = '[FAIL] 內容含不適當字詞，請修改後再送出'; return; }
  if (left() > 0) return;
  go.disabled = true; log.textContent = '[ .. ] 傳送中 ...';
  try {
    const ref = await addDoc(collection(db, 'messages'), { text: t, nick: n, createdAt: serverTimestamp(), hidden: false });
    try { localStorage.setItem('lastSend', String(Date.now())); } catch (e2) {}
    log.textContent = '';
    done.innerHTML = '';
    const a = document.createElement('span'); a.textContent = '[ OK ] 已送出，你的編號';
    const b = document.createElement('span'); b.className = 'done__no'; b.textContent = '#' + msgCode(ref.id);
    const c = document.createElement('span'); c.textContent = '請看門口螢幕上的綠色訊息框';
    done.append(a, b, c); done.classList.remove('is-hidden');
    text.value = ''; count.textContent = '0 / 60';
  } catch (err) {
    console.warn(err); log.textContent = '[FAIL] 傳送失敗，請稍後再試';
  }
  tick();
});
