// 動態海報的繪製引擎（canvas）與預設程式碼文案
var BASE_CODE = [
  "NTUA-VCD BIOS v2026.12.10  (C) 視覺傳達設計學系",
  "Memory test ...... 3003K OK",
  "Detecting drives . /ntua /vcd /3003 /咖啡",
  "",
  "[ OK ] Booting 視傳系 kernel 12.10",
  "[ OK ] Mounting /ntua/vcd/room_3003",
  "[ OK ] Starting service: 評圖.service",
  "[ OK ] Loading 真.dll ........................ done",
  "[WARN] sleep.dll not found, continuing anyway",
  "[ OK ] Loading fonts ......................... 2,147 個",
  "[WARN] 字型授權：請自行確認",
  "[ OK ] Calibrating #0000AA ................... 藍",
  "[ OK ] Syncing deadline ...................... 12:00",
  "[FAIL] Syncing 進度 .......................... retry",
  "[ OK ] Syncing 進度 .......................... 差不多",
  "[ OK ] Scanning INTERACTIVE_PROJECTS/ ........ 10 found",
  "",
  "> ls -la ./INTERACTIVE_PROJECTS/",
  "",
  "[0101] abandon_設計師的噩夢",
  "       └─ LICENSE EXPIRED",
  "[0102] 偷做一天就好",
  "       └─ RUNNING (1 day left)",
  "[0103] 告解室",
  "       └─ LISTENING ...",
  "[0104] FROGet",
  "       └─ RETRY? [Y/n]",
  "[0105] 黑水溝",
  "       └─ DEPTH: unknown",
  "[0106] 勇闖視傳系",
  "       └─ LEVEL 1 / ∞",
  "[0107] 我昨天早上起床發現我長了5～根白頭髮",
  "       └─ COUNT++",
  "[0108] 卡啦卡啦煎起來!",
  "       └─ TEMP 180°C",
  "[0109] 要打去練舞室打",
  "       └─ BPM 128",
  "[0110] 照冥 LIGHT THE VOID",
  "       └─ LUMEN > 0",
  "",
  "> cat /var/log/designer.log",
  "",
  "12-03 23:58  開始做",
  "12-04 02:14  // TODO: 把對齊對齊",
  "12-04 03:40  最終版.ai",
  "12-04 03:41  最終版_改.ai",
  "12-04 04:12  自動儲存救了我一命",
  "12-04 04:13  最終版_真的最終版_v7.ai",
  "12-04 09:00  「可以再大一點嗎？」",
  "12-04 09:01  // 第 37 次",
  "12-05 01:30  Ctrl+Z × 48",
  "12-05 01:31  Ctrl+Shift+Z × 47",
  "12-05 03:00  咖啡.exe 已停止回應",
  "12-05 03:01  咖啡.exe 已重新啟動",
  "12-06 05:20  // 先這樣，明天再改",
  "12-07 05:20  // 先這樣，明天再改",
  "12-08 05:20  // 先這樣，明天再改",
  "12-09 23:59  // 真的先這樣",
  "12-10 11:59  檔案上傳中 ███████░░░ 70%",
  "",
  "> run critique.js",
  "",
  "function critique(work) {",
  '  if (!work.exists)  return "先做出來";',
  '  if (!work.isTrue)  throw new Error("不夠真");',
  "  if (work.isTrue)   return work.next();",
  "}",
  "",
  'const ROOM    = "3003";',
  'const DATE    = "2026.12.10";',
  'const TIME    = "12:00–14:00";',
  "const PROJECT = INTERACTIVE_PROJECTS;",
  "",
  "// 好的互動，不用說明書",
  "// 壞的互動，說明書也救不了",
  "// 使用者不會照你想的方式使用",
  "// 使用者永遠是對的",
  "// 使用者剛剛按了三次同一個按鈕",
  "// 留白不是沒做完",
  "// 沒做完不是留白",
  "",
  "while (true) {",
  "  design();",
  "  doubt();",
  "  design();",
  "}",
  "",
  "/^真$/.test(你的作品)       // ?",
  "/^真$/.test(你的作品 + 你)  // !",
  "",
  "for (const p of PROJECT) {",
  "  load(p);",
  "  present(p);",
  "  listen();",
  "  revise(p);",
  "}",
  "",
  "[ OK ] Loading feedback",
  "[ OK ] Parsing 意見",
  "[WARN] 意見數量 > 預期",
  "[ OK ] Converting 意見 → 下一版",
  "[ OK ] Backing up 自信心",
  "[WARN] 備份失敗，請攜帶本人到場",
  "",
  "SYSTEM CHECK",
  "  CPU ............ 學生",
  "  GPU ............ 筆電散熱孔",
  "  RAM ............ 咖啡因",
  "  STORAGE ........ 雲端（快滿了）",
  "  NETWORK ........ 系館 Wi-Fi（看心情）",
  "  UPTIME ......... 72:14:03",
  "",
];

function makeGlowPoster(CODE) {
  CODE = CODE.slice();
  var W = 1080,
    H = 1920,
    LOOP = 15,
    URL = ["yuhsuanlin0099.github.io/", "trueAsciiInteraction/send.html"];
  var X0 = 96,
    Y0 = 236,
    CW = 12,
    RH = 29,
    ROWS = 49;
  var GREEN = "#7DFF9A",
    BRIGHT = "#E2FFE7",
    MID = "#3FA85E",
    DARK = "#1E4D2B",
    BG = "#050805";
  var MONO = '"JetBrains Mono", "DejaVu Sans Mono", monospace',
    CJK = '"Noto Sans TC", "Noto Sans CJK TC", sans-serif';
  function h(a, b) {
    var s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
    return s - Math.floor(s);
  }
  function cl(x) {
    return x < 0 ? 0 : x > 1 ? 1 : x;
  }
  function outExpo(x) {
    return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
  }
  function inExpo(x) {
    return x <= 0 ? 0 : Math.pow(2, 10 * x - 10);
  }
  function wide(ch) {
    return /[⺀-鿿豈-﫿＀-｠　-〿]/.test(ch);
  }
  function cols(s) {
    var n = 0;
    for (var k = 0; k < s.length; k++) n += wide(s[k]) ? 2 : 1;
    return n;
  }
  // scroll timing
  var T0 = 1.5,
    T1 = 4.9,
    NEW = 17,
    at = [],
    i;
  function retime() {
    var w = [],
      sum = 0;
    at = [];
    for (i = 0; i < NEW; i++) {
      var v = CODE[ROWS + i] === "" ? 0.5 : 0.75 + h(i, 4) * 0.6;
      w.push(v);
      sum += v;
    }
    var acc = 0;
    for (i = 0; i < NEW; i++) {
      acc += w[i];
      at.push(T0 + ((T1 - T0) * acc) / sum);
    }
  }
  retime();
  var HI = {},
    lastHi = false,
    QR = null;
  function setQR(m) {
    QR = m;
  }
  // QR：螢光綠底、近黑格子；reveal 0..1 由上往下印出
  function drawQR(ctx, x, y, size, reveal, alpha) {
    if (!QR) return;
    var n = QR.length,
      quiet = 3,
      cell = size / (n + quiet * 2);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = GREEN;
    ctx.fillRect(x, y, size, size * Math.min(1, reveal * 1.15));
    ctx.fillStyle = BG;
    var rows = Math.floor(n * reveal);
    for (var r = 0; r < rows; r++)
      for (var c = 0; c < n; c++)
        if (QR[r][c])
          ctx.fillRect(
            Math.round(x + (c + quiet) * cell),
            Math.round(y + (r + quiet) * cell),
            Math.ceil(cell),
            Math.ceil(cell),
          );
    if (reveal < 1) {
      ctx.fillStyle = BRIGHT;
      ctx.fillRect(x - 6, y + (rows + quiet) * cell, size + 12, 3);
    }
    ctx.globalAlpha = 1;
  }
  function setCode(c, hi) {
    CODE = c;
    HI = hi || {};
    retime();
  }
  // live message alerts
  var alerts = [],
    alertStart = -1,
    alertNow = null;
  function pushAlert(m) {
    alerts.push(m);
  }
  function dropAlert(id) {
    alerts = alerts.filter(function (a) {
      return a.id !== id;
    });
    if (alertNow && alertNow.id === id) alertNow = null;
  }
  function wrapCols(s, n) {
    var out = [],
      cur = "",
      c = 0;
    for (var k = 0; k < s.length; k++) {
      var wd = wide(s[k]) ? 2 : 1;
      if (c + wd > n) {
        out.push(cur);
        cur = "";
        c = 0;
      }
      cur += s[k];
      c += wd;
    }
    if (cur) out.push(cur);
    return out;
  }
  function drawAlert(ctx, clock) {
    if (!alertNow && alerts.length) {
      alertNow = alerts.shift();
      alertStart = clock;
    }
    if (!alertNow) return false;
    var u = clock - alertStart,
      D = 6;
    if (u > D) {
      alertNow = null;
      return false;
    }
    var inA = outExpo(cl(u / 0.4)),
      outA = 1 - cl((u - (D - 0.35)) / 0.35),
      a = inA * outA;
    ctx.globalAlpha = 0.82 * a;
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, W, H);
    if (u < 0.12) {
      ctx.globalAlpha = 0.35 * (1 - u / 0.12);
      ctx.fillStyle = GREEN;
      ctx.fillRect(0, 0, W, H);
    }
    var lines = wrapCols(alertNow.text, 28),
      bw = 900,
      bh = 250 + lines.length * 76,
      sc2 = 0.92 + 0.08 * inA;
    var bx = 540 - (bw * sc2) / 2,
      by = 960 - (bh * sc2) / 2;
    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(sc2, sc2);
    ctx.globalAlpha = a;
    ctx.fillStyle = GREEN;
    ctx.fillRect(0, 0, bw, bh);
    ctx.fillStyle = BG;
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.font = "700 24px " + MONO;
    ctx.font = "700 24px " + MONO + ", " + CJK;
    ctx.fillText("INCOMING MESSAGE ／ 新留言", 44, 52);
    ctx.textAlign = "right";
    ctx.font = "700 52px " + MONO;
    ctx.fillText("#" + alertNow.no, bw - 44, 56);
    ctx.textAlign = "left";
    ctx.fillRect(44, 100, bw - 88, 3);
    var nk = (alertNow.nick || "GUEST") + " ：",
      nx = 44;
    for (var q = 0; q < nk.length; q++) {
      var w0 = wide(nk[q]) ? 2 : 1;
      ctx.font = w0 === 2 ? "700 33px " + CJK : "700 32px " + MONO;
      ctx.fillText(nk[q], nx, 150);
      nx += 19.2 * w0;
    }
    var typed = Math.floor(cl((u - 0.35) / 1.4) * alertNow.text.length),
      shown = 0,
      cx2 = 44,
      cy2 = 0;
    for (var k = 0; k < lines.length; k++) {
      var seg = lines[k].slice(0, Math.max(0, typed - shown));
      shown += lines[k].length;
      var x = 44;
      cy2 = 226 + k * 76;
      for (var j = 0; j < seg.length; j++) {
        var wd = wide(seg[j]) ? 2 : 1;
        ctx.font = wd === 2 ? "900 58px " + CJK : "700 56px " + MONO;
        ctx.fillText(seg[j], x, cy2);
        x += 29 * wd;
      }
      cx2 = x;
      if (seg.length < lines[k].length) break;
    }
    if (Math.floor(clock * 2.6) % 2 === 0)
      ctx.fillRect(cx2 + 4, cy2 - 30, 26, 60);
    ctx.restore();
    ctx.globalAlpha = 1;
    return true;
  }
  function kind(s) {
    if (s.indexOf("[WARN]") === 0 || s.indexOf("[FAIL]") === 0) return "inv";
    if (s.trim().indexOf("//") === 0) return "dim";
    return "fg";
  }
  function drawLine(ctx, s, row, t, partial) {
    var y = Y0 + row * RH + RH / 2,
      k = kind(s);
    var fade =
      row < 3
        ? (row + 1) / 4
        : row > ROWS - 3
          ? 0.55 + (0.45 * (ROWS - row)) / 3
          : 1;
    if (partial !== undefined) s = s.slice(0, partial);
    var mm = /^\[MSG (\w+)\]/.exec(s),
      hiLine = mm ? !!HI[mm[1]] : lastHi && /^ {11}\S/.test(s);
    lastHi = hiLine;
    if (hiLine) {
      var full = cols(s);
      ctx.globalAlpha = fade * (t < 1.4 ? cl(t / 1.4) : 1);
      ctx.fillStyle = GREEN;
      ctx.fillRect(X0 - 6, y - RH / 2 + 2, full * CW + 12, RH - 4);
      ctx.globalAlpha = 1;
    }
    var x = X0,
      col = 0;
    for (var j = 0; j < s.length; j++) {
      var ch = s[j],
        wd = wide(ch) ? 2 : 1;
      var cn = col / 75,
        px = x,
        a = fade;
      var ia = 0.03 + 0.85 * cn + 0.1 * h(row * 97 + col, 1); // assemble: left -> right
      var ix = 99; // disperse: right edge first
      if (t < ia) {
        x += CW * wd;
        col += wd;
        continue;
      }
      var scr = false;
      var fa = (t - ia) / 0.5;
      if (fa < 1) {
        var e = outExpo(cl(fa));
        px -= (1 - e) * (100 + 240 * h(row * 97 + col, 3));
        a *= 0.3 + 0.7 * e;
        scr = fa < 0.3;
      }
      if (t > ix) {
        var fx = cl((t - ix) / 0.5);
        if (fx >= 1) {
          x += CW * wd;
          col += wd;
          continue;
        }
        var ex = inExpo(fx);
        px += ex * (200 + 360 * h(row * 97 + col, 4));
        a *= 1 - ex;
        scr = h(row * 97 + col, Math.floor(t * 24)) < 0.5;
      }
      if (ch !== " ") {
        if (k === "inv" && j < 6) {
          ctx.globalAlpha = a;
          ctx.fillStyle = GREEN;
          ctx.fillRect(px, y - 13, CW * wd, 26);
          ctx.fillStyle = BG;
        } else
          ctx.fillStyle = hiLine
            ? BG
            : k === "dim"
              ? MID
              : /^\[MSG/.test(s)
                ? BRIGHT
                : j < 6 && /^\[\d{4}\]/.test(s)
                  ? BRIGHT
                  : GREEN;
        ctx.globalAlpha = a;
        var c2 = scr
          ? "#%*+=01"[Math.floor(h(row * 97 + col, Math.floor(t * 24)) * 7)]
          : ch;
        ctx.font = wd === 2 && !scr ? "500 21px " + CJK : "500 20px " + MONO;
        ctx.fillText(c2, px + (wd === 2 ? 1 : 0), y);
      } else if (k === "inv" && j < 6) {
        ctx.globalAlpha = a;
        ctx.fillStyle = GREEN;
        ctx.fillRect(px, y - 13, CW, 26);
      }
      x += CW * wd;
      col += wd;
    }
    ctx.globalAlpha = 1;
    return x;
  }
  function bracket(ctx, x, y, bw, bh, alpha) {
    var L = 16;
    ctx.globalAlpha = alpha * 0.35;
    ctx.strokeStyle = BRIGHT;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, bw, bh);
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 3;
    ctx.beginPath();
    [
      [x, y, 1, 1],
      [x + bw, y, -1, 1],
      [x, y + bh, 1, -1],
      [x + bw, y + bh, -1, -1],
    ].forEach(function (c) {
      ctx.moveTo(c[0], c[1] + c[3] * L);
      ctx.lineTo(c[0], c[1]);
      ctx.lineTo(c[0] + c[2] * L, c[1]);
    });
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  function dashed(ctx, x1, y1, x2, y2) {
    ctx.strokeStyle = DARK;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // 四個角落的字母：左上 N、右上 T、左下 U、右下 A（k = 1～4），偶爾閃一下
  function star(ctx, x, y, t, k) {
    if (h(k, Math.floor(t * 6)) < 0.08) return;
    ctx.fillStyle = BRIGHT;
    ctx.font = "700 60px " + MONO;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("NTUA"[k - 1], x, y + 2);
    ctx.textAlign = "left";
  }
  function reset() {}
  function draw(ctx, t) {
    var sc = ctx.canvas.width / W;
    ctx.setTransform(sc, 0, 0, sc, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    [90, 540, 990].forEach(function (x) {
      dashed(ctx, x, 0, x, H);
    });
    [120, 1700].forEach(function (y) {
      ctx.strokeStyle = "#123620";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    });
    star(ctx, 90, 180, t, 1);
    star(ctx, 990, 180, t, 2);
    star(ctx, 90, 1640, t, 3);
    star(ctx, 990, 1640, t, 4);
    ctx.textBaseline = "middle";
    var CMD = "> run 真的來了.exe";
    if (t < 5.75) {
      var n = 0;
      while (n < NEW && at[n] <= t) n++;
      var top = n,
        lift = 0,
        fadeAll = 1;
      if (t > 5.3) {
        var e = inExpo(cl((t - 5.3) / 0.45));
        lift = e * ROWS * RH;
        fadeAll = 1 - e;
      }
      ctx.save();
      ctx.translate(0, -lift);
      ctx.globalAlpha = fadeAll;
      lastHi = false;
      for (var r = 0; r < ROWS - 1; r++)
        drawLine(ctx, CODE[top + r] || "", r, t);
      var s2, k2;
      if (t < T1 + 0.05) {
        s2 = CODE[top + ROWS - 1] || "";
        var prev = n ? at[n - 1] : T0,
          nxt = n < NEW ? at[n] : T1;
        k2 =
          t < T0
            ? s2.length
            : Math.floor(
                s2.length * Math.min(1, ((t - prev) / (nxt - prev)) * 1.5),
              );
      } else {
        s2 = CMD;
        k2 = Math.floor(CMD.length * cl((t - 4.95) / 0.3));
      }
      var ex = drawLine(ctx, s2, ROWS - 1, t, k2);
      if (t > 1.2 && Math.floor(t * 2.6) % 2 === 0) {
        ctx.fillStyle = GREEN;
        ctx.fillRect(ex, Y0 + (ROWS - 1) * RH + 5, CW, RH - 10);
      }
      ctx.restore();
      ctx.globalAlpha = 1;
      // focus boxes on project lines
      var vis = cl((t - 1.4) / 0.3) * (1 - cl((t - 5.0) / 0.3)),
        found = [];
      if (vis > 0) {
        for (r = 0; r < ROWS - 1; r++) {
          var L = CODE[top + r] || "";
          if (/^\[(01\d\d|MSG \w+)\]/.test(L)) found.push([r, L]);
        }
        found.sort(function (a, b) {
          return Math.abs(a[0] - 22) - Math.abs(b[0] - 22);
        });
        var pick = [];
        found.forEach(function (f) {
          if (
            pick.length < 2 &&
            pick.every(function (q) {
              return Math.abs(q[0] - f[0]) >= 8;
            })
          )
            pick.push(f);
        });
        pick.forEach(function (f) {
          var row = f[0],
            lock = cl(1 - Math.abs(row - 22) / 22);
          var bw = cols(f[1]) * CW + 24,
            bh = RH + 14,
            bx = X0 - 12,
            by = Y0 + row * RH - 7;
          var grow = 1 + (1 - outExpo(lock)) * 0.25,
            cx = bx + bw / 2,
            cy = by + bh / 2;
          bracket(
            ctx,
            cx - (bw * grow) / 2,
            cy - (bh * grow) / 2,
            bw * grow,
            bh * grow,
            vis * (0.35 + 0.65 * lock),
          );
          if (lock > 0.55) {
            var lbl = /^\[MSG/.test(f[1])
              ? "MESSAGE"
              : "MATCH " + f[1].slice(1, 5);
            ctx.globalAlpha = vis;
            ctx.fillStyle = GREEN;
            ctx.fillRect(
              cx + (bw * grow) / 2 + 8,
              cy - 13,
              lbl.length * 10 + 16,
              26,
            );
            ctx.fillStyle = BG;
            ctx.font = "700 16px " + MONO;
            ctx.fillText(lbl, cx + (bw * grow) / 2 + 16, cy + 1);
            ctx.globalAlpha = 1;
          }
        });
      }
    } else {
      // title scene: faint code texture + lock box around the title
      var fin = cl((t - 5.75) / 0.4),
        fout = cl((t - 14.35) / 0.5);
      for (var r2 = 0; r2 < ROWS; r2++) {
        var y2c = Y0 + r2 * RH + RH / 2;
        if (y2c > 735 && y2c < 1075) continue;
        var ln = CODE[(r2 * 13 + 5) % CODE.length] || "";
        var y2 = Y0 + r2 * RH + RH / 2,
          x2 = X0;
        for (var j = 0; j < ln.length; j++) {
          var ch = ln[j],
            wd = wide(ch) ? 2 : 1,
            cn = (x2 - X0) / 900;
          var gone = fout > 0 ? inExpo(cl(fout * 1.6 - (1 - cn) * 0.6)) : 0;
          if (ch !== " " && gone < 1) {
            ctx.globalAlpha = 0.09 * fin * (1 - gone);
            ctx.fillStyle = GREEN;
            ctx.font = wd === 2 ? "500 21px " + CJK : "500 20px " + MONO;
            var c3 = h(r2 * 131 + j, Math.floor(t * 8)) < 0.03 ? "#" : ch;
            ctx.fillText(c3, x2 + gone * 300, y2);
          }
          x2 += CW * wd;
        }
      }
      ctx.globalAlpha = 1;
      var lk = cl((t - 6.55) / 0.5),
        bo = 1 - cl((t - 8.35) / 0.3);
      if (lk > 0 && bo > 0) {
        var g = 1 + (1 - outExpo(lk)) * 0.35,
          bw2 = 900 * g,
          bh2 = 330 * g;
        bracket(ctx, 540 - bw2 / 2, 905 - bh2 / 2, bw2, bh2, outExpo(lk) * bo);
        if (lk >= 1) {
          var lb = "MATCH 真";
          ctx.globalAlpha = bo;
          ctx.fillStyle = GREEN;
          ctx.fillRect(
            540 + bw2 / 2 - lb.length * 12 - 20,
            905 - bh2 / 2 - 34,
            lb.length * 12 + 20,
            26,
          );
          ctx.fillStyle = BG;
          ctx.font = "700 16px " + MONO;
          ctx.fillText(
            lb,
            540 + bw2 / 2 - lb.length * 12 - 10,
            905 - bh2 / 2 - 20,
          );
          ctx.globalAlpha = 1;
        }
      }
    }
    // ---- open-on-your-phone prompt：只用 QR code；QR 載不出來時才改顯示網址 ----
    if (t >= 8.75 && t < 14.6) {
      var pu = t - 8.75,
        po = 1 - cl((t - 14.25) / 0.35);
      var l1 = "> 有話想對聶永真說？",
        n1 = Math.floor(cl(pu / 0.6) * l1.length);
      ctx.globalAlpha = po;
      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      var l1w = 0;
      for (var q0 = 0; q0 < l1.length; q0++)
        l1w += (wide(l1[q0]) ? 2 : 1) * 26.4;
      var xx = 540 - l1w / 2;
      for (var q1 = 0; q1 < n1; q1++) {
        var w1 = wide(l1[q1]) ? 2 : 1;
        ctx.fillStyle = BRIGHT;
        ctx.font = w1 === 2 ? "700 46px " + CJK : "700 44px " + MONO;
        ctx.fillText(l1[q1], xx, 740);
        xx += 26.4 * w1;
      }
      if (pu < 0.7 && Math.floor(t * 2.6) % 2 === 0) {
        ctx.fillRect(xx + 2, 716, 24, 48);
      }
      ctx.globalAlpha = 1;
      var qs = 240,
        qx = 540 - qs / 2,
        qy = 830;
      if (QR) {
        var qr = cl((pu - 0.7) / 0.9);
        if (qr > 0) drawQR(ctx, qx, qy, qs, qr, po);
        var pl = cl((pu - 1.6) / 0.45);
        if (pl > 0) {
          var gg = 1 + (1 - outExpo(pl)) * 0.3,
            bs = (qs + 36) * gg;
          bracket(
            ctx,
            540 - bs / 2,
            qy + qs / 2 - bs / 2,
            bs,
            bs,
            outExpo(pl) * po,
          );
          if (pl >= 1) {
            var lb4 = "SCAN TO SEND";
            ctx.globalAlpha = po;
            ctx.fillStyle = GREEN;
            ctx.fillRect(qx - 18, qy - 18 - 34, lb4.length * 11 + 20, 26);
            ctx.fillStyle = BG;
            ctx.font = "700 16px " + MONO;
            ctx.fillText(lb4, qx - 8, qy - 18 - 20);
            ctx.globalAlpha = 1;
          }
        }
      } else {
        var total = URL[0].length + URL[1].length,
          n2 = Math.floor(cl((pu - 0.7) / 1.2) * total),
          ux = 90,
          uy = 880;
        ctx.globalAlpha = po;
        ctx.fillStyle = GREEN;
        ctx.font = "700 40px " + MONO;
        for (var q2 = 0; q2 < n2; q2++) {
          if (q2 === URL[0].length) {
            ux = 90;
            uy = 940;
          }
          ctx.fillText(
            q2 < URL[0].length ? URL[0][q2] : URL[1][q2 - URL[0].length],
            ux,
            uy,
          );
          ux += 24;
        }
        ctx.globalAlpha = 1;
      }
      if (pu > 1.9) {
        var l3 = QR
            ? "掃描 QRcode 前往留言，訊息會即時出現在此"
            : "掃描 QRcode 前往留言，訊息會即時出現在此",
          w3sum = 0;
        for (var q4 = 0; q4 < l3.length; q4++)
          w3sum += (wide(l3[q4]) ? 2 : 1) * 16.2;
        var x3 = QR ? 540 - w3sum / 2 : 90;
        ctx.globalAlpha = po * cl((pu - 1.9) / 0.4);
        ctx.fillStyle = "#9DFFB4";
        for (var q3 = 0; q3 < l3.length; q3++) {
          var w3 = wide(l3[q3]) ? 2 : 1;
          ctx.font = w3 === 2 ? "500 28px " + CJK : "500 27px " + MONO;
          ctx.fillText(l3[q3], x3, QR ? 1140 : 1018);
          x3 += 16.2 * w3;
        }
        ctx.globalAlpha = 1;
      }
    }
    // drifting pixel fragments
    var formed = cl((t - 1.2) / 0.5) * (1 - cl((t - 5.2) / 0.5));
    for (var p = 0; formed > 0 && p < 40; p++) {
      var life = (t * 0.4 + h(p, 1)) % 1,
        row2 = 3 + Math.floor(h(p, 2) * (ROWS - 6));
      var bx2 = X0 - 6 - life * (60 + 120 * h(p, 3)),
        by2 = Y0 + row2 * RH + 8;
      ctx.globalAlpha = formed * (1 - life) * 0.55;
      ctx.fillStyle = GREEN;
      var sz = 5 + 6 * h(p, 4);
      ctx.fillRect(Math.round(bx2 / 4) * 4, by2, sz, sz * 0.8);
    }
    ctx.globalAlpha = 1;
    var showBig = t >= 9.4 && t < 14.6;
    if (QR && !showBig) drawQR(ctx, 846, 1556, 108, 1, 0.95);
    return ui(t);
  }
  var TITLE = ["「", "真", "」", "的", "來", "了"];
  var RES = [5.85, 6.5, 5.95, 6.05, 6.15, 6.25],
    UNRES = [8.45, 8.4, 8.48, 8.52, 8.56, 8.6];
  var TSCR = "#%&*+=<>/01?$@^~";
  function ui(t) {
    var show = t >= 5.7 && t < 8.7;
    var chars = TITLE.map(function (ch, k) {
      var on = t >= RES[k] && t < UNRES[k];
      if (on) return { ch: ch, on: true };
      var dt = t < RES[k] ? RES[k] - t : t - UNRES[k],
        rate = 10 + 20 * cl(dt / 0.8);
      return {
        ch: TSCR[Math.floor(h(k + 30, Math.floor(t * rate)) * TSCR.length)],
        on: false,
      };
    });
    return {
      show: show,
      chars: chars,
      name: t >= 6.75 && t < 8.6,
      sub: t >= 6.95 && t < 8.55,
    };
  }

  // ======== 留言板（主畫面）：新的在上方 ========
  var PROJ = [
    ["[0101] abandon_設計師的噩夢", "[0106] 勇闖視傳系"],
    ["[0102] 偷做一天就好", "[0107] 我昨天早上起床發現我長了5～根白頭髮"],
    ["[0103] 告解室", "[0108] 卡啦卡啦煎起來!"],
    ["[0104] FROGet", "[0109] 要打去練舞室打"],
    ["[0105] 黑水溝", "[0110] 照冥 LIGHT THE VOID"],
  ];
  var OFF = 7; // 作品清單佔的行數（大螢幕）
  // ---- 版面參數：大螢幕／手機／LED ----
  // 手機（寬度 < 600px）：文字放大 2 倍、收起作品清單
  // LED（網址加 ?led）：文字放大 1.5 倍、收起作品清單
  var MOBILE = false,
    LED = false,
    SPLIT = false, // 收起作品清單、指令的中文註解換到下一行
    BS = 1,
    LCW = CW,
    LRH = RH,
    HEADTOP = Y0 + OFF * RH,
    FIRST = 2,
    WRAP = 58,
    BROWS = 38;
  function setLayout(mode) {
    MOBILE = mode === "mobile";
    LED = mode === "led";
    SPLIT = MOBILE || LED;
    BS = MOBILE ? 2 : LED ? 1.5 : 1;
    LCW = CW * BS;
    LRH = RH * BS;
    HEADTOP = SPLIT ? Y0 : Y0 + OFF * RH;
    FIRST = SPLIT ? 3 : 2;
    WRAP = MOBILE ? 27 : LED ? 37 : 58;
    BROWS = Math.floor((1600 - HEADTOP) / LRH) - FIRST;
  }
  function setMobile(on) {
    setLayout(on ? "mobile" : "desk");
  }
  setMobile(false);
  function smallText(ctx, s, x, y, color, size) {
    var cw = size * 0.6;
    for (var j = 0; j < s.length; j++) {
      var ch = s[j],
        wd = wide(ch) ? 2 : 1;
      if (ch !== " ") {
        ctx.fillStyle = color;
        ctx.font =
          wd === 2
            ? "500 " + size * 1.05 + "px " + CJK
            : "500 " + size + "px " + MONO;
        ctx.fillText(ch, x, y);
      }
      x += cw * wd;
    }
    return x;
  }
  function textWidth(s, size) {
    var w = 0;
    for (var q = 0; q < s.length; q++) w += (wide(s[q]) ? 2 : 1) * size * 0.6;
    return w;
  }
  // 指令＋較暗的中文註解（手機版註解換到下一行）
  function cmdLine(ctx, cmd, note, y) {
    var x = boardText(ctx, cmd, y, false, GREEN);
    if (!note) return x;
    if (SPLIT) {
      smallText(ctx, "# " + note, X0, y + LRH, MID, 18 * BS);
      return x;
    }
    return smallText(ctx, "  # " + note, x, y, MID, 18);
  }
  function drawProjects(ctx) {
    if (SPLIT) return;
    cmdLine(
      ctx,
      "> ls ./INTERACTIVE_PROJECTS/",
      "互動專題作品 10 件",
      Y0 + RH / 2,
    );
    for (var r = 0; r < PROJ.length; r++) {
      var yy = Y0 + RH + 12 + r * 24;
      smallText(ctx, PROJ[r][0], X0, yy, BRIGHT, 16);
      smallText(ctx, PROJ[r][1], X0 + 468, yy, BRIGHT, 16);
    }
    ctx.strokeStyle = DARK;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(X0, Y0 + OFF * RH - 14);
    ctx.lineTo(990, Y0 + OFF * RH - 14);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  function drawBase(ctx, clock) {
    var sc = ctx.canvas.width / W;
    ctx.setTransform(sc, 0, 0, sc, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    [90, 540, 990].forEach(function (x) {
      dashed(ctx, x, 0, x, H);
    });
    [120, 1700].forEach(function (y) {
      ctx.strokeStyle = "#123620";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    });
    star(ctx, 90, 180, clock, 1);
    star(ctx, 990, 180, clock, 2);
    star(ctx, 90, 1640, clock, 3);
    star(ctx, 990, 1640, clock, 4);
  }
  // msgs：依時間由舊到新；畫面上由新到舊
  function msgLines(m, hi) {
    var d = new Date(m.ts);
    var hh =
      ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2);
    var head = MOBILE
      ? "#" + m.no + "  " + (m.nick || "GUEST")
      : "[" + hh + "]  #" + m.no + "  " + (m.nick || "GUEST");
    var L = [{ s: head, hi: hi, id: m.id, head: true }];
    var parts = wrapCols(m.text, WRAP);
    // 最後一行只剩一兩個字（常是標點）時，併回上一行，避免孤字
    if (parts.length > 1 && cols(parts[parts.length - 1]) <= 2) {
      parts[parts.length - 2] += parts.pop();
    }
    parts.forEach(function (w, k) {
      L.push({ s: (k ? "    " : "  > ") + w, hi: hi, id: m.id });
    });
    L.push({ s: "", id: m.id, gap: true });
    return L;
  }
  function newestFirst(msgs) {
    return msgs.slice().reverse();
  }
  function rowY(r) {
    return HEADTOP + (r + FIRST) * LRH + LRH / 2;
  }
  function boardText(ctx, s, y, hi, color) {
    if (hi && s) {
      ctx.fillStyle = GREEN;
      ctx.fillRect(X0 - 8, y - LRH / 2 + 2, cols(s) * LCW + 16, LRH - 4);
    }
    var x = X0;
    for (var j = 0; j < s.length; j++) {
      var ch = s[j],
        wd = wide(ch) ? 2 : 1;
      if (ch !== " ") {
        ctx.fillStyle = hi ? BG : color;
        ctx.font =
          wd === 2
            ? (hi ? "700 " : "500 ") + 21 * BS + "px " + CJK
            : (hi ? "700 " : "500 ") + 20 * BS + "px " + MONO;
        ctx.fillText(ch, x + (wd === 2 ? BS : 0), y);
      }
      x += LCW * wd;
    }
    return x;
  }
  function boardHeader(ctx, clock, count, cmd, note, cursor) {
    var y0 = HEADTOP + LRH / 2;
    var ex = cmdLine(ctx, cmd, note, y0);
    if (count != null) {
      var right = SPLIT
          ? "共 " + count + " 則"
          : "即時 LIVE｜共 " + count + " 則",
        size = 18 * BS;
      var rw = textWidth(right, size);
      smallText(ctx, right, 990 - rw, y0, BRIGHT, size);
      if (Math.floor(clock * 1.6) % 2 === 0) {
        ctx.fillStyle = GREEN;
        ctx.beginPath();
        ctx.arc(990 - rw - 14 * BS, y0, 6 * BS, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (cursor && Math.floor(clock * 2.6) % 2 === 0) {
      ctx.fillStyle = GREEN;
      ctx.fillRect(ex + 6, HEADTOP + 5 * BS, LCW, LRH - 10 * BS);
    }
  }
  // 一頁放得下幾則（由最新算起）
  function pageCount(msgs) {
    var list = newestFirst(msgs),
      used = 0,
      n = 0;
    for (var i = 0; i < list.length; i++) {
      var k = msgLines(list[i], false).length;
      if (used + k - 1 > BROWS) break;
      used += k;
      n++;
    }
    return n;
  }
  // st: { newId, newStart }
  function drawBoard(ctx, clock, msgs, st) {
    drawBase(ctx, clock);
    drawProjects(ctx);
    boardHeader(
      ctx,
      clock,
      msgs.length,
      "> tail -f ./messages.log",
      "即時留言",
      true,
    );
    if (!msgs.length) {
      boardText(ctx, "  (等待第一則留言 ...)", rowY(0), false, MID);
      return;
    }
    var list = newestFirst(msgs).slice(0, Math.max(1, pageCount(msgs))),
      L = [];
    list.forEach(function (m, i) {
      L = L.concat(msgLines(m, i < 1));
    });
    var reveal = st.newId ? Math.floor((clock - st.newStart) * 28) : 1e9,
      used = 0,
      newRows = [];
    for (var r = 0; r < BROWS && r < L.length; r++) {
      var ln = L[r],
        s2 = ln.s,
        y = rowY(r);
      if (st.newId && ln.id === st.newId) {
        if (!ln.gap) newRows.push(r);
        if (reveal <= used) continue;
        s2 = s2.slice(0, Math.max(0, reveal - used));
        used += ln.s.length;
      }
      boardText(ctx, s2, y, ln.hi, ln.head ? BRIGHT : GREEN);
    }
    var age = clock - (st.newStart || -99);
    if (st.newId && newRows.length && age < 6) {
      var a = 1 - cl((age - 5.4) / 0.6),
        g = outExpo(cl(age / 0.4));
      var rTop = newRows[0],
        rBot = newRows[newRows.length - 1];
      var by = rowY(rTop) - LRH / 2 - 6,
        bh = (rBot - rTop + 1) * LRH + 12,
        bw = 900 + (1 - g) * 60,
        bx = 540 - bw / 2;
      bracket(ctx, bx, by, bw, bh, a * g);
      var lw = 118 * BS,
        lh = 24 * BS;
      ctx.globalAlpha = a * g;
      ctx.fillStyle = GREEN;
      ctx.fillRect(990 - lw, by + bh + 4, lw, lh);
      ctx.fillStyle = BG;
      ctx.font = "700 " + 16 * BS + "px " + MONO + ", " + CJK;
      ctx.fillText("NEW 新留言", 990 - lw + 10 * BS, by + bh + 4 + lh / 2);
      ctx.globalAlpha = 1;
    }
  }
  // 重播較早的留言：rp = { from, count, start }（from 以最新為第 0 則）
  var REPLAY_RATE = 1.5; // 每秒印出的行數
  function replayLines(msgs, rp) {
    var list = newestFirst(msgs).slice(rp.from, rp.from + rp.count),
      L = [];
    list.forEach(function (m) {
      L = L.concat(msgLines(m, false));
    });
    var left = msgs.length - (rp.from + rp.count);
    L.push({
      s:
        left > 0
          ? "-- 剩下 " + left + " 則，下次繼續 --"
          : "-- 已全部重播完畢 --",
      dim: true,
    });
    L.push({ s: "", gap: true });
    L.push({ s: "> clear", cmd: true, note: "回到最新留言" });
    return L;
  }
  function drawReplay(ctx, clock, msgs, rp) {
    drawBase(ctx, clock);
    drawProjects(ctx);
    var a = rp.from + 1,
      b = Math.min(msgs.length, rp.from + rp.count);
    boardHeader(
      ctx,
      clock,
      null,
      "> cat messages.log | sort -r",
      "重播較早的留言（第 " + a + "～" + b + " 則）",
      false,
    );
    var L = replayLines(msgs, rp),
      n = Math.floor((clock - rp.start) * REPLAY_RATE) + 1;
    var rowsAvail = BROWS - (SPLIT ? 1 : 0); // 手機版／LED 的「> clear」註解多佔一行
    var shown = L.slice(0, Math.min(n, L.length)),
      top = Math.max(0, shown.length - rowsAvail),
      lastY = 0;
    for (var r = top; r < shown.length; r++) {
      var ln = shown[r],
        y = rowY(r - top);
      if (ln.cmd) cmdLine(ctx, ln.s, ln.note, y);
      else
        boardText(ctx, ln.s, y, false, ln.dim ? MID : ln.head ? BRIGHT : GREEN);
      lastY = y;
    }
    if (Math.floor(clock * 2.6) % 2 === 0 && lastY) {
      ctx.fillStyle = GREEN;
      ctx.fillRect(
        X0,
        lastY + LRH / 2 + 5 + (SPLIT ? LRH : 0),
        LCW,
        LRH - 10 * BS,
      );
    }
    return n > L.length + 1; // 印完並停一下 → 結束
  }
  function replayDuration(msgs, rp) {
    return (replayLines(msgs, rp).length + 1) / REPLAY_RATE;
  }
  function drawSmallQR(ctx) {
    if (QR) drawQR(ctx, 846, 1556, 108, 1, 0.95);
  }
  return {
    W: W,
    H: H,
    LOOP: LOOP,
    draw: draw,
    drawBoard: drawBoard,
    drawReplay: drawReplay,
    replayDuration: replayDuration,
    pageCount: pageCount,
    setMobile: setMobile,
    setLayout: setLayout,
    drawSmallQR: drawSmallQR,
    reset: reset,
    setCode: setCode,
    setQR: setQR,
    pushAlert: pushAlert,
    dropAlert: dropAlert,
    drawAlert: drawAlert,
    wrapCols: wrapCols,
  };
}
