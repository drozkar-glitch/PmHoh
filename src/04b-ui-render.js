// STAVITEL_JS_APP: PmHoh
// STAVITEL_JS_OUT: pm-hoh.js

HOH.renderPanel = function () {
  const root = document.getElementById('pmhoh-root');
  if (!root) return;
  const st = HOH.state;
  if (st.gifts.length > 0 && !st.solution && typeof HOH.solveNegotiation === 'function') {
    st.solution = HOH.solveNegotiation();
  }
  const sol = st.solution;

  if (st.gifts.length === 0 || st.panelHidden) {
    root.style.display = 'none';
    root.innerHTML = '';
    return;
  }

  root.style.display = '';
  HOH.alignToCanvas(root);
  const isCompact = Boolean(HOH.prefs.minimized);
  root.className = HOH.resolveThemeClass() + (isCompact ? ' pmh-compact' : '');
  root.style.setProperty('--cols', String(st.pirateCount || 5));

  const roundNow = Math.min(st.maxTurns, st.turns.length + 1);
  const probStr = sol && sol.winProb !== null ? (Math.round(sol.winProb) + '%') : '—';
  const hdrRight = (sol && sol.status === 'won') ? 'Vyřešeno 100%' : `Šance: ${probStr} - Kolo ${roundNow}/${st.maxTurns}`;

  if (isCompact) {
    root.innerHTML =
      `<div class="pmh-hdr"><div style="display:flex;align-items:center;gap:7px">${HOH_ICON_3D_SVG}<b>Tabulka Vyjednávání • ${hdrRight}</b></div>` +
      `<div style="display:flex;gap:4px"><button class="pmh-b" data-act="unhide" title="Rozbalit">▼</button>` +
      `<button class="pmh-b" data-act="hide" title="Schovat (Alt+H)">✖</button></div></div>`;
    HOH.bindPanelEvents(root);
    return;
  }

  const stockItems = HOH.getOrderedGiftIndices(st.gifts).map((gIdx) => {
    const g = st.gifts[gIdx];
    const sav = HOH.isGiftSaved(g) ? ' sav' : '';
    const dead = (sol && sol.deadGifts && sol.deadGifts.has(gIdx)) ? ' dead' : '';
    const stk = HOH.getKnownStock(g);
    const cap = HOH.getManualCap(g);
    return `<div class="pmh-gi${sav}${dead}" draggable="true" data-gidx="${gIdx}" title="${g.tooltip} • Cena za tah: ${g.unitCost.toLocaleString('cs-CZ')} (klik = šetřit, přetažení = pořadí)"><span class="pmh-gn">${gIdx + 1}.</span><span class="pmh-gc" data-cap="${gIdx}" title="Max kusů v 1 tahu">${cap === null ? '∞' : ('≤' + cap)}</span>${HOH.renderGiftVisual(g, 30)}<span class="pmh-gs">${HOH.formatStock(stk)}</span></div>`;
  }).join('');

  const k = st.gifts.length;
  const hdrCols = Array.from({ length: st.pirateCount }, (_, i) => `<div>Osoba ${i + 1}</div>`).join('');
  const moveCols = Array.from({ length: st.pirateCount }, (_, pIdx) => {
    const gIdx = (sol && sol.move) ? sol.move[pIdx] : (pIdx % k);
    const g = st.gifts[gIdx] || st.gifts[0];
    const isOk = sol && sol.lockedGift[pIdx] >= 0;
    const isSure = !isOk && sol && sol.certainAt[pIdx];
    const pillCls = isOk ? 'pmh-pill ok' : (isSure ? 'pmh-pill sure' : 'pmh-pill');
    const dots = Array.from({ length: k }, (__, d) => `<span class="pmh-dot${d === gIdx ? ' on' : ''}"></span>`).join('');
    return `<div class="pmh-cell" title="${g.tooltip}"><div style="display:flex;align-items:center;gap:6px">${HOH.renderGiftVisual(g, 36)}<span class="${pillCls}">${isOk ? '✓' : (gIdx + 1) + '.'}</span></div><div>${dots}</div><div style="font-weight:700;font-size:10.5px">${isOk ? 'Hotovo' : g.unitCost.toLocaleString('cs-CZ')}</div></div>`;
  }).join('');

  let pirateQuick = '';
  if (!st.pirateCountLocked && st.turns.length === 0) {
    const pb = [3, 4, 5, 6].map((c) => `<button class="pmh-b" data-act="set-p" data-val="${c}"${st.pirateCount === c ? ' style="background:#b45309;color:#fff"' : ''}>${c}</button>`).join(' ');
    pirateQuick = `<span style="font-size:11px">Postav: ${pb}</span>`;
  }

  let extra = '';
  if (st.settingsOpen) {
    extra += `<div class="pmh-set" style="font-size:11px"><span><button class="pmh-b" data-act="center">Vycentrovat nad postavy</button> <button class="pmh-b" data-act="recrop">📷 Načíst ikony z lišty</button></span><span><button class="pmh-b" data-act="rst">Výchozí pořadí</button> <button class="pmh-b" data-act="t-man">Ruční zadání</button></span></div>`;
  }

  if (st.mode === 'manual' || st.manualOpen) {
    const ic = ['🟢', '🟡', '🔴'];
    const mCols = Array.from({ length: st.pirateCount }, (_, p) => {
      const lck = sol && sol.lockedGift[p] >= 0;
      const gv = lck ? sol.lockedGift[p] : (st.manualDraft[p] || 0);
      const rv = lck ? 0 : (st.manualResults[p] !== undefined ? st.manualResults[p] : 2);
      const dis = lck ? ' disabled' : '';
      return `<div class="pmh-cell"><div style="display:flex;gap:3px"><button class="pmh-b" data-act="m-g" data-p="${p}"${dis}>${gv + 1}.</button><button class="pmh-b" data-act="m-r" data-p="${p}"${dis}>${ic[rv]}</button></div></div>`;
    }).join('');
    extra += `<div class="pmh-gr" style="background:rgba(0,0,0,.25);padding:5px 6px">${mCols}</div><div class="pmh-set" style="justify-content:center"><button class="pmh-b" data-act="m-sub">Zapsat odehraný tah</button><button class="pmh-b" data-act="m-plus">+Surovina</button><button class="pmh-b" data-act="m-min">-Surovina</button></div>`;
  }

  const thLbl = HOH.prefs.theme === 'auto' ? 'Auto' : (HOH.prefs.theme === 'light' ? 'Den' : 'Noc');
  const warn = (sol && sol.stockWarning) ? '<div style="background:rgba(239,68,68,.22);text-align:center;padding:3px 8px;font-size:11px;color:#fca5a5">Pozor: pro zbývající kombinace chybí na skladě omezená surovina!</div>' : '';

  root.innerHTML =
    `<div class="pmh-hdr"><div style="display:flex;align-items:center;gap:8px">${HOH_ICON_3D_SVG}<b style="font-size:13px">Tabulka Vyjednávání</b><span style="font-size:11px;opacity:.85">${st.encounterInfo || ''}</span></div>` +
    `<div style="display:flex;gap:4px"><button class="pmh-b" data-act="recrop" title="Znovu vyříznout ikony z dolní lišty">📷</button><button class="pmh-b" data-act="theme" title="Motiv Auto / Den / Noc">${thLbl}</button><button class="pmh-b" data-act="set" title="Nastavení">⚙</button><button class="pmh-b" data-act="min" title="Sbalit na lištu">▲</button><button class="pmh-b" data-act="hide" title="Schovat okno (Alt+H)">✖</button></div></div>` +
    `<div class="pmh-opts"><label class="pmh-chk"><input type="checkbox" data-chk="curr"${HOH.prefs.saveCurrentGoods ? ' checked' : ''}/> Šetřit současné zboží?</label><label class="pmh-chk"><input type="checkbox" data-chk="rare"${HOH.prefs.saveRare ? ' checked' : ''}/> Šetřit vzácné?</label>${pirateQuick}<span style="color:#fbbf24">${hdrRight}</span></div>` +
    extra +
    `<div class="pmh-sb"><span style="font-size:11px;color:var(--m);white-space:nowrap">Ø Množství</span>${stockItems}</div>` +
    `<div class="pmh-hint">Číslo <b>1. až ${k}.</b> i žlutá tečka odpovídají pořadí v dolní liště hry zleva • Klik = šetřit • Přetažení = změna pořadí • <b>Alt+H</b> skryje</div>` +
    warn +
    `<div class="pmh-gh">${hdrCols}</div><div class="pmh-gr">${moveCols}</div>` +
    `<div class="pmh-ftr"><span>© 2026 Created by Pavel Mareš</span><span>Zbývá kombinací: ${sol ? sol.remainingCount.toLocaleString('cs-CZ') : '—'}</span></div>`;

  HOH.bindPanelEvents(root);
};

HOH.bindPanelEvents = function (root) {
  const st = HOH.state;
  root.querySelectorAll('button[data-act]').forEach((b) => {
    b.onclick = (e) => {
      e.stopPropagation();
      const a = b.getAttribute('data-act');
      if (a === 'min') { HOH.prefs.minimized = true; HOH.savePrefs(); HOH.renderPanel(); }
      else if (a === 'unhide') { HOH.prefs.minimized = false; st.panelHidden = false; HOH.savePrefs(); HOH.renderPanel(); }
      else if (a === 'hide') {
        if (st.mode === 'manual' && typeof HOH.clearActiveNegotiation === 'function') HOH.clearActiveNegotiation();
        else { st.panelHidden = true; HOH.renderPanel(); }
      } else if (a === 'set') { st.settingsOpen = !st.settingsOpen; HOH.renderPanel(); }
      else if (a === 'center') { HOH.prefs.pos = { top: null, left: null }; HOH.savePrefs(); HOH.renderPanel(); }
      else if (a === 'recrop') { st.croppedIcons = {}; if (!HOH.tryCropIconsFromCanvas()) HOH.renderPanel(); }
      else if (a === 'theme') {
        const o = ['auto', 'light', 'dark'];
        HOH.prefs.theme = o[(o.indexOf(HOH.prefs.theme) + 1) % 3];
        HOH.savePrefs(); HOH.renderPanel();
      } else if (a === 'rst') {
        HOH.prefs.customOrder = []; HOH.prefs.savedKeys = {}; HOH.savePrefs(); HOH.notify();
      } else if (a === 'set-p') {
        const c = Number(b.getAttribute('data-val')) || 5;
        HOH.prefs.defaultPirates = c; st.pirateCount = c; HOH.savePrefs(); HOH.notify();
      } else if (a === 't-man') {
        st.manualOpen = !st.manualOpen;
        if (st.manualOpen && st.solution && st.solution.move) st.manualDraft = st.solution.move.slice();
        HOH.renderPanel();
      } else if (a === 'm-g') {
        const p = Number(b.getAttribute('data-p'));
        st.manualDraft[p] = ((st.manualDraft[p] || 0) + 1) % st.gifts.length;
        HOH.renderPanel();
      } else if (a === 'm-r') {
        const p = Number(b.getAttribute('data-p'));
        st.manualResults[p] = ((st.manualResults[p] !== undefined ? st.manualResults[p] : 2) + 1) % 3;
        HOH.renderPanel();
      } else if (a === 'm-plus' || a === 'm-min') {
        HOH.initManualGame(st.pirateCount, st.gifts.length + (a === 'm-plus' ? 1 : -1));
      } else if (a === 'm-sub') {
        const slots = Array.from({ length: st.pirateCount }, (_, p) => {
          const lck = st.solution && st.solution.lockedGift[p] >= 0;
          const gIdx = lck ? st.solution.lockedGift[p] : (st.manualDraft[p] || 0);
          const rv = st.manualResults[p] !== undefined ? st.manualResults[p] : 2;
          return { giftIdx: gIdx, giftId: st.gifts[gIdx].giftId, result: lck ? 0 : rv };
        });
        st.turns.push({ turnIndex: st.turns.length, slots });
        st.pirateCountLocked = true;
        st.remainingTurns = Math.max(0, st.remainingTurns - 1);
        HOH.notify();
        if (typeof HOH.scheduleAutoHideIfWon === 'function') HOH.scheduleAutoHideIfWon();
        if (st.solution && st.solution.move) st.manualDraft = st.solution.move.slice();
        HOH.renderPanel();
      }
    };
  });

  root.querySelectorAll('input[data-chk]').forEach((inp) => {
    inp.onchange = () => {
      const k = inp.getAttribute('data-chk');
      if (k === 'curr') HOH.prefs.saveCurrentGoods = inp.checked;
      if (k === 'rare') HOH.prefs.saveRare = inp.checked;
      HOH.prefs.savedKeys = {};
      HOH.savePrefs(); HOH.notify();
    };
  });

  let dragIdx = -1;
  root.querySelectorAll('.pmh-gi').forEach((el) => {
    const gIdx = Number(el.getAttribute('data-gidx'));
    el.onclick = (e) => {
      if (e.target.hasAttribute('data-cap')) { e.stopPropagation(); HOH.cycleGiftCap(st.gifts[gIdx]); return; }
      HOH.toggleGiftSaved(st.gifts[gIdx]);
    };
    el.ondragstart = (e) => {
      dragIdx = gIdx;
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = 'move';
        try { e.dataTransfer.setData('text/plain', String(gIdx)); } catch (_) {}
      }
    };
    el.ondragover = (e) => e.preventDefault();
    el.ondrop = (e) => {
      e.preventDefault();
      if (dragIdx >= 0 && dragIdx !== gIdx) HOH.reorderGiftsDrag(dragIdx, gIdx);
      dragIdx = -1;
    };
  });
};

if (!window.__pmHohKeyBound) {
  window.__pmHohKeyBound = true;
  window.addEventListener('keydown', (ev) => {
    if (!ev.altKey || ev.ctrlKey || ev.metaKey || ev.code !== 'KeyH') return;
    const t = ev.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    ev.preventDefault();
    const st = HOH.state;
    if (st.gifts.length > 0) {
      st.panelHidden = !st.panelHidden;
      if (!st.panelHidden) HOH.prefs.minimized = false;
      HOH.renderPanel();
    } else {
      st.manualOpen = true;
      HOH.initManualGame(HOH.prefs.defaultPirates, 5);
    }
  });
}

if (document.body) HOH.mountPanel();
else window.addEventListener('DOMContentLoaded', () => HOH.mountPanel(), { once: true });
setInterval(() => HOH.hookAllFrames(), 2500);
