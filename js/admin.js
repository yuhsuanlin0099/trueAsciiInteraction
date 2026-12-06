import { firebaseConfig, FB, ADMIN_EMAIL, msgCode } from './config.js';
const { initializeApp } = await import(`${FB}/firebase-app.js`);
const { getFirestore, collection, onSnapshot, doc, updateDoc } = await import(`${FB}/firebase-firestore.js`);
const { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } = await import(`${FB}/firebase-auth.js`);
const app = initializeApp(firebaseConfig);
const db = getFirestore(app), auth = getAuth(app);
const rows = document.getElementById('rows'), who = document.getElementById('who');
const bin = document.getElementById('in'), bout = document.getElementById('out');
let unsub = null;
bin.onclick = () => signInWithPopup(auth, new GoogleAuthProvider()).catch(e => { who.textContent = '登入失敗：' + e.code; });
bout.onclick = () => signOut(auth);
const esc = (s) => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const note = (msg) => `<tr><td colspan="5" class="muted">${msg}</td></tr>`;
onAuthStateChanged(auth, (u) => {
  if (unsub) { unsub(); unsub = null; }
  bin.hidden = !!u; bout.hidden = !u;
  if (!u) { who.textContent = ''; rows.innerHTML = note('請先登入。'); return; }
  who.textContent = u.email;
  if (u.email !== ADMIN_EMAIL) { rows.innerHTML = note('這個帳號沒有管理權限。'); return; }
  unsub = onSnapshot(collection(db, 'messages'), (snap) => {
    const list = [];
    snap.forEach(d => { const v = d.data({ serverTimestamps: 'estimate' }); list.push({ id: d.id, ...v, ts: v.createdAt ? v.createdAt.toMillis() : Date.now() }); });
    list.sort((a, b) => b.ts - a.ts);
    rows.innerHTML = list.map(m => `<tr class="${m.hidden ? 'off' : ''}"><td class="c-no mono">#${msgCode(m.id)}</td><td class="c-time mono">${new Date(m.ts).toLocaleTimeString('zh-TW', { hour12: false })}</td><td class="c-nick">${esc(m.nick) || 'GUEST'}</td><td class="c-text">${esc(m.text)}</td><td class="c-act"><button type="button" data-id="${m.id}" data-h="${m.hidden ? 1 : 0}">${m.hidden ? '恢復' : '隱藏'}</button></td></tr>`).join('') || note('還沒有訊息。');
  }, (err) => { rows.innerHTML = note('讀取失敗：' + esc(err.code) + '（請確認安全規則已發布）'); });
});
rows.addEventListener('click', async (e) => {
  const b = e.target.closest('button[data-id]'); if (!b) return;
  b.disabled = true;
  try { await updateDoc(doc(db, 'messages', b.dataset.id), { hidden: b.dataset.h !== '1' }); }
  catch (err) { who.textContent = '操作失敗：' + err.code; b.disabled = false; }
});
