// 手機版：海報下方的完整留言清單＋批踢踢風格頁數列
// 只在寬度 < 600px 時顯示；大螢幕與 iPad 不受影響。
// 留言一律用 textContent 寫入，不解析 HTML。

const PER_PAGE = 8;
const log = document.getElementById('log');
const list = document.getElementById('log-list');
const count = document.getElementById('log-count');
const bar = document.getElementById('pager');
const status = document.getElementById('pager-status');
const pagesEl = document.getElementById('pager-pages');
const notice = document.getElementById('pager-new');
const prevBtn = document.getElementById('pager-prev');
const nextBtn = document.getElementById('pager-next');
const hint = document.getElementById('hint');

let enabled = false;
let items = [];        // 由新到舊
let pageEls = [];
let curIdx = 0, curPage = 1, pending = 0, lastIds = new Set();

const fmt = new Intl.DateTimeFormat('zh-TW', { timeZone: 'Asia/Taipei', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false });
const when = (ts) => { const p = Object.fromEntries(fmt.formatToParts(new Date(ts)).map(x => [x.type, x.value])); return `${p.month}/${p.day} ${p.hour}:${p.minute}`; };
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const pages = () => Math.max(1, Math.ceil(items.length / PER_PAGE));
const inLog = () => log.getBoundingClientRect().top < innerHeight * 0.6;

function render() {
  list.textContent = '';
  pageEls = [];
  count.textContent = `共 ${items.length} 則`;
  hint.textContent = `↓ 往下滑看全部留言（共 ${items.length} 則）`;
  if (!items.length) { list.appendChild(el('p', 'log__empty', '（目前還沒有留言）')); return; }
  for (let p = 0; p < pages(); p++) {
    const sec = el('section', 'log__page');
    sec.dataset.page = p + 1;
    sec.appendChild(el('div', 'log__sep', `-- 第 ${p + 1} / ${pages()} 頁 --`));
    items.slice(p * PER_PAGE, (p + 1) * PER_PAGE).forEach((m, k) => {
      const li = el('article', 'log__item');
      li.dataset.idx = p * PER_PAGE + k;
      const head = el('div', 'log__head');
      head.appendChild(el('span', 'log__cur', '●'));
      head.appendChild(el('span', 'log__no', `#${m.no}`));
      head.appendChild(el('span', 'log__nick', m.nick || '(匿名)'));
      head.appendChild(el('span', 'log__time', when(m.ts)));
      li.appendChild(head);
      li.appendChild(el('div', 'log__text', m.text));
      sec.appendChild(li);
    });
    list.appendChild(sec);
    pageEls.push(sec);
  }
}

// 頁碼：永遠顯示第 1 頁和最後一頁，中間以 … 省略
function pageNums(cur, total) {
  const s = new Set([1, total, cur - 1, cur, cur + 1].filter(n => n >= 1 && n <= total));
  if (cur <= 3) [2, 3, 4].forEach(n => n <= total && s.add(n));
  if (cur >= total - 2) [total - 1, total - 2, total - 3].forEach(n => n >= 1 && s.add(n));
  const a = [...s].sort((x, y) => x - y), out = [];
  a.forEach((n, i) => { if (i && n - a[i - 1] > 1) out.push('…'); out.push(n); });
  return out;
}

function drawBar() {
  const total = pages();
  const pct = items.length ? Math.round(((curIdx + 1) / items.length) * 100) : 0;
  status.textContent = `瀏覽 第 ${curPage}/${total} 頁 (${pct}%)`;
  pagesEl.textContent = '';
  pageNums(curPage, total).forEach(n => {
    if (n === '…') { pagesEl.appendChild(el('span', 'pager__gap', '…')); return; }
    const b = el('button', 'pager__num' + (n === curPage ? ' is-cur' : ''), String(n));
    b.type = 'button';
    b.setAttribute('aria-label', `第 ${n} 頁`);
    if (n === curPage) b.setAttribute('aria-current', 'page');
    b.addEventListener('click', () => goPage(n));
    pagesEl.appendChild(b);
  });
  prevBtn.disabled = curPage <= 1;
  nextBtn.disabled = curPage >= total;
  notice.classList.toggle('is-hidden', !pending);
  notice.textContent = `★ ${pending} 則新留言，點此回到第 1 頁`;
}

// 游標：畫面中段的那一則反白，並換算目前頁數
function track() {
  if (!enabled) return;
  bar.classList.toggle('is-hidden', !inLog());
  const nodes = list.querySelectorAll('.log__item');
  if (!nodes.length) { curIdx = 0; curPage = 1; drawBar(); return; }
  const mid = innerHeight * 0.45;
  let best = nodes[0], bd = Infinity;
  nodes.forEach(n => { const r = n.getBoundingClientRect(); const d = r.top <= mid && r.bottom >= mid ? 0 : Math.min(Math.abs(r.top - mid), Math.abs(r.bottom - mid)); if (d < bd) { bd = d; best = n; } });
  // 捲到底時游標落在最後一則
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) best = nodes[nodes.length - 1];
  nodes.forEach(n => n.classList.toggle('is-cur', n === best));
  curIdx = +best.dataset.idx;
  curPage = Math.floor(curIdx / PER_PAGE) + 1;
  if (curPage === 1 && pending && log.getBoundingClientRect().top > -40) pending = 0;
  drawBar();
}

function goPage(n) {
  const sec = pageEls[n - 1];
  if (!sec) return;
  if (n === 1) pending = 0;
  sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

prevBtn.addEventListener('click', () => goPage(curPage - 1));
nextBtn.addEventListener('click', () => goPage(curPage + 1));
notice.addEventListener('click', () => goPage(1));
hint.addEventListener('click', () => log.scrollIntoView({ behavior: 'smooth', block: 'start' }));

let ticking = false;
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; track(); }); } }, { passive: true });
addEventListener('resize', () => track());

// 新留言進來時：正在看清單的人不會被拉走，畫面停在原本那一則
export function setLogMessages(messages) {
  const next = messages.slice().reverse();
  const added = next.filter(m => !lastIds.has(m.id)).length;
  const first = lastIds.size === 0;
  lastIds = new Set(next.map(m => m.id));
  if (!enabled) { items = next; return; }
  const reading = inLog() && list.querySelector('.log__item.is-cur');
  const anchorId = reading ? items[curIdx] && items[curIdx].id : null;
  const before = reading ? reading.getBoundingClientRect().top : 0;
  items = next;
  render();
  if (anchorId) {
    const i = items.findIndex(m => m.id === anchorId);
    const node = i >= 0 && list.querySelector(`.log__item[data-idx="${i}"]`);
    if (node) scrollBy(0, node.getBoundingClientRect().top - before);
    if (!first && added > 0) pending += added;
  }
  track();
}

export function setLogEnabled(on) {
  enabled = on;
  log.classList.toggle('is-hidden', !on);
  hint.classList.toggle('is-hidden', !on);
  if (!on) { bar.classList.add('is-hidden'); scrollTo(0, 0); return; }
  render();
  track();
}
