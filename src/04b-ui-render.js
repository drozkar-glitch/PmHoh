// STAVITEL_JS_APP: PmHoh
// STAVITEL_JS_OUT: pm-hoh.js

const HOH_UI_VER = '1.3.2';

function hohBtn(act, lbl, tip, extra) {
  return `<button class="pmh-b" data-act="${act}"${tip ? ` title="${tip}"` : ''}${extra || ''}>${lbl}</button>`;
}

HOH.renderPanel = function () {
  const root = document.getElementById('pmhoh-root');
  if (!root) return;
  const st = HOH.state, pr = HOH.prefs;
  if (st.gifts.length > 0 && !st.solution && HOH.solveNegotiation) st.solution = HOH.solveNegotiation();
  const sol = st.solution;

  if (!st.gifts.length || st.panelHidden) {
    root.style.display = 'none';
    root.innerHTML = '';
    return;
  }

  root.style.display = '';
  HOH.alignToCanvas(root);
  const shortCls = (!pr.minimized && HOH.isShortCanvas && HOH.isShortCanvas()) ? ' pmh-short' : '';
  root.className = HOH.resolveThemeClass() + (pr.minimized ? ' pmh-compact' : '') + shortCls;
  root.style.setProperty('--cols', String(st.pirateCount || 5));

  const rnd = Math.min(st.maxTurns, st.turns.length + 1);
  const prob = sol && sol.winProb !== null ? Math.round(sol.winProb) + '%' : '—';
  const hdrR = sol && sol.status === 'won' ? 'Vyřešeno 100%' : `Šance: ${prob} - Kolo ${rnd}/${st.maxTurns}`;

  if (pr.minimized) {
    root.innerHTML = `<div class="pmh-hdr" title="Kladivo na piráty v${HOH_UI_VER}"><div style="display:flex;align-items:center;gap:7px">${HOH_ICON_3D_SVG}<b>Kladivo na piráty • ${hdrR}</b></div><div style="display:flex;gap:4px">${hohBtn('unhide', '▼', 'Rozbalit')}${hohBtn('hide', '✖', 'Schovat (Alt+H)')}</div></div>`;
    HOH.bindPanelEvents(root);
    return;
  }

  const icoTop = shortCls ? 26 : 30;
  const icoRow = shortCls ? 32 : 36;

  const stockHtml = HOH.getOrderedGiftIndices(st.gifts).map((i) => {
    const g = st.gifts[i], cap = HOH.getManualCap(g);
    const cls = (HOH.isGiftSaved(g) ? ' sav' : '') + (sol && sol.deadGifts && sol.deadGifts.has(i) ? ' dead' : '');
    return `<div class="pmh-gi${cls}" draggable="true" data-gidx="${i}" title="${g.tooltip} • Tah: ${g.unitCost.toLocaleString('cs-CZ')}"><span class="pmh-gn">${i + 1}.</span><span class="pmh-gc" data-cap="${i}" title="Max v 1 tahu">${cap === null ? '∞' : '≤' + cap}</span>${HOH.renderGiftVisual(g, icoTop)}<span class="pmh-gs">${HOH.formatStock(HOH.getKnownStock(g))}</span></div>`;
  }).join('');

  const k = st.gifts.length;
  const hdrCols = Array.from({ length: st.pirateCount }, (_, i) => `<div>Pirát ${i + 1}</div>`).join('');
  const moveCols = Array.from({ length: st.pirateCount }, (_, p) => {
    const i = sol && sol.move ? sol.move[p] : p % k, g = st.gifts[i] || st.gifts[0];
    const ok = sol && sol.lockedGift[p] >= 0;
    const cls = ok ? 'pmh-pill ok' : (sol && sol.certainAt[p] ? 'pmh-pill sure' : 'pmh-pill');
    const dots = Array.from({ length: k }, (__, d) => `<span class="pmh-dot${d === i ? ' on' : ''}"></span>`).join('');
    return `<div class="pmh-cell" title="${g.tooltip}"><div style="display:flex;align-items:center;gap:6px">${HOH.renderGiftVisual(g, icoRow)}<span class="${cls}">${ok ? '✓' : i + 1 + '.'}</span></div><div>${dots}</div><div style="font-weight:700;font-size:10.5px">${ok ? 'Hotovo' : g.unitCost.toLocaleString('cs-CZ')}</div></div>`;
  }).join('');

  const pQuick = (!st.pirateCountLocked && !st.turns.length)
    ? `<span style="font-size:11px">Pirátů: ${[3, 4, 5, 6].map((c) => hohBtn('set-p', c, '', ` data-val="${c}"${st.pirateCount === c ? ' style="background:#b45309;color:#fff"' : ''}`)).join(' ')}</span>`
    : '';

  let extra = st.settingsOpen
    ? `<div class="pmh-set" style="font-size:11px"><span>${hohBtn('center', 'Vycentrovat nad piráty')} ${hohBtn('recrop', '📷 Načíst ikony')}</span><span>${hohBtn('rst', 'Výchozí pořadí')} ${hohBtn('t-man', 'Ruční zadání')}</span></div>`
    : '';

  if (st.mode === 'manual' || st.manualOpen) {
    const ic = ['🟢', '🟡', '🔴'];
    const mCols = Array.from({ length: st.pirateCount }, (_, p) => {
      const lck = sol && sol.lockedGift[p] >= 0;
      const gv = lck ? sol.lockedGift[p] : (st.manualDraft[p] || 0), rv = lck ? 0 : (st.manualResults[p] ?? 2);
      const at = ` data-p="${p}"${lck ? ' disabled' : ''}`;
      return `<div class="pmh-cell"><div style="display:flex;gap:3px">${hohBtn('m-g', gv + 1 + '.', '', at)}${hohBtn('m-r', ic[rv], '', at)}</div></div>`;
    }).join('');
    extra += `<div class="pmh-gr" style="background:rgba(0,0,0,.25);padding:5px 6px">${mCols}</div><div class="pmh-set" style="justify-content:center">${hohBtn('m-sub', 'Zapsat odehraný tah')}${hohBtn('m-plus', '+Surovina')}${hohBtn('m-min', '-Surovina')}</div>`;
  }

  const thLbl = { auto: 'Auto', light: 'Den', dark: 'Noc' }[pr.theme] || 'Auto';
  const warn = sol && sol.stockWarning ? '<div style="background:rgba(239,68,68,.22);text-align:center;padding:3px 8px;font-size:11px;color:#fca5a5">Pozor: na skladě chybí omezená surovina!</div>' : '';

  root.innerHTML =
    `<div class="pmh-hdr"><div style="display:flex;align-items:center;gap:8px">${HOH_ICON_3D_SVG}<b style="font-size:13px">Kladivo na piráty</b><span style="font-size:11px;opacity:.85">${st.encounterInfo || ''}</span></div><div style="display:flex;gap:4px">${hohBtn('recrop', '📷', 'Znovu vyříznout ikony')}${hohBtn('theme', thLbl, 'Motiv')}${hohBtn('set', '⚙', 'Nastavení')}${hohBtn('min', '▲', 'Sbalit')}${hohBtn('hide', '✖', 'Schovat (Alt+H)')}</div></div>` +
    `<div class="pmh-opts"><label class="pmh-chk"><input type="checkbox" data-chk="curr"${pr.saveCurrentGoods ? ' checked' : ''}/> Šetřit současné zboží?</label><label class="pmh-chk"><input type="checkbox" data-chk="rare"${pr.saveRare ? ' checked' : ''}/> Šetřit vzácné?</label>${pQuick}<span style="color:#fbbf24">${hdrR}</span></div>` +
    extra +
    `<div class="pmh-sb"><span style="font-size:11px;color:var(--m);white-space:nowrap">Ø Množství</span>${stockHtml}</div>` +
    `<div class="pmh-hint">Číslo <b>1. až ${k}.</b> i žlutá tečka odpovídají pořadí v dolní liště zleva • Klik = šetřit • Přetažení = pořadí • <b>Alt+H</b> skryje</div>` +
    warn +
    `<div class="pmh-gh">${hdrCols}</div><div class="pmh-gr">${moveCols}</div>` +
    `<div class="pmh-ftr"><span>© 2026 Created by Pavel Mareš • v${HOH_UI_VER}</span><span>Zbývá kombinací: ${sol ? sol.remainingCount.toLocaleString('cs-CZ') : '—'}</span><span class="pmh-rsz" title="Tažením upravíš šířku tabulky"></span></div>`;

  HOH.bindPanelEvents(root);
};

HOH.bindPanelEvents = function (root) {
  const st = HOH.state, pr = HOH.prefs;
  const sr = () => { HOH.savePrefs(); HOH.renderPanel(); };
  const sn = () => { HOH.savePrefs(); HOH.notify(); };

  root.querySelectorAll('button[data-act]').forEach((b) => {
    b.onclick = (e) => {
      e.stopPropagation();
      const a = b.getAttribute('data-act'), p = Number(b.getAttribute('data-p') || 0);
      const acts = {
        min: () => { pr.minimized = true; sr(); },
        unhide: () => { pr.minimized = false; st.panelHidden = false; sr(); },
        hide: () => (st.mode === 'manual' && HOH.clearActiveNegotiation ? HOH.clearActiveNegotiation() : ((st.panelHidden = true), HOH.renderPanel())),
        set: () => { st.settingsOpen = !st.settingsOpen; HOH.renderPanel(); },
        center: () => { pr.pos = { top: null, left: null }; sr(); },
        recrop: () => { st.croppedIcons = {}; if (!HOH.tryCropIconsFromCanvas()) HOH.renderPanel(); },
        theme: () => { pr.theme = { auto: 'light', light: 'dark', dark: 'auto' }[pr.theme] || 'auto'; sr(); },
        rst: () => { pr.customOrder = []; pr.savedKeys = {}; sn(); },
        'set-p': () => { pr.defaultPirates = st.pirateCount = Number(b.getAttribute('data-val')) || 5; sn(); },
        't-man': () => {
          st.manualOpen = !st.manualOpen;
          if (st.manualOpen && st.solution && st.solution.move) st.manualDraft = st.solution.move.slice();
          HOH.renderPanel();
        },
        'm-g': () => { st.manualDraft[p] = ((st.manualDraft[p] || 0) + 1) % st.gifts.length; HOH.renderPanel(); },
        'm-r': () => { st.manualResults[p] = ((st.manualResults[p] ?? 2) + 1) % 3; HOH.renderPanel(); },
        'm-plus': () => HOH.initManualGame(st.pirateCount, st.gifts.length + 1),
        'm-min': () => HOH.initManualGame(st.pirateCount, st.gifts.length - 1),
        'm-sub': () => {
          const slots = Array.from({ length: st.pirateCount }, (_, i) => {
            const lck = st.solution && st.solution.lockedGift[i] >= 0;
            const gIdx = lck ? st.solution.lockedGift[i] : (st.manualDraft[i] || 0);
            return { giftIdx: gIdx, giftId: st.gifts[gIdx].giftId, result: lck ? 0 : (st.manualResults[i] ?? 2) };
          });
          st.turns.push({ turnIndex: st.turns.length, slots });
          st.pirateCountLocked = true;
          st.remainingTurns = Math.max(0, st.remainingTurns - 1);
          HOH.notify();
          if (HOH.scheduleAutoHideIfWon) HOH.scheduleAutoHideIfWon();
          if (st.solution && st.solution.move) st.manualDraft = st.solution.move.slice();
          HOH.renderPanel();
        }
      };
      if (acts[a]) acts[a]();
    };
  });

  root.querySelectorAll('input[data-chk]').forEach((inp) => {
    inp.onchange = () => {
      if (inp.getAttribute('data-chk') === 'curr') pr.saveCurrentGoods = inp.checked;
      else pr.saveRare = inp.checked;
      pr.savedKeys = {}; sn();
    };
  });

  let dragIdx = -1;
  root.querySelectorAll('.pmh-gi').forEach((el) => {
    const gIdx = Number(el.getAttribute('data-gidx'));
    el.onclick = (e) => (e.target.hasAttribute('data-cap') ? (e.stopPropagation(), HOH.cycleGiftCap(st.gifts[gIdx])) : HOH.toggleGiftSaved(st.gifts[gIdx]));
    el.ondragstart = (e) => {
      dragIdx = gIdx;
      if (e.dataTransfer) { e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', String(gIdx)); } catch (_) {} }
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
