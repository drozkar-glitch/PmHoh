// STAVITEL_JS_APP: PmHoh
// STAVITEL_JS_OUT: pm-hoh.js

const HOH_ICON_3D_SVG = '<svg viewBox="0 0 64 64" width="22" height="22" style="display:block;flex-shrink:0"><defs><linearGradient id="pmhg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fde047"/><stop offset="100%" stop-color="#b45309"/></linearGradient><linearGradient id="pmhe" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#6ee7b7"/><stop offset="100%" stop-color="#065f46"/></linearGradient></defs><circle cx="32" cy="32" r="27" fill="url(#pmhg)" stroke="#78350f" stroke-width="2"/><circle cx="32" cy="32" r="21" fill="#1c1208"/><polygon points="32,12 48,24 42,46 22,46 16,24" fill="url(#pmhe)" stroke="#a7f3d0" stroke-width="1.5"/><polygon points="32,12 48,24 32,31" fill="#34d399" opacity=".65"/></svg>';

const HOH_STYLES = `
#pmhoh-root{position:fixed;z-index:2147483646;width:820px;max-width:calc(100vw - 16px);font:12px/1.35 system-ui,"Segoe UI",sans-serif;border-radius:8px;box-shadow:0 12px 34px rgba(0,0,0,.68);border:2px solid var(--b);background:var(--bg);color:var(--fg);user-select:none;overflow:hidden}
#pmhoh-root.pmh-dark{--h:linear-gradient(#7c2d12,#4a1908);--bg:rgba(33,28,23,.95);--bg2:rgba(45,38,31,.95);--row:linear-gradient(#2e3b23,#3d5229);--fg:#f8fafc;--m:#cbd5e1;--b:#854d0e;--a:#f59e0b;--g:#4ade80}
#pmhoh-root.pmh-light{--h:linear-gradient(#9a3412,#6c240c);--bg:rgba(245,239,230,.96);--bg2:rgba(231,222,200,.96);--row:linear-gradient(#d9ead3,#b6d7a8);--fg:#1e293b;--m:#475569;--b:#a16207;--a:#b45309;--g:#15803d}
#pmhoh-root.pmh-compact{width:auto!important;border-radius:999px}
.pmh-hdr{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:5px 10px;background:var(--h);color:#fde68a;cursor:move;border-bottom:1px solid var(--b)}
#pmhoh-root.pmh-compact .pmh-hdr{border-bottom:none;padding:5px 12px}
.pmh-b{background:rgba(0,0,0,.35);color:#fde68a;border:1px solid rgba(253,230,138,.35);border-radius:5px;padding:1px 6px;font:700 11px/1.3 system-ui;cursor:pointer}
.pmh-b:hover{background:rgba(255,255,255,.16)}
.pmh-opts,.pmh-set{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:5px 12px;background:rgba(0,0,0,.25);border-bottom:1px solid rgba(255,255,255,.08)}
.pmh-opts{font-weight:700}
.pmh-chk{display:inline-flex;align-items:center;gap:5px;cursor:pointer}
.pmh-sb{display:flex;align-items:center;gap:10px;padding:6px 12px 5px;background:var(--bg2);overflow-x:auto}
.pmh-gi{display:flex;flex-direction:column;align-items:center;min-width:60px;padding:12px 6px 4px;border-radius:7px;border:1px solid rgba(255,255,255,.08);cursor:grab;position:relative}
.pmh-gi:hover{border-color:var(--a);background:rgba(245,158,11,.1)}
.pmh-gi.sav{border-color:#ef4444;background:rgba(239,68,68,.14)}
.pmh-gi.dead{opacity:.32;filter:grayscale(.85)}
.pmh-gn{position:absolute;top:2px;left:4px;font:800 10px/1 system-ui;color:var(--m)}
.pmh-gc{position:absolute;top:2px;right:4px;font:700 9px/1 system-ui;color:#38bdf8;cursor:pointer}
.pmh-gs{font:800 11px/1.2 system-ui;color:var(--g);margin-top:3px;white-space:nowrap}
.pmh-ico{border-radius:4px;object-fit:contain;box-shadow:0 2px 5px rgba(0,0,0,.55);border:1px solid rgba(255,255,255,.24);display:block}
.pmh-numbox{display:flex;align-items:center;justify-content:center;border-radius:8px;font:900 15px/1 system-ui;color:#0f172a;box-shadow:0 2px 4px rgba(0,0,0,.45);border:1.5px solid rgba(255,255,255,.55)}
.pmh-hint{text-align:center;font-size:10.5px;color:var(--m);padding:2px 10px 5px;background:var(--bg2);border-bottom:1px solid rgba(255,255,255,.08)}
.pmh-gh,.pmh-gr{display:grid;grid-template-columns:repeat(var(--cols,5),1fr);text-align:center}
.pmh-gh{background:rgba(0,0,0,.32);padding:4px 6px;font-weight:700}
.pmh-gr{background:var(--row);padding:7px 6px;border-top:1px solid rgba(255,255,255,.1)}
.pmh-cell{display:flex;flex-direction:column;align-items:center;gap:3px;padding:2px 4px;border-right:1px solid rgba(255,255,255,.08)}
.pmh-cell:last-child{border-right:none}
.pmh-pill{background:#111827;color:#fff;border:1px solid rgba(255,255,255,.32);border-radius:999px;padding:2px 8px;font:800 12px/1.1 system-ui}
.pmh-pill.ok{background:#15803d;border-color:#86efac}
.pmh-pill.sure{background:#0369a1;border-color:#7dd3fc}
.pmh-dot{width:6px;height:6px;border-radius:50%;background:rgba(255,255,255,.24);display:inline-block;margin:0 1.5px}
.pmh-dot.on{background:#fde047;transform:scale(1.3);box-shadow:0 0 4px #fde047}
.pmh-ftr{display:flex;justify-content:space-between;padding:4px 10px;font-size:10px;color:var(--m);background:rgba(0,0,0,.28)}
`;

HOH.resolveThemeClass = function () {
  const t = HOH.prefs.theme;
  if (t === 'light' || t === 'dark') return 'pmh-' + t;
  return (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'pmh-dark' : 'pmh-light';
};

HOH.formatStock = function (n) {
  if (n == null) return '—';
  if (n >= 1e6) return (Math.floor(n / 1e5) / 10).toFixed(1).replace('.', ',') + ' M';
  if (n >= 1e4) return (Math.floor(n / 100) / 10).toFixed(1).replace('.', ',') + ' K';
  return n.toLocaleString('cs-CZ');
};

HOH.renderGiftVisual = function (gift, s = 32) {
  const url = gift && HOH.state.croppedIcons[gift.index];
  if (url) return `<img src="${url}" class="pmh-ico" width="${s}" height="${s}" draggable="false" alt="${gift.index + 1}."/>`;
  const col = (gift && gift.color) || '#eab308';
  return `<div class="pmh-numbox" style="width:${s}px;height:${s}px;background:${col}">${gift ? gift.index + 1 : 1}.</div>`;
};

HOH.cancelCanvasIconCrop = function () {
  if (HOH._cropTimers) { HOH._cropTimers.forEach(clearTimeout); HOH._cropTimers = null; }
};

HOH.tryCropIconsFromCanvas = function () {
  const st = HOH.state, k = st.gifts.length;
  if (k < 2) return false;
  const cv = document.querySelector('#unity-canvas') || document.querySelector('canvas');
  if (!cv || cv.width < 320 || cv.height < 240) return false;

  const W = cv.width, H = cv.height;
  const y0 = Math.floor(H * 0.72), y1 = Math.floor(H * 0.998), bh = y1 - y0;
  if (bh < 36) return false;

  const strip = document.createElement('canvas');
  strip.width = W; strip.height = bh;
  const ctx = strip.getContext('2d', { willReadFrequently: true });
  let d;
  try {
    ctx.drawImage(cv, 0, y0, W, bh, 0, 0, W, bh);
    d = ctx.getImageData(0, 0, W, bh).data;
  } catch (_) { return false; }

  const hy0 = Math.floor(bh * 0.55), hy1 = Math.floor(bh * 0.95);
  const lx0 = Math.floor(W * 0.04), lx1 = Math.floor(W * 0.11);
  const rx0 = Math.floor(W * 0.89), rx1 = Math.floor(W * 0.96);

  const avgM = (x0, x1) => {
    let r = 0, g = 0, b = 0, c = 0;
    for (let y = hy0; y < hy1; y += 3) {
      for (let x = x0; x < x1; x += 3) {
        const o = (y * W + x) * 4;
        r += d[o]; g += d[o + 1]; b += d[o + 2]; c++;
      }
    }
    return c ? [r / c, g / c, b / c] : [0, 0, 0];
  };
  const lm = avgM(lx0, lx1), rm = avgM(rx0, rx1);
  if (!(lm[0] >= lm[1] - 8 && lm[0] > 95 && rm[0] >= rm[1] - 8 && rm[0] > 95)) return false;

  const bgR = new Float32Array(bh), bgG = new Float32Array(bh), bgB = new Float32Array(bh);
  for (let y = 0; y < bh; y++) {
    let r = 0, g = 0, b = 0, c = 0;
    for (let x = lx0; x < lx1; x += 2) { const o = (y * W + x) * 4; r += d[o]; g += d[o + 1]; b += d[o + 2]; c++; }
    for (let x = rx0; x < rx1; x += 2) { const o = (y * W + x) * 4; r += d[o]; g += d[o + 1]; b += d[o + 2]; c++; }
    bgR[y] = r / c; bgG[y] = g / c; bgB[y] = b / c;
  }

  // 1. Vodorovné hrany podnosu "Nabídka surovin" [tx0..tx1]
  const ry0 = Math.floor(bh * 0.72), ry1 = Math.floor(bh * 0.92), rCnt = Math.max(1, ry1 - ry0);
  const colD = new Float32Array(W);
  for (let y = ry0; y < ry1; y++) {
    const br = bgR[y], bg = bgG[y], bb = bgB[y];
    for (let x = 0; x < W; x++) {
      const o = (y * W + x) * 4;
      colD[x] += Math.hypot(d[o] - br, d[o + 1] - bg, d[o + 2] - bb);
    }
  }
  let nMax = 0;
  for (let x = 0; x < W; x++) {
    colD[x] /= rCnt;
    if (((x >= lx0 && x < lx1) || (x >= rx0 && x < rx1)) && colD[x] > nMax) nMax = colD[x];
  }
  const thrX = Math.max(14, nMax + 7);
  let tx0 = -1, tx1 = -1;
  for (let x = Math.floor(W * 0.11); x < Math.floor(W * 0.89); x++) {
    if ((colD[x - 2] + colD[x - 1] + colD[x] + colD[x + 1] + colD[x + 2]) / 5 > thrX) {
      if (tx0 < 0) tx0 = x;
      tx1 = x;
    }
  }
  const tw = tx1 - tx0;
  if (tx0 < 0 || tw < 40) return false;

  // 2. Svislé hrany podnosu [ty0..ty1] detekované odspodu nahoru (nezávisle na poměru stran okna)
  const ix0 = tx0 + 6, ix1 = tx1 - 6;
  if (ix1 - ix0 < 20) return false;
  const thrY = Math.max(22, nMax + 10);
  const rowP25 = new Float32Array(bh);
  const sampleBuf = [];
  for (let y = 0; y < bh; y++) {
    sampleBuf.length = 0;
    const br = bgR[y], bg = bgG[y], bb = bgB[y];
    for (let x = ix0; x < ix1; x += 2) {
      const o = (y * W + x) * 4;
      sampleBuf.push(Math.hypot(d[o] - br, d[o + 1] - bg, d[o + 2] - bb));
    }
    sampleBuf.sort((a, b) => a - b);
    rowP25[y] = sampleBuf[Math.floor(sampleBuf.length * 0.25)] || 0;
  }

  let ty1 = -1;
  for (let y = bh - 1; y > Math.floor(bh * 0.40); y--) {
    if (rowP25[y] > thrY) { ty1 = y; break; }
  }
  if (ty1 < 0) return false;
  let ty0 = ty1;
  for (let y = ty1; y > 0; y--) {
    if (rowP25[y] > thrY) ty0 = y;
    else break;
  }

  const th = ty1 - ty0, slotW = tw / k;
  if (th < 24 || slotW / th < 0.62 || slotW / th > 1.50) return false;

  // 3. Čtvercový 1:1 výřez celých ikon odvozený ze skutečné výšky podnosu (bez titulku i bez ceny)
  const pad = tw * (k >= 5 ? 0.018 : 0.028), inW = tw - 2 * pad;
  const sz = Math.max(20, Math.round(Math.min((inW / k) * 0.82, th * 0.70)));
  const iy0 = Math.max(0, Math.min(bh - sz, Math.round(ty0 - 0.21 * th)));

  const ic = document.createElement('canvas');
  ic.width = 64; ic.height = 64;
  const iCtx = ic.getContext('2d', { willReadFrequently: true });
  const out = {};

  for (let i = 0; i < k; i++) {
    const cx = tx0 + pad + (i + 0.5) * (inW / k);
    const bx = Math.max(0, Math.min(W - sz, Math.round(cx - sz / 2)));
    iCtx.clearRect(0, 0, 64, 64);
    iCtx.drawImage(strip, bx, iy0, sz, sz, 0, 0, 64, 64);

    const id = iCtx.getImageData(8, 8, 48, 48).data;
    let s1 = 0, s2 = 0, n = id.length / 4;
    for (let p = 0; p < id.length; p += 4) {
      const l = 0.299 * id[p] + 0.587 * id[p + 1] + 0.114 * id[p + 2];
      s1 += l; s2 += l * l;
    }
    if (Math.sqrt(Math.max(0, s2 / n - (s1 / n) * (s1 / n))) < 16) return false;
    out[i] = ic.toDataURL('image/png');
  }

  st.croppedIcons = out;
  HOH.renderPanel();
  return true;
};

HOH.scheduleCanvasIconCrop = function (gameId) {
  HOH.cancelCanvasIconCrop();
  HOH._cropTimers = [200, 500, 950, 1600, 2600, 4000].map((ms) => setTimeout(() => {
    if (HOH.state.gameId !== gameId || !HOH.state.gifts.length) return;
    if (Object.keys(HOH.state.croppedIcons).length === HOH.state.gifts.length) return;
    if (HOH.tryCropIconsFromCanvas()) HOH.cancelCanvasIconCrop();
  }, ms));
};

HOH.alignToCanvas = function (root) {
  if (!root) return;
  const cv = document.querySelector('#unity-canvas') || document.querySelector('canvas');
  const r = cv ? cv.getBoundingClientRect() : null;
  if (r && r.width > 320) {
    const ratio = (HOH.state.pirateCount || 5) * 0.167;
    const targetW = Math.round(Math.min(r.width * Math.min(0.94, Math.max(0.55, ratio)), window.innerWidth - 16));
    root.style.width = Math.max(460, targetW) + 'px';
  }
  if (typeof HOH.prefs.pos.top === 'number' && typeof HOH.prefs.pos.left === 'number') {
    root.style.transform = 'none';
    root.style.top = Math.max(4, Math.min(window.innerHeight - 48, HOH.prefs.pos.top)) + 'px';
    root.style.left = Math.max(4, Math.min(window.innerWidth - 140, HOH.prefs.pos.left)) + 'px';
  } else if (r && r.width > 320) {
    root.style.transform = 'translateX(-50%)';
    root.style.left = Math.round(r.left + r.width / 2) + 'px';
    root.style.top = Math.round(Math.max(8, r.top + r.height * 0.052)) + 'px';
  } else {
    root.style.transform = 'translateX(-50%)';
    root.style.left = '50%';
    root.style.top = '48px';
  }
};

HOH.mountPanel = function () {
  if (document.getElementById('pmhoh-root')) return;
  const stEl = document.createElement('style');
  stEl.id = 'pmhoh-styles';
  stEl.textContent = HOH_STYLES;
  (document.head || document.documentElement).appendChild(stEl);

  const root = document.createElement('div');
  root.id = 'pmhoh-root';
  document.body.appendChild(root);
  HOH.alignToCanvas(root);

  let drag = null;
  root.addEventListener('mousedown', (ev) => {
    if (!ev.target.closest('.pmh-hdr') || ev.target.closest('button')) return;
    const r = root.getBoundingClientRect();
    root.style.transform = 'none';
    root.style.left = r.left + 'px';
    drag = { dx: ev.clientX - r.left, dy: ev.clientY - r.top };
    ev.preventDefault();
  });
  window.addEventListener('mousemove', (ev) => {
    if (!drag) return;
    const l = Math.max(4, Math.min(window.innerWidth - 120, ev.clientX - drag.dx));
    const t = Math.max(4, Math.min(window.innerHeight - 40, ev.clientY - drag.dy));
    root.style.left = l + 'px'; root.style.top = t + 'px';
    HOH.prefs.pos = { top: Math.round(t), left: Math.round(l) };
  });
  window.addEventListener('mouseup', () => { if (drag) { drag = null; HOH.savePrefs(); } });
  window.addEventListener('resize', () => HOH.alignToCanvas(root));
  if (window.matchMedia) {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    if (mq.addEventListener) mq.addEventListener('change', () => HOH.renderPanel());
  }
  HOH.onUpdate = HOH.renderPanel;
  HOH.renderPanel();
};
