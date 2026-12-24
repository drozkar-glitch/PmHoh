// STAVITEL_JS_APP: PmHoh
// STAVITEL_JS_OUT: pm-hoh.js

const HOH_ICON_3D_SVG = '<svg viewBox="0 0 64 64" width="22" height="22" style="display:block;flex-shrink:0"><defs><linearGradient id="pmhg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fde047"/><stop offset="100%" stop-color="#b45309"/></linearGradient><linearGradient id="pmhe" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#6ee7b7"/><stop offset="100%" stop-color="#065f46"/></linearGradient></defs><circle cx="32" cy="32" r="27" fill="url(#pmhg)" stroke="#78350f" stroke-width="2"/><circle cx="32" cy="32" r="21" fill="#1c1208"/><polygon points="32,12 48,24 42,46 22,46 16,24" fill="url(#pmhe)" stroke="#a7f3d0" stroke-width="1.5"/><polygon points="32,12 48,24 32,31" fill="#34d399" opacity=".65"/></svg>';

HOH.renderGiftSvg = function (type, c, s = 30) {
  const g = {
    coin: `<circle cx="16" cy="16" r="13" fill="${c}" stroke="#78350f" stroke-width="2"/><circle cx="16" cy="16" r="8.5" fill="none" stroke="#fef08a" stroke-width="1.6"/>`,
    food: `<path d="M9 22c0-7 6-13 14-13 0 8-6 14-14 14z" fill="${c}" stroke="#365314" stroke-width="1.6"/><path d="M9 23l11-11" stroke="#ecfccb" stroke-width="1.5"/>`,
    locket: `<path d="M16 4v4" stroke="#fde047" stroke-width="2"/><ellipse cx="16" cy="18" rx="10" ry="11" fill="${c}" stroke="#fde047" stroke-width="2"/><ellipse cx="16" cy="18" rx="6" ry="7" fill="#38bdf8" opacity=".85"/>`,
    retort: `<circle cx="14" cy="19" r="8" fill="${c}" stroke="#7c2d12" stroke-width="1.8"/><path d="M14 11c0-4 8-4 12 3l-2 2c-3-4-6-4-6-1" fill="${c}" stroke="#7c2d12" stroke-width="1.6"/>`,
    goblet: `<path d="M9 7h14l-2 9a5 5 0 0 1-10 0z" fill="${c}" stroke="#365314" stroke-width="1.7"/><path d="M16 18v7M11 25h10" stroke="#fde047" stroke-width="2.2" stroke-linecap="round"/>`,
    glass: `<polygon points="8,14 18,8 25,15 15,22" fill="${c}" stroke="#475569" stroke-width="1.6"/><polygon points="8,14 15,22 15,25 8,17" fill="#94a3b8"/>`,
    flask: `<path d="M13 6h6M14 6v6l-7 12a2 2 0 0 0 1.7 3h14.6a2 2 0 0 0 1.7-3l-7-12V6" fill="${c}" stroke="#e0f2fe" stroke-width="1.7"/>`,
    vase: `<path d="M12 7h8l-1.5 4c3.5 2.5 4.5 7.5 2.5 12a3 3 0 0 1-2.7 2h-4.6a3 3 0 0 1-2.7-2c-2-4.5-1-9.5 2.5-12z" fill="${c}" stroke="#ccfbf1" stroke-width="1.6"/>`,
    gem: `<polygon points="16,5 26,13 22,26 10,26 6,13" fill="${c}" stroke="#f3e8ff" stroke-width="1.7"/>`,
    good: `<rect x="7" y="8" width="18" height="16" rx="3" fill="${c}" stroke="#fff" stroke-width="1.5"/><path d="M7 14h18M16 8v16" stroke="rgba(0,0,0,.35)" stroke-width="1.5"/>`
  };
  return `<svg viewBox="0 0 32 32" width="${s}" height="${s}" style="display:block;filter:drop-shadow(0 2px 2px rgba(0,0,0,.5))">${g[type] || g.good}</svg>`;
};

const HOH_STYLES = `
#pmhoh-root{position:fixed;z-index:2147483646;width:684px;max-width:calc(100vw - 16px);font:12px/1.35 system-ui,"Segoe UI",sans-serif;border-radius:8px;box-shadow:0 12px 34px rgba(0,0,0,.65);border:2px solid var(--b);background:var(--bg);color:var(--fg);user-select:none;overflow:hidden}
#pmhoh-root.pmh-dark{--h:linear-gradient(#7c2d12,#4a1908);--bg:#211c17;--bg2:#2d261f;--row:linear-gradient(#2e3b23,#3d5229);--fg:#f8fafc;--m:#cbd5e1;--b:#854d0e;--a:#f59e0b;--g:#4ade80}
#pmhoh-root.pmh-light{--h:linear-gradient(#9a3412,#6c240c);--bg:#f5efe6;--bg2:#e7dec8;--row:linear-gradient(#d9ead3,#b6d7a8);--fg:#1e293b;--m:#475569;--b:#a16207;--a:#b45309;--g:#15803d}
#pmhoh-root.pmh-compact{width:auto;border-radius:999px}
.pmh-hdr{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:5px 10px;background:var(--h);color:#fde68a;cursor:move;border-bottom:1px solid var(--b)}
#pmhoh-root.pmh-compact .pmh-hdr{border-bottom:none;padding:5px 12px}
.pmh-b{background:rgba(0,0,0,.35);color:#fde68a;border:1px solid rgba(253,230,138,.35);border-radius:5px;padding:1px 6px;font:700 11px/1.3 system-ui;cursor:pointer}
.pmh-b:hover{background:rgba(255,255,255,.16)}
.pmh-opts,.pmh-set{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:5px 12px;background:rgba(0,0,0,.25);border-bottom:1px solid rgba(255,255,255,.08)}
.pmh-opts{font-weight:700}
.pmh-chk{display:inline-flex;align-items:center;gap:5px;cursor:pointer}
.pmh-sb{display:flex;align-items:center;gap:9px;padding:7px 12px 4px;background:var(--bg2);overflow-x:auto}
.pmh-gi{display:flex;flex-direction:column;align-items:center;min-width:54px;padding:3px 5px;border-radius:7px;border:1px solid transparent;cursor:grab;position:relative}
.pmh-gi:hover{border-color:var(--a);background:rgba(245,158,11,.1)}
.pmh-gi.sav{border-color:#ef4444;background:rgba(239,68,68,.12)}
.pmh-gi.dead{opacity:.35;filter:grayscale(.8)}
.pmh-gn{position:absolute;top:1px;left:3px;font:800 10px/1 system-ui;color:var(--m)}
.pmh-gc{position:absolute;top:1px;right:3px;font:700 9px/1 system-ui;color:#38bdf8;cursor:pointer}
.pmh-gs{font:800 11px/1.2 system-ui;color:var(--g);margin-top:2px;white-space:nowrap}
.pmh-hint{text-align:center;font-size:10.5px;color:var(--m);padding:2px 10px 5px;background:var(--bg2);border-bottom:1px solid rgba(255,255,255,.08)}
.pmh-gh,.pmh-gr{display:grid;grid-template-columns:repeat(var(--cols,5),1fr);text-align:center}
.pmh-gh{background:rgba(0,0,0,.3);padding:4px 6px;font-weight:700}
.pmh-gr{background:var(--row);padding:8px 6px;border-top:1px solid rgba(255,255,255,.1)}
.pmh-cell{display:flex;flex-direction:column;align-items:center;gap:3px;padding:2px 4px;border-right:1px solid rgba(255,255,255,.08)}
.pmh-cell:last-child{border-right:none}
.pmh-pill{background:#111827;color:#fff;border:1px solid rgba(255,255,255,.3);border-radius:999px;padding:2px 8px;font:800 12px/1.1 system-ui}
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
  if (n >= 1e6) return (n / 1e6).toFixed(1).replace('.', ',') + ' M';
  if (n >= 1e4) return (n / 1e3).toFixed(1).replace('.', ',') + ' K';
  return n.toLocaleString('cs-CZ');
};

HOH.mountPanel = function () {
  if (document.getElementById('pmhoh-root')) return;
  const stEl = document.createElement('style');
  stEl.id = 'pmhoh-styles';
  stEl.textContent = HOH_STYLES;
  (document.head || document.documentElement).appendChild(stEl);

  const root = document.createElement('div');
  root.id = 'pmhoh-root';
  const top = typeof HOH.prefs.pos.top === 'number' ? HOH.prefs.pos.top : 44;
  root.style.top = Math.max(4, Math.min(window.innerHeight - 50, top)) + 'px';
  if (typeof HOH.prefs.pos.left === 'number') {
    root.style.left = Math.max(4, Math.min(window.innerWidth - 160, HOH.prefs.pos.left)) + 'px';
  } else {
    root.style.left = '50%';
    root.style.transform = 'translateX(-50%)';
  }
  document.body.appendChild(root);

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
    root.style.left = l + 'px';
    root.style.top = t + 'px';
    HOH.prefs.pos = { top: Math.round(t), left: Math.round(l) };
  });
  window.addEventListener('mouseup', () => { if (drag) { drag = null; HOH.savePrefs(); } });
  if (window.matchMedia) {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    if (mq.addEventListener) mq.addEventListener('change', () => HOH.renderPanel());
  }
  if (typeof HOH.solveNegotiation === 'function' && HOH.state.gifts.length > 0 && !HOH.state.solution) {
    HOH.state.solution = HOH.solveNegotiation();
  }
  HOH.onUpdate = HOH.renderPanel;
  HOH.renderPanel();
};
