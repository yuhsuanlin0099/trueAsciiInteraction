import { initFirebase, FB, ADMIN_UID, msgCode, dayIndex } from "./config.js";
const app = await initFirebase();
const { getFirestore, collection, onSnapshot, doc, updateDoc, setDoc } = await import(`${FB}/firebase-firestore.js`);
const { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } = await import(`${FB}/firebase-auth.js`);
const db = getFirestore(app), auth = getAuth(app);

const rows = document.getElementById("rows"), who = document.getElementById("who");
const bin = document.getElementById("in"), bout = document.getElementById("out");
const panel = document.getElementById("panel"), bPause = document.getElementById("pause"), bClose = document.getElementById("close");
const sPause = document.getElementById("pause-state"), sClose = document.getElementById("close-state");
let unsub = [], settings = { paused: false, closed: false }, all = [], filter = "all";
const filterBtns = [...document.querySelectorAll(".filters button")];
filterBtns.forEach((b) => b.addEventListener("click", () => {
  filter = b.dataset.f;
  filterBtns.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  renderRows();
}));
function renderRows() {
  const today = dayIndex();
  const list = all.filter((m) => filter === "pending" ? m.hidden : filter === "today" ? dayIndex(m.ts) === today : true);
  rows.innerHTML = list.map((m) => `<tr class="${m.hidden ? "off" : ""}"><td class="c-no mono">#${esc(msgCode(m.id))}</td><td class="c-time mono">${new Date(m.ts).toLocaleString("zh-TW", { hour12: false, month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" })}</td><td class="c-nick">${esc(m.nick) || "GUEST"}</td><td class="c-text">${esc(m.text)}</td><td class="c-act"><button type="button" data-id="${esc(m.id)}" data-h="${m.hidden ? 1 : 0}">${m.hidden ? "顯示" : "隱藏"}</button></td></tr>`).join("") || note(filter === "all" ? "還沒有訊息。" : "沒有符合的訊息。");
}

bin.onclick = () => signInWithPopup(auth, new GoogleAuthProvider()).catch((e) => { who.textContent = "登入失敗：" + e.code; });
bout.onclick = () => signOut(auth);
const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const note = (msg) => `<tr><td colspan="5" class="muted">${msg}</td></tr>`;

function renderSettings() {
  sPause.textContent = settings.paused ? "開啟中：新留言要按「顯示」才會上螢幕" : "關閉：新留言直接上螢幕";
  bPause.textContent = settings.paused ? "解除暫停" : "緊急暫停";
  sClose.textContent = settings.closed ? "已關閉：留言頁顯示「活動已結束」" : "開放中";
  bClose.textContent = settings.closed ? "重新開放留言" : "關閉留言";
  panel.classList.toggle("is-alert", settings.paused || settings.closed);
}
async function saveSettings(next) {
  try { await setDoc(doc(db, "settings", "app"), { paused: !!next.paused, closed: !!next.closed }); }
  catch (err) { who.textContent = "設定失敗：" + err.code; }
}
bPause.onclick = () => saveSettings({ ...settings, paused: !settings.paused });
bClose.onclick = () => {
  if (!settings.closed && !confirm("確定要關閉留言嗎？留言頁會顯示「活動已結束」。")) return;
  saveSettings({ ...settings, closed: !settings.closed });
};

onAuthStateChanged(auth, (u) => {
  unsub.forEach((f) => f()); unsub = [];
  bin.hidden = !!u; bout.hidden = !u;
  panel.classList.add("is-hidden");
  if (!u) { who.textContent = ""; rows.innerHTML = note("請先登入。"); return; }
  who.textContent = `${u.email}（UID：${u.uid}）`;
  if (u.uid !== ADMIN_UID) { rows.innerHTML = note("這個帳號沒有管理權限。"); return; }
  panel.classList.remove("is-hidden");
  unsub.push(onSnapshot(doc(db, "settings", "app"), (s) => {
    settings = { paused: false, closed: false, ...(s.exists() ? s.data() : {}) };
    renderSettings();
  }));
  unsub.push(onSnapshot(collection(db, "messages"), (snap) => {
    const list = [];
    snap.forEach((d) => { const v = d.data({ serverTimestamps: "estimate" }); list.push({ id: d.id, ...v, ts: v.createdAt ? v.createdAt.toMillis() : Date.now() }); });
    list.sort((a, b) => b.ts - a.ts);
    all = list; renderRows();
  }, (err) => { rows.innerHTML = note("讀取失敗：" + esc(err.code) + "（請確認安全規則已發布）"); }));
});

rows.addEventListener("click", async (e) => {
  const b = e.target.closest("button[data-id]"); if (!b) return;
  b.disabled = true;
  try { await updateDoc(doc(db, "messages", b.dataset.id), { hidden: b.dataset.h !== "1" }); }
  catch (err) { who.textContent = "操作失敗：" + err.code; b.disabled = false; }
});
