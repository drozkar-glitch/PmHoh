// STAVITEL_JS_APP: PmHoh
// STAVITEL_JS_OUT: pm-hoh.js

const HOH_ICON_3D_SVG = '<img src="data:image/webp;base64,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" width="24" height="24" alt="" draggable="false" style="display:block;flex-shrink:0;filter:drop-shadow(0 1px 2px rgba(0,0,0,.65))"/>';

const HOH_STYLES = `
#pmhoh-root{position:fixed;z-index:2147483646;width:760px;max-width:calc(100vw - 16px);font:12px/1.35 system-ui,"Segoe UI",sans-serif;border-radius:8px;box-shadow:0 12px 34px rgba(0,0,0,.68);border:2px solid var(--b);background:var(--bg);color:var(--fg);user-select:none;overflow:hidden}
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
.pmh-sb{display:flex;align-items:center;gap:12px;padding:6px 14px 5px;background:var(--bg2);overflow-x:auto}
.pmh-sb>:first-child{margin-left:auto}
.pmh-sb>:last-child{margin-right:auto}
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
.pmh-ftr{display:flex;justify-content:space-between;align-items:center;padding:4px 18px 4px 10px;font-size:10px;color:var(--m);background:rgba(0,0,0,.28);position:relative}
.pmh-rsz{position:absolute;right:0;bottom:0;width:16px;height:16px;cursor:ew-resize;opacity:.7}
.pmh-rsz:hover{opacity:1}
.pmh-rsz::after{content:"";position:absolute;right:3px;bottom:3px;width:7px;height:7px;border-right:2px solid var(--a);border-bottom:2px solid var(--a)}
#pmhoh-root.pmh-short .pmh-hdr,#pmhoh-root.pmh-short .pmh-opts,#pmhoh-root.pmh-short .pmh-set{padding-top:3px;padding-bottom:3px}
#pmhoh-root.pmh-short .pmh-sb{padding-top:4px;padding-bottom:3px}
#pmhoh-root.pmh-short .pmh-gi{padding-top:10px;padding-bottom:2px}
#pmhoh-root.pmh-short .pmh-hint{padding-top:1px;padding-bottom:3px;font-size:10px}
#pmhoh-root.pmh-short .pmh-gh{padding-top:2px;padding-bottom:2px}
#pmhoh-root.pmh-short .pmh-gr{padding-top:4px;padding-bottom:4px}
#pmhoh-root.pmh-short .pmh-ftr{padding-top:2px;padding-bottom:2px}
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

HOH.isShortCanvas = function () {
  const cv = document.querySelector('#unity-canvas') || document.querySelector('canvas');
  const r = cv ? cv.getBoundingClientRect() : null;
  return Boolean(r && r.height > 200 && (r.height < 630 || r.width / r.height > 1.72));
};

HOH.alignToCanvas = function (root) {
  if (!root) return;
  const cv = document.querySelector('#unity-canvas') || document.querySelector('canvas');
  const r = cv ? cv.getBoundingClientRect() : null;
  const pos = HOH.prefs.pos || {};
  const maxW = Math.max(380, window.innerWidth - 16);
  const geom = (r && r.width > 320 && r.height > 200) ? Math.sqrt(r.width * r.height) : 0;

  if (typeof pos.width === 'number' && pos.width >= 380) {
    root.style.width = Math.min(maxW, Math.round(pos.width)) + 'px';
  } else if (geom > 0) {
    const pCnt = HOH.state.pirateCount || 5;
    const autoW = Math.round(pCnt * 0.191 * geom);
    const capW = Math.min(Math.round(r.width * 0.94), maxW);
    root.style.width = Math.max(380, Math.min(capW, autoW)) + 'px';
  }

  if (typeof pos.top === 'number' && typeof pos.left === 'number') {
    root.style.transform = 'none';
    root.style.top = Math.max(4, Math.min(window.innerHeight - 48, pos.top)) + 'px';
    root.style.left = Math.max(4, Math.min(window.innerWidth - 140, pos.left)) + 'px';
  } else if (r && r.width > 320) {
    const shiftX = geom > 0 ? Math.round(0.011 * geom) : 0;
    root.style.transform = 'translateX(-50%)';
    root.style.left = Math.round(r.left + r.width / 2 - shiftX) + 'px';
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

  let drag = null, rsz = null;
  root.addEventListener('mousedown', (ev) => {
    if (ev.target.closest('.pmh-rsz')) {
      const r = root.getBoundingClientRect();
      const hasCustomPos = typeof HOH.prefs.pos.left === 'number';
      rsz = { startX: ev.clientX, startW: r.width, sym: !hasCustomPos };
      ev.preventDefault();
      ev.stopPropagation();
      return;
    }
    if (!ev.target.closest('.pmh-hdr') || ev.target.closest('button')) return;
    const r = root.getBoundingClientRect();
    root.style.transform = 'none';
    root.style.left = r.left + 'px';
    drag = { dx: ev.clientX - r.left, dy: ev.clientY - r.top };
    ev.preventDefault();
  });
  window.addEventListener('mousemove', (ev) => {
    if (rsz) {
      const delta = (ev.clientX - rsz.startX) * (rsz.sym ? 2 : 1);
      const nw = Math.max(380, Math.min(window.innerWidth - 16, Math.round(rsz.startW + delta)));
      root.style.width = nw + 'px';
      HOH.prefs.pos = Object.assign({}, HOH.prefs.pos, { width: nw });
      return;
    }
    if (!drag) return;
    const l = Math.max(4, Math.min(window.innerWidth - 120, ev.clientX - drag.dx));
    const t = Math.max(4, Math.min(window.innerHeight - 40, ev.clientY - drag.dy));
    root.style.left = l + 'px'; root.style.top = t + 'px';
    HOH.prefs.pos = Object.assign({}, HOH.prefs.pos, { top: Math.round(t), left: Math.round(l) });
  });
  window.addEventListener('mouseup', () => {
    if (drag || rsz) { drag = null; rsz = null; HOH.savePrefs(); }
  });
  window.addEventListener('resize', () => HOH.alignToCanvas(root));
  if (window.matchMedia) {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    if (mq.addEventListener) mq.addEventListener('change', () => HOH.renderPanel());
  }
  HOH.onUpdate = HOH.renderPanel;
  HOH.renderPanel();
};
