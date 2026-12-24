// STAVITEL_JS_APP: PmHoh
// STAVITEL_JS_OUT: pm-hoh.js

const HOH_ICON_3D_SVG = `
<svg viewBox="0 0 64 64" width="26" height="26" aria-hidden="true" style="display:block;flex-shrink:0;">
  <defs>
    <linearGradient id="pmhoh_gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fde047"/>
      <stop offset="50%" stop-color="#f59e0b"/>
      <stop offset="100%" stop-color="#b45309"/>
    </linearGradient>
    <linearGradient id="pmhoh_gem" x1="15%" y1="10%" x2="85%" y2="90%">
      <stop offset="0%" stop-color="#6ee7b7"/>
      <stop offset="45%" stop-color="#10b981"/>
      <stop offset="100%" stop-color="#065f46"/>
    </linearGradient>
    <radialGradient id="pmhoh_glow" cx="35%" cy="30%" r="65%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.75"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle cx="32" cy="33" r="27" fill="url(#pmhoh_gold)" stroke="#78350f" stroke-width="2"/>
  <circle cx="32" cy="32" r="22" fill="#0f172a"/>
  <polygon points="32,12 48,24 42,46 22,46 16,24" fill="url(#pmhoh_gem)" stroke="#a7f3d0" stroke-width="1.4"/>
  <polygon points="32,12 48,24 32,31" fill="#34d399" opacity="0.7"/>
  <polygon points="32,12 16,24 32,31" fill="#a7f3d0" opacity="0.55"/>
  <polygon points="16,24 22,46 32,31" fill="#059669" opacity="0.8"/>
  <circle cx="27" cy="23" r="10" fill="url(#pmhoh_glow)"/>
</svg>`;

const HOH_STYLES = `
#pmhoh-root {
  position: fixed;
  z-index: 2147483646;
  width: 356px;
  max-width: calc(100vw - 16px);
  font: 12px/1.4 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  border-radius: 14px;
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.45);
  border: 1px solid var(--pmhoh-border);
  background: var(--pmhoh-bg);
  color: var(--pmhoh-fg);
  user-select: none;
  overflow: hidden;
  transition: background 0.2s, color 0.2s, border-color 0.2s;
}
#pmhoh-root.pmhoh-dark {
  --pmhoh-bg: rgba(15, 23, 42, 0.96);
  --pmhoh-bg2: rgba(30, 41, 59, 0.92);
  --pmhoh-bg3: rgba(51, 65, 85, 0.65);
  --pmhoh-fg: #f1f5f9;
  --pmhoh-muted: #94a3b8;
  --pmhoh-border: rgba(148, 163, 184, 0.25);
  --pmhoh-accent: #38bdf8;
}
#pmhoh-root.pmhoh-light {
  --pmhoh-bg: rgba(248, 250, 252, 0.97);
  --pmhoh-bg2: #ffffff;
  --pmhoh-bg3: #e2e8f0;
  --pmhoh-fg: #0f172a;
  --pmhoh-muted: #475569;
  --pmhoh-border: rgba(15, 23, 42, 0.16);
  --pmhoh-accent: #0284c7;
}
#pmhoh-root.pmhoh-min {
  width: auto;
  border-radius: 999px;
}
.pmhoh-hdr {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 10px;
  background: var(--pmhoh-bg2);
  border-bottom: 1px solid var(--pmhoh-border);
  cursor: move;
}
#pmhoh-root.pmhoh-min .pmhoh-hdr {
  border-bottom: none;
  padding: 6px 10px;
}
.pmhoh-title-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.pmhoh-title {
  font-weight: 700;
  font-size: 13px;
  white-space: nowrap;
}
.pmhoh-sub {
  font-size: 10px;
  color: var(--pmhoh-muted);
  white-space: nowrap;
}
.pmhoh-hdr-btns {
  display: flex;
  align-items: center;
  gap: 4px;
}
.pmhoh-btn {
  background: var(--pmhoh-bg3);
  color: var(--pmhoh-fg);
  border: 1px solid var(--pmhoh-border);
  border-radius: 7px;
  padding: 3px 7px;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
}
.pmhoh-btn:hover {
  filter: brightness(1.1);
}
.pmhoh-btn-act {
  background: var(--pmhoh-accent);
  color: #fff;
  border-color: transparent;
}
.pmhoh-body {
  padding: 10px;
  max-height: 78vh;
  overflow-y: auto;
}
.pmhoh-kpis {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
  margin-bottom: 9px;
}
.pmhoh-kpi {
  background: var(--pmhoh-bg2);
  border: 1px solid var(--pmhoh-border);
  border-radius: 9px;
  padding: 6px 8px;
}
.pmhoh-kpi-lbl {
  font-size: 10px;
  color: var(--pmhoh-muted);
}
.pmhoh-kpi-val {
  font-size: 15px;
  font-weight: 800;
}
.pmhoh-sec-lbl {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--pmhoh-muted);
  margin: 8px 0 5px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.pmhoh-pirates {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(56px, 1fr));
  gap: 5px;
  margin-bottom: 8px;
}
.pmhoh-pcard {
  background: var(--pmhoh-bg2);
  border: 2px solid var(--pmhoh-border);
  border-radius: 10px;
  padding: 6px 4px;
  text-align: center;
}
.pmhoh-pcard.pmhoh-locked {
  border-color: #22c55e;
  background: rgba(34, 197, 94, 0.12);
}
.pmhoh-pcard.pmhoh-certain {
  border-color: #38bdf8;
}
.pmhoh-pnum {
  font-size: 10px;
  color: var(--pmhoh-muted);
  font-weight: 700;
}
.pmhoh-slot-badge {
  display: inline-block;
  margin: 3px 0;
  padding: 2px 7px;
  border-radius: 999px;
  font-weight: 800;
  font-size: 13px;
  color: #0f172a;
}
.pmhoh-pname {
  font-size: 10px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.pmhoh-ptag {
  font-size: 9px;
  margin-top: 2px;
  font-weight: 700;
}
.pmhoh-gifts {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.pmhoh-grow {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  background: var(--pmhoh-bg2);
  border: 1px solid var(--pmhoh-border);
  border-radius: 8px;
  padding: 4px 7px;
}
.pmhoh-grow.pmhoh-dead {
  opacity: 0.48;
}
.pmhoh-gleft {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
.pmhoh-gdot {
  width: 20px;
  height: 20px;
  border-radius: 6px;
  font-weight: 800;
  font-size: 11px;
  color: #0f172a;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.pmhoh-gtitle {
  font-weight: 600;
  font-size: 11px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.pmhoh-gstock {
  font-size: 10px;
  color: var(--pmhoh-muted);
}
.pmhoh-gright {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}
.pmhoh-turns {
  display: flex;
  flex-direction: column;
  gap: 3px;
  margin-top: 4px;
}
.pmhoh-trow {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: var(--pmhoh-bg2);
  border: 1px solid var(--pmhoh-border);
  border-radius: 7px;
  padding: 3px 7px;
  font-size: 11px;
}
.pmhoh-warn {
  background: rgba(245, 158, 11, 0.16);
  border: 1px solid #f59e0b;
  border-radius: 8px;
  padding: 5px 8px;
  font-size: 11px;
  margin-bottom: 7px;
}
.pmhoh-ftr {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 10px;
  border-top: 1px solid var(--pmhoh-border);
  background: var(--pmhoh-bg2);
  font-size: 10px;
  color: var(--pmhoh-muted);
}
`;

HOH.resolveThemeClass = function () {
  if (HOH.prefs.theme === 'light') return 'pmhoh-light';
  if (HOH.prefs.theme === 'dark') return 'pmhoh-dark';
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  return prefersDark ? 'pmhoh-dark' : 'pmhoh-light';
};

HOH.cycleTheme = function () {
  const order = ['auto', 'light', 'dark'];
  const idx = order.indexOf(HOH.prefs.theme);
  HOH.prefs.theme = order[(idx + 1) % order.length];
  HOH.savePrefs();
  HOH.renderPanel();
};

HOH.themeLabel = function () {
  if (HOH.prefs.theme === 'light') return 'Den';
  if (HOH.prefs.theme === 'dark') return 'Noc';
  return 'Auto';
};

HOH.formatCompact = function (num) {
  if (num === null || num === undefined) return '';
  if (num >= 1000000) return (num / 1000000).toFixed(1).replace('.0', '') + 'M';
  if (num >= 10000) return Math.round(num / 1000) + 'K';
  return String(num);
};

HOH.mountPanel = function () {
  if (document.getElementById('pmhoh-root')) return;

  const styleEl = document.createElement('style');
  styleEl.id = 'pmhoh-styles';
  styleEl.textContent = HOH_STYLES;
  (document.head || document.documentElement).appendChild(styleEl);

  const root = document.createElement('div');
  root.id = 'pmhoh-root';
  const top = typeof HOH.prefs.pos.top === 'number' ? HOH.prefs.pos.top : 14;
  root.style.top = Math.max(4, Math.min(window.innerHeight - 60, top)) + 'px';
  if (typeof HOH.prefs.pos.left === 'number') {
    root.style.left = Math.max(4, Math.min(window.innerWidth - 120, HOH.prefs.pos.left)) + 'px';
  } else {
    root.style.right = '14px';
  }

  document.body.appendChild(root);

  let drag = null;
  root.addEventListener('mousedown', (ev) => {
    const hdr = ev.target.closest('.pmhoh-hdr');
    if (!hdr || ev.target.closest('button')) return;
    const rect = root.getBoundingClientRect();
    drag = { dx: ev.clientX - rect.left, dy: ev.clientY - rect.top };
    ev.preventDefault();
  });

  window.addEventListener('mousemove', (ev) => {
    if (!drag) return;
    const left = Math.max(4, Math.min(window.innerWidth - 80, ev.clientX - drag.dx));
    const topPos = Math.max(4, Math.min(window.innerHeight - 48, ev.clientY - drag.dy));
    root.style.left = left + 'px';
    root.style.top = topPos + 'px';
    root.style.right = 'auto';
    HOH.prefs.pos = { top: Math.round(topPos), left: Math.round(left) };
  });

  window.addEventListener('mouseup', () => {
    if (drag) {
      drag = null;
      HOH.savePrefs();
    }
  });

  if (window.matchMedia) {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    if (mq.addEventListener) mq.addEventListener('change', () => HOH.renderPanel());
  }

  HOH.onUpdate = HOH.renderPanel;
  HOH.renderPanel();
};

HOH.renderPanel = function () {
  const root = document.getElementById('pmhoh-root');
  if (!root) return;

  const st = HOH.state;
  const sol = st.solution;
  const isMin = HOH.prefs.minimized;

  root.className = HOH.resolveThemeClass() + (isMin ? ' pmhoh-min' : '');

  let statusText = 'Čekám na otevření vyjednávání…';
  if (st.gifts.length > 0) {
    if (sol && sol.status === 'won') {
      statusText = 'Vyřešeno! Všichni piráti zelení';
    } else {
      const turnNo = st.turns.length + 1;
      statusText = (st.encounterInfo ? st.encounterInfo + ' • ' : '') +
        'Tah ' + turnNo + ' • Zbývá: ' + st.remainingTurns;
    }
  }

  if (isMin) {
    const badgeProb = sol && sol.winProb !== null ? (' • ' + sol.winProb + '%') : '';
    root.innerHTML = `
      <div class="pmhoh-hdr">
        <div class="pmhoh-title-wrap">
          ${HOH_ICON_3D_SVG}
          <span class="pmhoh-title">PM HoH${badgeProb}</span>
        </div>
        <button class="pmhoh-btn" data-act="toggle-min" title="Rozbalit panel">▢</button>
      </div>`;
    hohBindActions(root);
    return;
  }

  let bodyHtml = '';

  if (st.gifts.length === 0) {
    bodyHtml = `
      <div style="padding:8px 4px;text-align:center;">
        <div style="font-weight:700;margin-bottom:4px;">Otevři vyjednávání ve hře</div>
        <div style="color:var(--pmhoh-muted);font-size:11px;margin-bottom:10px;">
          Jakmile klikneš na Vyjednávat (nebo odehraješ tah), suroviny i výsledky se načtou automaticky ze sítě.
        </div>
        <button class="pmhoh-btn pmhoh-btn-act" data-act="init-manual">Spustit ruční režim</button>
      </div>`;
  } else {
    const probText = !sol
      ? '—'
      : (sol.status === 'won'
        ? '100 %'
        : (sol.winProb === null ? '1. tah' : sol.winProb + ' %'));
    const probColor = !sol || sol.winProb === null
      ? 'var(--pmhoh-accent)'
      : (sol.winProb >= 75 ? '#22c55e' : (sol.winProb >= 35 ? '#f59e0b' : '#ef4444'));

    const combText = sol
      ? (sol.remainingCount.toLocaleString('cs-CZ') + ' / ' + sol.totalSpace.toLocaleString('cs-CZ'))
      : '—';

    let pirateSelectorHtml = '';
    if (!st.pirateCountLocked && st.turns.length === 0) {
      const btns = [3, 4, 5, 6].map((cnt) =>
        `<button class="pmhoh-btn ${st.pirateCount === cnt ? 'pmhoh-btn-act' : ''}" data-act="set-pirates" data-val="${cnt}">${cnt}</button>`
      ).join('');
      pirateSelectorHtml = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:7px;font-size:11px;">
          <span style="color:var(--pmhoh-muted);">Počet postav v tomto střetu:</span>
          <div style="display:flex;gap:3px;">${btns}</div>
        </div>`;
    }

    let warnHtml = '';
    if (sol && sol.status === 'out_of_turns') {
      warnHtml = `<div class="pmhoh-warn">Došly volné tahy. Níže vidíš nejlepší tah a šanci (${sol.winProb} %) při dokoupení +1 tahu.</div>`;
    } else if (sol && sol.stockWarning) {
      warnHtml = `<div class="pmhoh-warn">Pozor: zbývající kombinace vyžadují více kusů omezené suroviny, než kolik povoluje limit.</div>`;
    } else if (sol && sol.status === 'impossible') {
      warnHtml = `<div class="pmhoh-warn">Žádná kombinace neodpovídá zadaným barvám. Zkontroluj ruční zadání.</div>`;
    }

    let cardsHtml = '';
    if (sol && sol.move) {
      cardsHtml = sol.move.map((gIdx, pIdx) => {
        const g = st.gifts[gIdx] || st.gifts[0];
        const isLocked = sol.lockedGift[pIdx] >= 0;
        const isCertain = !isLocked && sol.certainAt[pIdx];
        const cls = isLocked ? 'pmhoh-pcard pmhoh-locked' : (isCertain ? 'pmhoh-pcard pmhoh-certain' : 'pmhoh-pcard');
        const tag = isLocked
          ? '<span style="color:#22c55e;">Hotovo</span>'
          : (isCertain ? '<span style="color:#38bdf8;">100% jisté</span>' : '<span style="color:var(--pmhoh-muted);">Doporučeno</span>');
        return `
          <div class="${cls}" title="${g.detail}">
            <div class="pmhoh-pnum">Pirát ${pIdx + 1}</div>
            <div class="pmhoh-slot-badge" style="background:${g.color};">#${gIdx + 1}</div>
            <div class="pmhoh-pname">${g.short}</div>
            <div class="pmhoh-ptag">${tag}</div>
          </div>`;
      }).join('');
    }

    const giftsHtml = st.gifts.map((g, idx) => {
      const isDead = sol && sol.deadGifts && sol.deadGifts.has(idx);
      const isYellow = sol && sol.yellowGifts && sol.yellowGifts.has(idx);
      const saved = HOH.isGiftSaved(g);
      const manualCap = HOH.getManualCap(g);
      const stock = HOH.getKnownStock(g);
      const capLabel = manualCap === null ? 'Max: ∞' : ('Max: ' + manualCap);
      const stockPart = stock !== null ? (' • Sklad: ' + HOH.formatCompact(stock)) : '';
      const stateDot = isDead ? '🔴 ' : (isYellow ? '🟡 ' : '');

      return `
        <div class="pmhoh-grow ${isDead ? 'pmhoh-dead' : ''}">
          <div class="pmhoh-gleft">
            <div class="pmhoh-gdot" style="background:${g.color};">#${idx + 1}</div>
            <div style="min-width:0;">
              <div class="pmhoh-gtitle">${stateDot}${g.short}</div>
              <div class="pmhoh-gstock">${g.detail}${stockPart}</div>
            </div>
          </div>
          <div class="pmhoh-gright">
            <button class="pmhoh-btn ${saved ? 'pmhoh-btn-act' : ''}" data-act="toggle-save" data-idx="${idx}" title="Šetřit vzácnou surovinu v úvodních tazích">
              ${saved ? '🔒 Šetřit' : 'Volně'}
            </button>
            <button class="pmhoh-btn" data-act="cycle-cap" data-idx="${idx}" title="Maximální počet kusů v jednom tahu">
              ${capLabel}
            </button>
          </div>
        </div>`;
    }).join('');

    let historyHtml = '';
    if (st.turns.length > 0) {
      const rows = st.turns.map((t, tIdx) => {
        const badges = t.slots.map((sl) => {
          if (!sl) return '?';
          const icon = sl.result === 0 ? '🟢' : (sl.result === 1 ? '🟡' : '🔴');
          return `${icon}#${sl.giftIdx + 1}`;
        }).join(' ');
        return `<div class="pmhoh-trow"><span>${tIdx + 1}. tah</span><span style="font-weight:700;">${badges}</span></div>`;
      }).join('');
      historyHtml = `
        <div class="pmhoh-sec-lbl"><span>Odehrané tahy (${st.turns.length})</span></div>
        <div class="pmhoh-turns">${rows}</div>`;
    }

    let manualHtml = '';
    if (st.mode === 'manual' || st.manualOpen) {
      const resIcons = ['🟢', '🟡', '🔴'];
      const slotPickers = Array.from({ length: st.pirateCount }, (_, pIdx) => {
        const locked = sol && sol.lockedGift[pIdx] >= 0;
        const gVal = locked ? sol.lockedGift[pIdx] : (st.manualDraft[pIdx] || 0);
        const rVal = locked ? 0 : (st.manualResults[pIdx] ?? 2);
        return `
          <div style="text-align:center;background:var(--pmhoh-bg2);border:1px solid var(--pmhoh-border);border-radius:8px;padding:4px;">
            <div style="font-size:10px;color:var(--pmhoh-muted);">P${pIdx + 1}</div>
            <button class="pmhoh-btn" style="margin:3px 0;width:100%;" data-act="man-gift" data-p="${pIdx}" ${locked ? 'disabled' : ''}>#${gVal + 1}</button>
            <button class="pmhoh-btn" style="width:100%;" data-act="man-res" data-p="${pIdx}" ${locked ? 'disabled' : ''}>${resIcons[rVal]}</button>
          </div>`;
      }).join('');

      manualHtml = `
        <div class="pmhoh-sec-lbl">
          <span>Ruční zadání tahu</span>
          <div style="display:flex;gap:4px;">
            <button class="pmhoh-btn" data-act="man-gifts-minus">-Sur</button>
            <button class="pmhoh-btn" data-act="man-gifts-plus">+Sur</button>
          </div>
        </div>
        <div class="pmhoh-pirates">${slotPickers}</div>
        <div style="display:flex;gap:6px;margin-top:4px;">
          <button class="pmhoh-btn pmhoh-btn-act" style="flex:1;" data-act="man-apply-rec">Předvyplnit tip</button>
          <button class="pmhoh-btn pmhoh-btn-act" style="flex:1;" data-act="man-submit">Zapsat tah</button>
        </div>`;
    }

    bodyHtml = `
      <div class="pmhoh-kpis">
        <div class="pmhoh-kpi">
          <div class="pmhoh-kpi-lbl">${st.remainingTurns === 0 && (!sol || sol.status !== 'won') ? 'Šance při +1 tahu' : 'Šance do konce'}</div>
          <div class="pmhoh-kpi-val" style="color:${probColor};">${probText}</div>
        </div>
        <div class="pmhoh-kpi">
          <div class="pmhoh-kpi-lbl">Zbývá kombinací</div>
          <div class="pmhoh-kpi-val">${combText}</div>
        </div>
      </div>
      ${pirateSelectorHtml}
      ${warnHtml}
      <div class="pmhoh-sec-lbl">
        <span>Doporučený tah (zleva doprava)</span>
      </div>
      <div class="pmhoh-pirates">${cardsHtml}</div>
      <div class="pmhoh-sec-lbl">
        <span>Nabízené suroviny v tomto kole (${st.gifts.length})</span>
      </div>
      <div class="pmhoh-gifts">${giftsHtml}</div>
      ${historyHtml}
      ${manualHtml}`;
  }

  root.innerHTML = `
    <div class="pmhoh-hdr">
      <div class="pmhoh-title-wrap">
        ${HOH_ICON_3D_SVG}
        <div style="min-width:0;">
          <div class="pmhoh-title">PM HoH Vyjednávání</div>
          <div class="pmhoh-sub">${statusText}</div>
        </div>
      </div>
      <div class="pmhoh-hdr-btns">
        <button class="pmhoh-btn" data-act="cycle-theme" title="Přepnout motiv Auto / Den / Noc">${HOH.themeLabel()}</button>
        <button class="pmhoh-btn" data-act="toggle-min" title="Minimalizovat panel">—</button>
      </div>
    </div>
    <div class="pmhoh-body">${bodyHtml}</div>
    <div class="pmhoh-ftr">
      <span>© 2026 Created by Pavel Mareš</span>
      <div style="display:flex;gap:4px;">
        <button class="pmhoh-btn" data-act="toggle-manual" title="Přepnout ruční klikání barev">Ručně</button>
        <button class="pmhoh-btn" data-act="reset-game" title="Vyčistit aktuální vyjednávání">Reset</button>
      </div>
    </div>`;

  hohBindActions(root);
};

function hohBindActions(root) {
  root.querySelectorAll('button[data-act]').forEach((btn) => {
    btn.onclick = (ev) => {
      ev.stopPropagation();
      const act = btn.getAttribute('data-act');
      const st = HOH.state;

      if (act === 'toggle-min') {
        HOH.prefs.minimized = !HOH.prefs.minimized;
        HOH.savePrefs();
        HOH.renderPanel();
      } else if (act === 'cycle-theme') {
        HOH.cycleTheme();
      } else if (act === 'set-pirates') {
        const cnt = Number(btn.getAttribute('data-val')) || 5;
        HOH.prefs.defaultPirates = cnt;
        st.pirateCount = cnt;
        HOH.savePrefs();
        HOH.notify();
      } else if (act === 'toggle-save') {
        const g = st.gifts[Number(btn.getAttribute('data-idx'))];
        if (g) HOH.toggleGiftSaved(g);
      } else if (act === 'cycle-cap') {
        const g = st.gifts[Number(btn.getAttribute('data-idx'))];
        if (g) HOH.cycleGiftCap(g);
      } else if (act === 'init-manual') {
        st.manualOpen = true;
        HOH.initManualGame(HOH.prefs.defaultPirates, 7);
      } else if (act === 'toggle-manual') {
        if (st.gifts.length === 0) {
          st.manualOpen = true;
          HOH.initManualGame(HOH.prefs.defaultPirates, 7);
        } else {
          st.manualOpen = !st.manualOpen;
          if (st.manualOpen && st.solution && st.solution.move) {
            st.manualDraft = st.solution.move.slice();
            st.manualResults = Array(st.pirateCount).fill(2);
          }
          HOH.renderPanel();
        }
      } else if (act === 'man-gifts-plus' || act === 'man-gifts-minus') {
        const delta = act === 'man-gifts-plus' ? 1 : -1;
        HOH.initManualGame(st.pirateCount, st.gifts.length + delta);
      } else if (act === 'man-gift') {
        const p = Number(btn.getAttribute('data-p'));
        st.manualDraft[p] = ((st.manualDraft[p] || 0) + 1) % st.gifts.length;
        HOH.renderPanel();
      } else if (act === 'man-res') {
        const p = Number(btn.getAttribute('data-p'));
        st.manualResults[p] = ((st.manualResults[p] ?? 2) + 1) % 3;
        HOH.renderPanel();
      } else if (act === 'man-apply-rec') {
        if (st.solution && st.solution.move) {
          st.manualDraft = st.solution.move.slice();
          HOH.renderPanel();
        }
      } else if (act === 'man-submit') {
        const slots = Array.from({ length: st.pirateCount }, (_, pIdx) => {
          const locked = st.solution && st.solution.lockedGift[pIdx] >= 0;
          const gIdx = locked ? st.solution.lockedGift[pIdx] : (st.manualDraft[pIdx] || 0);
          const res = locked ? 0 : (st.manualResults[pIdx] ?? 2);
          return { giftIdx: gIdx, giftId: st.gifts[gIdx].giftId, result: res };
        });
        st.turns.push({ turnIndex: st.turns.length, slots });
        st.pirateCountLocked = true;
        st.remainingTurns = Math.max(0, st.remainingTurns - 1);
        HOH.notify();
        if (st.solution && st.solution.move) {
          st.manualDraft = st.solution.move.slice();
        }
        HOH.renderPanel();
      } else if (act === 'reset-game') {
        st.turns = [];
        st.gifts = [];
        st.solution = null;
        st.manualOpen = false;
        st.pirateCountLocked = false;
        st.pirateCount = HOH.prefs.defaultPirates;
        HOH.renderPanel();
      }
    };
  });
}

if (document.body) {
  HOH.mountPanel();
} else {
  window.addEventListener('DOMContentLoaded', () => HOH.mountPanel(), { once: true });
}
setInterval(() => HOH.hookAllFrames(), 2500);
