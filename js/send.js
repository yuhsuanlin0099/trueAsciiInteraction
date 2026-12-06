import { initFirebase, FB, msgCode, hasBad, clean, cleanNick, sanitize, isNight, dayIndex, LIMIT_SECONDS, LIMIT_PER_DAY } from "./config.js";
const app = await initFirebase();
const { getFirestore, collection, doc, getDoc, onSnapshot, writeBatch, serverTimestamp } = await import(`${FB}/firebase-firestore.js`);
const { getAuth, signInAnonymously, onAuthStateChanged } = await import(`${FB}/firebase-auth.js`);
const db = getFirestore(app), auth = getAuth(app);

const f = document.getElementById("f"), text = document.getElementById("text"), nick = document.getElementById("nick");
const go = document.getElementById("go"), log = document.getElementById("log"), count = document.getElementById("count");
const cool = document.getElementById("cool"), done = document.getElementById("done"), closedBox = document.getElementById("closed");
const nightBox = document.getElementById("night");

// 匿名身分：每支手機一個，用來計算 30 秒一則、每天 10 則
let uid = null;
onAuthStateChanged(auth, (u) => { uid = u ? u.uid : null; });
signInAnonymously(auth).catch((e) => console.warn("anonymous sign-in", e));

// 管理頁的開關：paused（先審核再顯示）、closed（停止留言）
let settings = { paused: false, closed: false };
onSnapshot(doc(db, "settings", "app"), (s) => {
  settings = { paused: false, closed: false, ...(s.exists() ? s.data() : {}) };
  f.classList.toggle("is-hidden", settings.closed);
  closedBox.classList.toggle("is-hidden", !settings.closed);
}, (err) => console.warn("settings", err));

function updateNight() { nightBox.classList.toggle("is-hidden", !isNight()); }
updateNight(); setInterval(updateNight, 60000);

text.addEventListener("input", () => { count.textContent = text.value.length + " / 60"; });
let lastLocal = 0;
try { lastLocal = +localStorage.getItem("lastSend") || 0; } catch (e) {}
function left() { return Math.max(0, LIMIT_SECONDS * 1000 - (Date.now() - lastLocal)); }
function tick() { const l = left(); go.disabled = l > 0; cool.textContent = l > 0 ? `${Math.ceil(l / 1000)}s 後可再送出` : ""; if (l > 0) setTimeout(tick, 500); }
tick();

async function send(t, n, hidden) {
  const limRef = doc(db, "limits", uid);
  const lim = await getDoc(limRef);
  const today = dayIndex();
  const prev = lim.exists() ? lim.data() : null;
  if (prev && prev.last && Date.now() - prev.last.toMillis() < LIMIT_SECONDS * 1000) throw { code: "too-soon" };
  const nextCount = prev && prev.day === today ? prev.count + 1 : 1;
  if (nextCount > LIMIT_PER_DAY) throw { code: "daily-limit" };
  const msgRef = doc(collection(db, "messages"));
  const batch = writeBatch(db);
  batch.set(limRef, { last: serverTimestamp(), day: today, count: nextCount });
  batch.set(msgRef, { text: t, nick: n, createdAt: serverTimestamp(), hidden });
  await batch.commit();
  return msgRef;
}

f.addEventListener("submit", async (e) => {
  e.preventDefault();
  const rawT = sanitize(text.value), rawN = sanitize(nick.value);
  if (!rawT) { log.textContent = "[FAIL] 請先輸入內容"; text.focus(); return; }
  if (rawT.length > 60 || rawN.length > 12) { log.textContent = "[FAIL] 字數超過上限"; return; }
  if (hasBad(rawT) || hasBad(rawN)) { log.textContent = "[FAIL] 內容含不當字詞，請修改後再送出"; return; }
  if (settings.closed) { log.textContent = "[FAIL] 留言已關閉"; return; }
  if (!uid) { log.textContent = "[FAIL] 連線中，請稍後幾秒再試"; return; }
  if (left() > 0) return;
  const t = clean(rawT).slice(0, 60), n = cleanNick(rawN).slice(0, 12);
  let hidden = settings.paused === true || isNight();
  go.disabled = true; log.textContent = "[ .. ] 傳送中 ...";
  try {
    let ref;
    try { ref = await send(t, n, hidden); }
    catch (err) {
      // 剛好在 22:00 或 08:00 前後，手機時間和伺服器差一點點：換另一種狀態再試一次
      if (err && err.code === "permission-denied" && !settings.closed) { hidden = !hidden; ref = await send(t, n, hidden); }
      else throw err;
    }
    lastLocal = Date.now();
    try { localStorage.setItem("lastSend", String(lastLocal)); } catch (e2) {}
    log.textContent = "";
    done.innerHTML = "";
    const a = document.createElement("span"); a.textContent = "[ OK ] 已送出，你的編號";
    const b = document.createElement("span"); b.className = "done__no"; b.textContent = "#" + msgCode(ref.id);
    const c = document.createElement("span");
    c.textContent = !hidden ? "請看門口螢幕上的綠色訊息框"
      : isNight() ? "夜間時段（22:00–08:00）的留言會先審核，隔天早上才會出現在大螢幕上"
      : "目前為審核模式，通過後會出現在門口的大螢幕上";
    done.append(a, b, c); done.classList.remove("is-hidden");
    text.value = ""; count.textContent = "0 / 60";
  } catch (err) {
    console.warn(err);
    const code = err && err.code;
    log.textContent = code === "daily-limit" ? `[FAIL] 今天已達 ${LIMIT_PER_DAY} 則上限，明天再來留言吧`
      : code === "too-soon" ? `[FAIL] 每 ${LIMIT_SECONDS} 秒只能送出一則，請稍後再試`
      : settings.closed ? "[FAIL] 留言已關閉"
      : "[FAIL] 傳送失敗，請稍後再試";
  }
  tick();
});
