// LED 校正頁：與展示頁的 ?led 模式用同一種反向拉伸
const frame = document.getElementById('frame');
const size = document.getElementById('size');
function fit() {
  frame.style.transform = `scale(${innerWidth / 1024}, ${innerHeight / 1536})`;
  size.textContent = `瀏覽器畫面：${innerWidth} × ${innerHeight}（縮放 ${devicePixelRatio}）`;
}
addEventListener('resize', fit);
fit();
// 按 F 或點兩下切換全螢幕
const fs = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {});
addEventListener('keydown', (e) => { if (e.key.toLowerCase() === 'f') fs(); });
addEventListener('dblclick', fs);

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
