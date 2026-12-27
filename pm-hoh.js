// ==UserScript==
// @name         Kladivo na piraty
// @namespace    https://xn--mare-j6a.eu/
// @version      1.3.1
// @description  Automaticky pomocnik pro vyjednavani v Heroes of History
// @author       Pavel Mares
// @match        https://*.heroesgame.com/*
// @run-at       document-start
// @grant        none
// ==/UserScript==
/*
 * Kladivo na piráty (Heroes of History)
 * © 2026 Created by Pavel Mareš
 */
(function () {
  "use strict";
  if (window.__PM_HOH_LOADED__) return;
  window.__PM_HOH_LOADED__ = true;

// --- src/01-config-state.js ---
// STAVITEL_JS_APP: PmHoh
// STAVITEL_JS_OUT: pm-hoh.js

// Zapnutí preserveDrawingBuffer na WebGL plátně Unity hned při document_start,
// abychom mohli vyřezávat skutečné ikony surovin přímo z dolní lišty hry.
(function hohPatchWebGLBuffer() {
  try {
    if (!window.HTMLCanvasElement || HTMLCanvasElement.prototype.__pmHohCtxPatched) return;
    const origGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, attrs) {
      if (typeof type === 'string' && type.indexOf('webgl') !== -1) {
        attrs = Object.assign({}, attrs || {}, { preserveDrawingBuffer: true });
      }
      return origGetContext.call(this, type, attrs);
    };
    HTMLCanvasElement.prototype.__pmHohCtxPatched = true;
  } catch (_) {}
})();

const HOH_STORAGE_KEY = 'pm_hoh_prefs_v3';
const HOH_LEARNED_MAP_KEY = 'pm_hoh_learned_gifts_v1';

const HOH_ERA_ORDER = [
  'age.StoneAge', 'age.BronzeAge', 'age.MinoanEra', 'age.ClassicGreece',
  'age.EarlyRome', 'age.RomanEmpire', 'age.ByzantineEra', 'age.AgeOfTheFranks',
  'age.FeudalAge', 'age.IberianEra', 'age.KingdomOfSicily', 'age.HighMiddleAges',
  'age.EarlyGothicEra', 'age.LateGothicEra'
];

const HOH_RESOURCE_LABELS = {
  'resource.coins': ['Mince', '#eab308', 0],
  'resource.food': ['Jídlo', '#84cc16', 0],
  'resource.research_points': ['Výzkumné body', '#38bdf8', 1],
  'resource.premium': ['Drahokamy', '#a855f7', 1],
  'resource.gems': ['Drahokamy', '#a855f7', 1],
  'resource.petroglyph': ['Petroglyf', '#14b8a6', 1],
  'resource.minoan_frescoes': ['Mínojské fresky', '#14b8a6', 1],
  'resource.greek_lyre': ['Řecká lyra', '#14b8a6', 1],
  'resource.etruscan_bronze_mirror': ['Bronzové zrcadlo', '#14b8a6', 1],
  'resource.roman_cameo_ring': ['Kamejový prsten', '#14b8a6', 1],
  'resource.byzantine_ewer': ['Byzantský džbán', '#14b8a6', 1],
  'resource.frankish_fibula': ['Franská spona', '#14b8a6', 1],
  'resource.medieval_tapestry': ['Tapiserie', '#14b8a6', 1],
  'resource.iberian_torc_necklace': ['Iberský náhrdelník', '#14b8a6', 1],
  'resource.arabesque_wood_carving': ['Dřevořezba', '#14b8a6', 1],
  'resource.cloisonne_enamel': ['Smaltovaná váza', '#14b8a6', 1],
  'resource.illuminated_locket': ['Iluminovaný medailon', '#f59e0b', 0],
  'resource.retort': ['Křivule (kotlík)', '#d97706', 0],
  'resource.lead_glass': ['Olovnaté sklo', '#94a3b8', 0]
};

function hohLoadPrefs() {
  const def = {
    theme: 'auto',
    pos: { top: null, left: null },
    minimized: false,
    defaultPirates: 5,
    saveCurrentGoods: false,
    saveRare: true,
    savedKeys: {},
    maxCaps: {},
    customOrder: []
  };
  try {
    const p = JSON.parse(localStorage.getItem(HOH_STORAGE_KEY) || 'null');
    if (!p) return def;
    return {
      theme: ['auto', 'light', 'dark'].includes(p.theme) ? p.theme : 'auto',
      pos: p.pos && typeof p.pos === 'object' ? p.pos : def.pos,
      minimized: Boolean(p.minimized),
      defaultPirates: [3, 4, 5, 6].includes(p.defaultPirates) ? p.defaultPirates : 5,
      saveCurrentGoods: Boolean(p.saveCurrentGoods),
      saveRare: p.saveRare !== undefined ? Boolean(p.saveRare) : true,
      savedKeys: Object.assign({}, p.savedKeys || {}),
      maxCaps: Object.assign({}, p.maxCaps || {}),
      customOrder: Array.isArray(p.customOrder) ? p.customOrder.slice(0, 60) : []
    };
  } catch (_) {
    return def;
  }
}

function hohLoadLearnedMap() {
  try {
    const m = JSON.parse(localStorage.getItem(HOH_LEARNED_MAP_KEY) || 'null');
    return (m && typeof m === 'object') ? m : {};
  } catch (_) {
    return {};
  }
}

const HOH = {
  version: '1.2.0',
  prefs: hohLoadPrefs(),
  learnedGifts: hohLoadLearnedMap(),
  state: {
    mode: 'auto',
    panelHidden: false,
    settingsOpen: false,
    manualOpen: false,
    playerAge: 'age.LateGothicEra',
    athAge: '',
    playerGoods: [],
    inventory: {},
    croppedIcons: {},
    gameId: '',
    encounterInfo: '',
    pirateCount: 5,
    pirateCountLocked: false,
    remainingTurns: 3,
    maxTurns: 3,
    gifts: [],
    turns: [],
    manualDraft: [0, 1, 2, 3, 4],
    manualResults: [2, 2, 2, 2, 2],
    lastPacketAt: '',
    solution: null
  },
  onUpdate: null
};

HOH.state.pirateCount = HOH.prefs.defaultPirates;

HOH.savePrefs = function () {
  try { localStorage.setItem(HOH_STORAGE_KEY, JSON.stringify(HOH.prefs)); } catch (_) {}
};

HOH.saveLearnedGifts = function () {
  try { localStorage.setItem(HOH_LEARNED_MAP_KEY, JSON.stringify(HOH.learnedGifts)); } catch (_) {}
};

HOH.learnGiftResource = function (giftId, resKey) {
  if (!giftId || !resKey) return;
  const k = HOH.getEffectiveEra() + '::' + giftId;
  if (HOH.learnedGifts[k] !== resKey) {
    HOH.learnedGifts[k] = resKey;
    HOH.saveLearnedGifts();
  }
};

HOH.notify = function () {
  if (typeof HOH.solveNegotiation === 'function') HOH.state.solution = HOH.solveNegotiation();
  if (typeof HOH.onUpdate === 'function') HOH.onUpdate();
};

HOH.getEffectiveEra = function () {
  return HOH.state.athAge || HOH.state.playerAge || 'age.LateGothicEra';
};

HOH.getEraIndex = function (ageKey) {
  const idx = HOH_ERA_ORDER.indexOf(ageKey);
  return idx >= 0 ? idx : (HOH_ERA_ORDER.length - 1);
};

HOH.resolvePlayerGoodKey = function (eraOffset, goodSlot, giftId) {
  const era = HOH.getEffectiveEra();
  if (giftId) {
    const learned = HOH.learnedGifts[era + '::' + giftId];
    if (learned) return learned;
  }
  if (!goodSlot || goodSlot < 1 || goodSlot > 3) return '';
  const targetIdx = HOH.getEraIndex(era) + (eraOffset || 0);
  if (targetIdx < 1) return 'resource.food';
  if (era === 'age.LateGothicEra' && eraOffset === -1 && HOH.state.playerGoods.length === 36) {
    return HOH.state.playerGoods[33 + (goodSlot - 1)] || '';
  }
  return '';
};

HOH.getGiftPrefKey = function (gift) {
  if (!gift) return '';
  return gift.cleanId || gift.giftId || ('slot_' + gift.index);
};

HOH.isGiftSaved = function (gift) {
  if (!gift) return false;
  const k = HOH.getGiftPrefKey(gift);
  if (Object.prototype.hasOwnProperty.call(HOH.prefs.savedKeys, k)) return Boolean(HOH.prefs.savedKeys[k]);
  return Boolean((gift.isCurrentGood && HOH.prefs.saveCurrentGoods) || (gift.isRare && HOH.prefs.saveRare));
};

HOH.toggleGiftSaved = function (gift) {
  const k = HOH.getGiftPrefKey(gift);
  if (!k) return;
  HOH.prefs.savedKeys[k] = !HOH.isGiftSaved(gift);
  HOH.savePrefs();
  HOH.notify();
};

HOH.getManualCap = function (gift) {
  const v = HOH.prefs.maxCaps[HOH.getGiftPrefKey(gift)];
  return typeof v === 'number' && v >= 0 ? v : null;
};

HOH.cycleGiftCap = function (gift) {
  const k = HOH.getGiftPrefKey(gift);
  if (!k) return;
  const order = [null, 1, 2, 3, 0];
  const next = order[(order.indexOf(HOH.getManualCap(gift)) + 1) % order.length];
  if (next === null) delete HOH.prefs.maxCaps[k];
  else HOH.prefs.maxCaps[k] = next;
  HOH.savePrefs();
  HOH.notify();
};

HOH.getKnownStock = function (gift) {
  if (!gift) return null;
  let rk = gift.resourceKey;
  if (!rk && gift.giftId) {
    rk = HOH.learnedGifts[HOH.getEffectiveEra() + '::' + gift.giftId] || '';
    if (rk) gift.resourceKey = rk;
  }
  if (!rk) return null;
  return Object.prototype.hasOwnProperty.call(HOH.state.inventory, rk)
    ? HOH.state.inventory[rk]
    : null;
};

HOH.getEffectiveCap = function (gift, pirateCount) {
  const manual = HOH.getManualCap(gift);
  if (manual !== null) return manual;
  const stock = HOH.getKnownStock(gift);
  if (stock !== null && gift.unitCost > 0) {
    const affordable = Math.floor(stock / gift.unitCost);
    if (affordable < pirateCount) return Math.max(0, affordable);
  }
  return pirateCount;
};

// Výchozí priorita pro 1. tah jede vždy 1., 2., 3. ... zleva doprava podle lišty ve hře
HOH.getOrderedGiftIndices = function (gifts) {
  return gifts
    .map((g, idx) => {
      const cPos = HOH.prefs.customOrder.indexOf(HOH.getGiftPrefKey(g));
      return { idx, saved: HOH.isGiftSaved(g), cPos: cPos >= 0 ? cPos : 999 };
    })
    .sort((a, b) => {
      if (a.saved !== b.saved) return a.saved ? 1 : -1;
      if (a.cPos !== b.cPos) return a.cPos - b.cPos;
      return a.idx - b.idx;
    })
    .map((x) => x.idx);
};

HOH.reorderGiftsDrag = function (fromIdx, toIdx) {
  const gifts = HOH.state.gifts;
  if (!gifts || fromIdx === toIdx || fromIdx < 0 || toIdx < 0 || fromIdx >= gifts.length || toIdx >= gifts.length) return;
  const ord = HOH.getOrderedGiftIndices(gifts);
  const pFrom = ord.indexOf(fromIdx);
  const pTo = ord.indexOf(toIdx);
  if (pFrom < 0 || pTo < 0) return;
  ord.splice(pFrom, 1);
  ord.splice(pTo, 0, fromIdx);
  const newKeys = ord.map((i) => HOH.getGiftPrefKey(gifts[i]));
  HOH.prefs.customOrder = newKeys.concat(HOH.prefs.customOrder.filter((k) => !newKeys.includes(k))).slice(0, 60);
  HOH.savePrefs();
  HOH.notify();
};

HOH.describeGift = function (giftId, resourceKey, goodSlot, eraOffset, index) {
  const cleanId = String(giftId || '').replace(/^negotiation_game_gifts\.NegotiationGift_(ATH_)?/i, '');
  const isCurrentGood = /Good_\d+_Current/i.test(cleanId) || (goodSlot > 0 && eraOffset === 0);
  const isPrevGood = /Good_\d+_Previous/i.test(cleanId) || (goodSlot > 0 && eraOffset < 0);
  const isTech = /TechMaterial/i.test(cleanId);
  const isRp = /ResearchPoints/i.test(cleanId) || resourceKey === 'resource.research_points';
  const slotPos = (index + 1) + '. pozice zleva v dolní liště';
  const slotColors = ['#eab308', '#d97706', '#94a3b8', '#22c55e', '#f59e0b', '#38bdf8', '#14b8a6', '#a855f7', '#f43f5e', '#84cc16'];

  if (resourceKey && HOH_RESOURCE_LABELS[resourceKey]) {
    const [name, color, rareFlag] = HOH_RESOURCE_LABELS[resourceKey];
    return {
      cleanId,
      tooltip: name + ' (' + slotPos + ')',
      color,
      isCurrentGood,
      isRare: Boolean(rareFlag) || isTech || isRp,
      basePriority: index
    };
  }

  let label = (index + 1) + '. surovina';
  if (/Coins/i.test(cleanId)) label = 'Mince';
  else if (/Food/i.test(cleanId)) label = 'Jídlo';
  else if (isRp) label = 'Výzkumné body';
  else if (isTech) label = 'Technologická surovina';
  else if (isCurrentGood) label = 'Zboží současné doby';
  else if (isPrevGood) label = 'Zboží předchozí doby';

  return {
    cleanId: cleanId || ('slot_' + (index + 1)),
    tooltip: label + ' (' + slotPos + ')',
    color: isRp ? '#38bdf8' : (isTech ? '#14b8a6' : slotColors[index % slotColors.length]),
    isCurrentGood,
    isRare: isTech || isRp,
    basePriority: index
  };
};

HOH.initManualGame = function (pirateCount, giftCount) {
  const pCount = Math.max(2, Math.min(6, Number(pirateCount) || 5));
  const gCount = Math.max(2, Math.min(10, Number(giftCount) || 5));
  const palette = ['#eab308', '#d97706', '#94a3b8', '#22c55e', '#f59e0b', '#38bdf8', '#14b8a6', '#a855f7', '#f43f5e', '#84cc16'];
  HOH.state.croppedIcons = {};
  HOH.state.gifts = Array.from({ length: gCount }, (_, i) => ({
    index: i,
    giftId: 'manual_slot_' + (i + 1),
    cleanId: 'manual_slot_' + (i + 1),
    resourceKey: '',
    tooltip: (i + 1) + '. surovina zleva v dolní liště',
    color: palette[i % palette.length],
    isCurrentGood: false,
    isRare: false,
    basePriority: i,
    unitCost: 1
  }));
  HOH.state.mode = 'manual';
  HOH.state.panelHidden = false;
  HOH.state.gameId = 'manual';
  HOH.state.encounterInfo = 'Ruční režim';
  HOH.state.pirateCount = pCount;
  HOH.state.pirateCountLocked = false;
  HOH.state.remainingTurns = 3;
  HOH.state.maxTurns = 3;
  HOH.state.turns = [];
  HOH.state.manualDraft = Array.from({ length: pCount }, (_, idx) => idx % gCount);
  HOH.state.manualResults = Array(pCount).fill(2);
  HOH.notify();
};

globalThis.__PM_HOH__ = HOH;

// --- src/02-protobuf-net.js ---
// STAVITEL_JS_APP: PmHoh
// STAVITEL_JS_OUT: pm-hoh.js

const hohTd = new TextDecoder('utf-8', { fatal: true });

HOH.pbReadVarint = function (u8, pos) {
  let val = 0n;
  let shift = 0n;
  let p = pos;
  while (p < u8.length) {
    const b = u8[p++];
    val |= BigInt(b & 0x7f) << shift;
    if ((b & 0x80) === 0) {
      const s = BigInt.asIntN(64, val);
      const num = (s >= -9007199254740991n && s <= 9007199254740991n) ? Number(s) : Number(val & 0xffffffffn);
      return { val: num, pos: p };
    }
    shift += 7n;
    if (shift > 70n) return null;
  }
  return null;
};

HOH.pbParseFields = function (u8) {
  const fields = [];
  let pos = 0;
  while (pos < u8.length) {
    const t = HOH.pbReadVarint(u8, pos);
    if (!t || t.val <= 0) break;
    pos = t.pos;
    const f = Math.floor(t.val / 8);
    const wt = t.val & 7;
    if (f <= 0) break;
    if (wt === 0) {
      const v = HOH.pbReadVarint(u8, pos);
      if (!v) break;
      pos = v.pos;
      fields.push({ f, wt: 0, v: v.val });
    } else if (wt === 1) {
      if (pos + 8 > u8.length) break;
      fields.push({ f, wt: 1, v: u8.subarray(pos, pos + 8) });
      pos += 8;
    } else if (wt === 2) {
      const l = HOH.pbReadVarint(u8, pos);
      if (!l || l.val < 0 || l.pos + l.val > u8.length) break;
      pos = l.pos;
      fields.push({ f, wt: 2, v: u8.subarray(pos, pos + l.val) });
      pos += l.val;
    } else if (wt === 5) {
      if (pos + 4 > u8.length) break;
      fields.push({ f, wt: 5, v: u8.subarray(pos, pos + 4) });
      pos += 4;
    } else {
      break;
    }
  }
  return fields;
};

HOH.pbToString = function (u8) {
  if (!(u8 instanceof Uint8Array)) return '';
  try { return hohTd.decode(u8); } catch (_) { return ''; }
};

HOH.pbToFloat32 = function (u8) {
  if (!(u8 instanceof Uint8Array) || u8.byteLength < 4) return 1.0;
  return new DataView(u8.buffer, u8.byteOffset, 4).getFloat32(0, true);
};

HOH.pbFindAnyPayloads = function (u8, shortType) {
  const typeUrl = 'type.googleapis.com/' + shortType;
  const nLen = typeUrl.length;
  const needle = new Uint8Array(nLen + 3);
  needle[0] = 0x0a;
  needle[1] = nLen;
  for (let i = 0; i < nLen; i++) needle[2 + i] = typeUrl.charCodeAt(i);
  needle[2 + nLen] = 0x12;

  const out = [];
  const maxPos = u8.length - needle.length - 1;
  for (let i = 0; i <= maxPos; i++) {
    if (u8[i] !== 0x0a || u8[i + 1] !== nLen) continue;
    let ok = true;
    for (let j = 2; j < needle.length; j++) {
      if (u8[i + j] !== needle[j]) { ok = false; break; }
    }
    if (!ok) continue;
    const lr = HOH.pbReadVarint(u8, i + needle.length);
    if (lr && lr.val >= 0 && lr.pos + lr.val <= u8.length) {
      out.push(u8.subarray(lr.pos, lr.pos + lr.val));
      i = lr.pos + lr.val - 1;
    }
  }
  return out;
};

HOH.parseInventoryBlock = function (bytes) {
  let changed = false;
  const scan = (buf, d) => {
    if (d > 2) return;
    const fields = HOH.pbParseFields(buf);
    let rk = '';
    let amt = null;
    let hasNum = false;
    for (let i = 0; i < fields.length; i++) {
      const fld = fields[i];
      if (fld.wt === 2 && fld.v.length >= 10 && fld.v.length <= 80) {
        const s = HOH.pbToString(fld.v);
        if (s && s.indexOf('resource.') === 0) rk = s;
      } else if (fld.wt === 0) {
        hasNum = true;
        if (fld.f === 2 || amt === null) amt = fld.v;
      }
    }
    if (rk) {
      HOH.state.inventory[rk] = hasNum && amt !== null ? Math.max(0, amt) : 0;
      changed = true;
      return;
    }
    for (let i = 0; i < fields.length; i++) {
      if (fields[i].wt === 2 && fields[i].v.length >= 8) scan(fields[i].v, d + 1);
    }
  };
  scan(bytes, 0);
  return changed;
};

HOH.parsePlayerDto = function (bytes) {
  const goods = [];
  let changed = false;
  const scan = (buf, d) => {
    if (d > 3) return;
    const sub = HOH.pbParseFields(buf);
    for (let i = 0; i < sub.length; i++) {
      if (sub[i].wt !== 2) continue;
      const s = (sub[i].v.length >= 6 && sub[i].v.length <= 64) ? HOH.pbToString(sub[i].v) : '';
      if (s && s.indexOf('age.') === 0) {
        if (d <= 1) { HOH.state.playerAge = s; changed = true; }
      } else if (s && s.indexOf('resource.') === 0) {
        if (!goods.includes(s)) goods.push(s);
      } else if (sub[i].v.length >= 8) {
        scan(sub[i].v, d + 1);
      }
    }
  };
  scan(bytes, 0);
  if (goods.length >= 3) { HOH.state.playerGoods = goods; changed = true; }
  return changed;
};

HOH.parseAthStateDto = function (bytes) {
  const fields = HOH.pbParseFields(bytes);
  for (let i = 0; i < fields.length; i++) {
    if (fields[i].wt === 2 && fields[i].v.length >= 6 && fields[i].v.length <= 40) {
      const s = HOH.pbToString(fields[i].v);
      if (s && s.indexOf('age.') === 0) { HOH.state.athAge = s; return true; }
    }
  }
  return false;
};

// --- src/02b-negotiation-hook.js ---
// STAVITEL_JS_APP: PmHoh
// STAVITEL_JS_OUT: pm-hoh.js

const HOH_CACHE_KEY = 'pm_hoh_player_cache_v2';

try {
  const c = JSON.parse(localStorage.getItem(HOH_CACHE_KEY) || 'null');
  if (c && typeof c === 'object') {
    if (c.playerAge) HOH.state.playerAge = c.playerAge;
    if (c.athAge) HOH.state.athAge = c.athAge;
    if (Array.isArray(c.playerGoods) && c.playerGoods.length >= 3) HOH.state.playerGoods = c.playerGoods;
    if (c.inventory && typeof c.inventory === 'object') {
      HOH.state.inventory = Object.assign({}, c.inventory, HOH.state.inventory);
    }
  }
} catch (_) {}

HOH.savePlayerCache = function () {
  try {
    localStorage.setItem(HOH_CACHE_KEY, JSON.stringify({
      playerAge: HOH.state.playerAge,
      athAge: HOH.state.athAge,
      playerGoods: HOH.state.playerGoods,
      inventory: HOH.state.inventory
    }));
  } catch (_) {}
};

function hohPf(arr, f, wt) {
  for (let i = 0; i < arr.length; i++) if (arr[i].f === f && arr[i].wt === wt) return arr[i];
  return null;
}

HOH.clearActiveNegotiation = function () {
  if (HOH._winTimer) { clearTimeout(HOH._winTimer); HOH._winTimer = null; }
  if (typeof HOH.cancelCanvasIconCrop === 'function') HOH.cancelCanvasIconCrop();
  Object.assign(HOH.state, {
    gameId: '', encounterInfo: '', gifts: [], turns: [], croppedIcons: {},
    solution: null, manualOpen: false, pirateCountLocked: false,
    pirateCount: HOH.prefs.defaultPirates, panelHidden: true
  });
  if (typeof HOH.onUpdate === 'function') HOH.onUpdate();
};

HOH.scheduleAutoHideIfWon = function () {
  if (HOH._winTimer) { clearTimeout(HOH._winTimer); HOH._winTimer = null; }
  const sol = HOH.state.solution;
  if (sol && sol.status === 'won' && HOH.state.gifts.length > 0) {
    const wonId = HOH.state.gameId;
    HOH._winTimer = setTimeout(() => {
      HOH._winTimer = null;
      if (HOH.state.gameId === wonId && HOH.state.solution && HOH.state.solution.status === 'won') {
        HOH.clearActiveNegotiation();
      }
    }, 2500);
  }
};

HOH.extractInvKeys = function (bytes) {
  const keys = [];
  const scan = (buf, d) => {
    if (d > 2) return;
    const fields = HOH.pbParseFields(buf);
    for (let i = 0; i < fields.length; i++) {
      const fld = fields[i];
      if (fld.wt === 2 && fld.v.length >= 10 && fld.v.length <= 80) {
        const s = HOH.pbToString(fld.v);
        if (s && s.indexOf('resource.') === 0) {
          if (!keys.includes(s)) keys.push(s);
          return;
        }
      }
    }
    for (let i = 0; i < fields.length; i++) {
      if (fields[i].wt === 2 && fields[i].v.length >= 8) scan(fields[i].v, d + 1);
    }
  };
  scan(bytes, 0);
  return keys;
};

HOH.autoLearnFromTurn = function (prevInv, updKeys) {
  const st = HOH.state;
  if (!updKeys.length || !st.turns.length || !st.gifts.length) return;
  const last = st.turns.length - 1, curT = st.turns[last], prevT = last > 0 ? st.turns[last - 1] : null;
  const used = new Map();
  for (let p = 0; p < st.pirateCount; p++) {
    if (prevT && prevT.slots[p] && prevT.slots[p].result === 0) continue;
    const sl = curT.slots[p];
    if (sl) used.set(sl.giftIdx, (used.get(sl.giftIdx) || 0) + 1);
  }
  const taken = new Set(st.gifts.map((g) => g.resourceKey).filter(Boolean));
  ['resource.coins', 'resource.food', 'resource.research_points', 'resource.premium', 'resource.gems'].forEach((k) => taken.add(k));
  const free = updKeys.filter((rk) => !taken.has(rk));
  if (!free.length) return;

  const unk = [];
  used.forEach((cnt, gIdx) => {
    const g = st.gifts[gIdx];
    if (g && !g.resourceKey) unk.push({ g, drop: cnt * g.unitCost });
  });
  if (!unk.length) return;

  const learn = (g, rk) => {
    g.resourceKey = rk;
    HOH.learnGiftResource(g.giftId, rk);
    g.tooltip = HOH.describeGift(g.giftId, rk, g.goodSlot, g.eraOffset, g.index).tooltip;
  };
  if (unk.length === 1 && free.length === 1) { learn(unk[0].g, free[0]); return; }
  unk.forEach((it) => {
    const m = free.filter((rk) => Object.prototype.hasOwnProperty.call(prevInv, rk) &&
      Math.abs((prevInv[rk] - (st.inventory[rk] || 0)) - it.drop) <= 2);
    if (m.length === 1) learn(it.g, m[0]);
  });
};

HOH.parseGiftEntry = function (entryBytes, index) {
  const outer = HOH.pbParseFields(entryBytes);
  const defFld = hohPf(outer, 1, 2), wFld = hohPf(outer, 2, 5);
  if (!defFld) return null;
  const weight = wFld ? HOH.pbToFloat32(wFld.v) : 1.0;
  const inner = HOH.pbParseFields(defFld.v);
  const gidFld = hohPf(inner, 1, 2), dynFld = hohPf(inner, 2, 2);
  const giftId = gidFld ? HOH.pbToString(gidFld.v) : '';
  const playerEraIdx = HOH.getEraIndex(HOH.getEffectiveEra());
  let chosen = null, bestEra = -1;

  if (dynFld) {
    const dynBody = hohPf(HOH.pbParseFields(dynFld.v), 2, 2);
    const entries = dynBody ? HOH.pbParseFields(dynBody.v) : [];
    for (let a = 0; a < entries.length; a++) {
      if (entries[a].wt !== 2) continue;
      const pair = HOH.pbParseFields(entries[a].v);
      const ageFld = hohPf(pair, 1, 2), gdAny = hohPf(pair, 2, 2);
      if (!gdAny) continue;
      const sEra = ageFld ? HOH.getEraIndex(HOH.pbToString(ageFld.v)) : 0;
      const gdPay = hohPf(HOH.pbParseFields(gdAny.v), 2, 2);
      const wrap = gdPay ? hohPf(HOH.pbParseFields(gdPay.v), 1, 2) : null;
      const sub = wrap ? HOH.pbParseFields(wrap.v) : [];
      const sType = hohPf(sub, 1, 2), sBody = hohPf(sub, 2, 2);
      if (!sType || !sBody) continue;

      const tStr = HOH.pbToString(sType.v), vf = HOH.pbParseFields(sBody.v);
      const step = { rk: '', gs: 0, eo: 0, amt: 1 };
      if (tStr.endsWith('/ResourceGiftDTO')) {
        const rk = hohPf(vf, 1, 2), am = hohPf(vf, 2, 0);
        if (rk) step.rk = HOH.pbToString(rk.v);
        step.amt = am ? am.v : 1;
      } else if (tStr.endsWith('/GoodGiftDTO')) {
        const gs = hohPf(vf, 2, 0), am = hohPf(vf, 3, 0), eo = hohPf(vf, 4, 0);
        if (gs) step.gs = gs.v;
        if (am) step.amt = am.v;
        if (eo) step.eo = eo.v;
      }
      if ((sEra <= playerEraIdx && sEra >= bestEra) || !chosen) {
        if (sEra <= playerEraIdx) bestEra = sEra;
        chosen = step;
      }
    }
  }

  let rk = chosen ? chosen.rk : '';
  const gs = chosen ? chosen.gs : 0;
  let eo = chosen ? chosen.eo : 0;
  const amt = chosen ? chosen.amt : 1;
  if (/Previous2/i.test(giftId) && eo === 0 && gs > 0) eo = -2;
  else if (/Previous/i.test(giftId) && eo === 0 && gs > 0) eo = -1;
  if (!rk && gs > 0) rk = HOH.resolvePlayerGoodKey(eo, gs, giftId);

  const desc = HOH.describeGift(giftId, rk, gs, eo, index);
  const unitCost = Math.max(1, Math.floor(amt * weight + 1e-6));
  return Object.assign({ index, giftId, resourceKey: rk, goodSlot: gs, eraOffset: eo, weight, unitCost }, desc);
};

HOH.parseNegotiationGame = function (bytes, reqHint) {
  let gameId = '', encounterInfo = '', remainingTurns = 0;
  const gifts = [], rawTurns = [];

  HOH.pbParseFields(bytes).forEach((fld) => {
    if (fld.f === 1 && fld.wt === 2) {
      const idSub = hohPf(HOH.pbParseFields(fld.v), 1, 2);
      gameId = Array.from(idSub ? idSub.v : fld.v, (b) => b.toString(16).padStart(2, '0')).join('');
    } else if (fld.f === 2 && fld.wt === 2) {
      const lb = hohPf(HOH.pbParseFields(fld.v), 2, 2);
      if (lb) {
        const lf = HOH.pbParseFields(lb.v);
        const diff = hohPf(lf, 2, 0), stg = hohPf(lf, 3, 0), enc = hohPf(lf, 4, 0);
        encounterInfo = (diff ? ('Obt. ' + diff.v + ' • ') : '') + 'Střet ' + ((stg ? stg.v : 0) + 1) + '-' + ((enc ? enc.v : 0) + 1);
      }
    } else if (fld.f === 4 && fld.wt === 2) {
      const g = HOH.parseGiftEntry(fld.v, gifts.length);
      if (g) gifts.push(g);
    } else if (fld.f === 5 && fld.wt === 0) {
      remainingTurns = fld.v;
    } else if (fld.f === 6 && fld.wt === 2) {
      let turnIndex = 0;
      const rawSlots = [];
      HOH.pbParseFields(fld.v).forEach((tf) => {
        if (tf.f === 1 && tf.wt === 0) turnIndex = tf.v;
        else if (tf.f === 2 && tf.wt === 2) {
          const sf = HOH.pbParseFields(tf.v);
          const pF = hohPf(sf, 1, 0), gF = hohPf(sf, 2, 2), rF = hohPf(sf, 3, 0);
          rawSlots.push({ pirateIndex: pF ? pF.v : 0, giftId: gF ? HOH.pbToString(gF.v) : '', result: rF ? rF.v : 0 });
        }
      });
      rawTurns.push({ turnIndex, rawSlots });
    }
  });
  if (!gifts.length) return false;

  const giftById = {};
  gifts.forEach((g, i) => { giftById[g.giftId] = i; });
  rawTurns.sort((a, b) => a.turnIndex - b.turnIndex);

  let maxP = -1;
  rawTurns.forEach((t) => t.rawSlots.forEach((s) => { if (s.pirateIndex > maxP) maxP = s.pirateIndex; }));

  const st = HOH.state;
  let pCnt = (st.gameId === gameId && st.pirateCountLocked) ? st.pirateCount : HOH.prefs.defaultPirates;
  if (reqHint >= 2 && reqHint <= 6) pCnt = reqHint;
  if (maxP + 1 >= 2) pCnt = Math.max(maxP + 1, reqHint || 0);

  const lockedAt = Array(pCnt).fill(null);
  const turns = rawTurns.map((rt) => {
    const slots = Array(pCnt).fill(null);
    rt.rawSlots.forEach((rs) => {
      if (rs.pirateIndex >= 0 && rs.pirateIndex < pCnt) {
        const gIdx = Object.prototype.hasOwnProperty.call(giftById, rs.giftId) ? giftById[rs.giftId] : 0;
        slots[rs.pirateIndex] = { giftIdx: gIdx, giftId: rs.giftId, result: rs.result };
      }
    });
    for (let p = 0; p < pCnt; p++) {
      if (!slots[p] && lockedAt[p]) slots[p] = { giftIdx: lockedAt[p].giftIdx, giftId: lockedAt[p].giftId, result: 0 };
      if (slots[p] && slots[p].result === 0) lockedAt[p] = { giftIdx: slots[p].giftIdx, giftId: slots[p].giftId };
    }
    return { turnIndex: rt.turnIndex, slots };
  });

  if (HOH._winTimer) { clearTimeout(HOH._winTimer); HOH._winTimer = null; }
  if (st.gameId !== gameId) { HOH.prefs.minimized = false; st.croppedIcons = {}; }
  Object.assign(st, {
    panelHidden: false, mode: 'auto', gameId: gameId || ('auto_' + Date.now()),
    encounterInfo, pirateCount: pCnt, pirateCountLocked: rawTurns.length > 0 || Boolean(reqHint),
    remainingTurns, maxTurns: Math.max(3, turns.length + remainingTurns),
    gifts, turns, lastPacketAt: new Date().toLocaleTimeString('cs-CZ')
  });
  if (typeof HOH.scheduleCanvasIconCrop === 'function') HOH.scheduleCanvasIconCrop(st.gameId);
  return true;
};

HOH.inspectOutgoingTurnReq = function (u8) {
  if (!u8 || u8.length < 16) return 0;
  let maxP = -1, cnt = 0;
  HOH.pbParseFields(u8).forEach((fld) => {
    if (fld.f === 3 && fld.wt === 2) {
      cnt++;
      const pf = hohPf(HOH.pbParseFields(fld.v), 1, 0);
      if ((pf ? pf.v : 0) > maxP) maxP = pf ? pf.v : 0;
    }
  });
  return Math.max(cnt, maxP + 1);
};

HOH.processBinaryPacket = function (url, reqBytes, resBytes) {
  if (!resBytes || resBytes.length < 8) return;
  let updated = false, dirty = false;
  const isNeg = /\/negotiation-game\//i.test(url || '');
  const prevInv = Object.assign({}, HOH.state.inventory), updKeys = [];

  HOH.pbFindAnyPayloads(resBytes, 'HeroTreasureHuntEventStateDTO').forEach((b) => { if (HOH.parseAthStateDto(b)) { updated = true; dirty = true; } });
  HOH.pbFindAnyPayloads(resBytes, 'PlayerDTO').forEach((b) => { if (HOH.parsePlayerDto(b)) { updated = true; dirty = true; } });
  HOH.pbFindAnyPayloads(resBytes, 'InventoryDTO').forEach((b) => { if (HOH.parseInventoryBlock(b)) { updated = true; dirty = true; } });
  HOH.pbFindAnyPayloads(resBytes, 'InventoryUpdateDTO').forEach((b) => {
    HOH.extractInvKeys(b).forEach((k) => { if (!updKeys.includes(k)) updKeys.push(k); });
    if (HOH.parseInventoryBlock(b)) { updated = true; dirty = true; }
  });

  const neg = HOH.pbFindAnyPayloads(resBytes, 'NegotiationGameDTO');
  if (neg.length > 0) {
    const hint = reqBytes ? HOH.inspectOutgoingTurnReq(reqBytes) : 0;
    neg.forEach((b) => { if (HOH.parseNegotiationGame(b, hint)) updated = true; });
    if (updKeys.length > 0) HOH.autoLearnFromTurn(prevInv, updKeys);
  } else if (isNeg && HOH.state.gifts.length > 0) {
    if (dirty) HOH.savePlayerCache();
    HOH.clearActiveNegotiation();
    return;
  }

  if (dirty) HOH.savePlayerCache();
  if (updated) {
    HOH.notify();
    if (neg.length > 0) HOH.scheduleAutoHideIfWon();
  }
};

function hohCloneBody(b) {
  try {
    if (b instanceof ArrayBuffer) return new Uint8Array(b.slice(0));
    if (ArrayBuffer.isView(b)) return new Uint8Array(b.buffer, b.byteOffset, b.byteLength).slice();
  } catch (_) {}
  return null;
}

HOH.hookNetworkInContext = function (win) {
  if (!win || win.__pmHohNetHooked) return;
  win.__pmHohNetHooked = true;
  const urlRe = /\/game\/(startup|wakeup|negotiation-game)/i;

  if (typeof win.fetch === 'function') {
    const origF = win.fetch;
    win.fetch = async function (...args) {
      const [input, init] = args;
      const url = typeof input === 'string' ? input : ((input && input.url) || '');
      const reqB = /negotiation-game/i.test(url) && init ? hohCloneBody(init.body) : null;
      const res = await origF.apply(this, args);
      try {
        const ct = (res.headers && res.headers.get('content-type')) || '';
        if (/protobuf|octet-stream/i.test(ct) || urlRe.test(url)) {
          res.clone().arrayBuffer().then((ab) => HOH.processBinaryPacket(url, reqB, new Uint8Array(ab))).catch(() => {});
        }
      } catch (_) {}
      return res;
    };
  }

  if (win.XMLHttpRequest && win.XMLHttpRequest.prototype) {
    const proto = win.XMLHttpRequest.prototype, origO = proto.open, origS = proto.send;
    proto.open = function (m, url, ...rest) { this.__pmHohUrl = String(url || ''); return origO.call(this, m, url, ...rest); };
    proto.send = function (body) {
      const url = this.__pmHohUrl || '', reqB = /negotiation-game/i.test(url) ? hohCloneBody(body) : null;
      this.addEventListener('loadend', () => {
        try {
          const ct = (this.getResponseHeader && this.getResponseHeader('content-type')) || '';
          if ((/protobuf|octet-stream/i.test(ct) || urlRe.test(url)) && this.response instanceof ArrayBuffer) {
            HOH.processBinaryPacket(url, reqB, new Uint8Array(this.response));
          }
        } catch (_) {}
      });
      return origS.call(this, body);
    };
  }
};

HOH.hookAllFrames = function () {
  HOH.hookNetworkInContext(window);
  const frames = document.querySelectorAll ? document.querySelectorAll('iframe') : [];
  for (let i = 0; i < frames.length; i++) {
    try { if (frames[i].contentWindow) HOH.hookNetworkInContext(frames[i].contentWindow); } catch (_) {}
  }
};

HOH.hookAllFrames();

// --- src/03-solver.js ---
// STAVITEL_JS_APP: PmHoh
// STAVITEL_JS_OUT: pm-hoh.js

const HOH_FIRST_TURN_WIN_TABLE = {
  '3_3': 100.0, '3_4': 95.3, '3_5': 85.6, '3_6': 63.4, '3_7': 42.9, '3_8': 28.7,
  '4_3': 100.0, '4_4': 98.0, '4_5': 88.3, '4_6': 65.5, '4_7': 39.9, '4_8': 24.4,
  '5_3': 100.0, '5_4': 94.2, '5_5': 81.7, '5_6': 57.7, '5_7': 33.6, '5_8': 19.8,
  '6_4': 89.5, '6_5': 74.2, '6_6': 51.0, '6_7': 28.4, '6_8': 15.6
};

HOH.evalTurnCode = function (secret, guess, prevLockedMask, n) {
  let solvedMask = prevLockedMask;
  const res = new Array(n);
  for (let i = 0; i < n; i++) {
    if ((solvedMask & (1 << i)) !== 0 || guess[i] === secret[i]) {
      res[i] = 0;
      solvedMask |= (1 << i);
    } else {
      res[i] = -1;
    }
  }
  let unsolvedWanted = 0;
  for (let i = 0; i < n; i++) {
    if ((solvedMask & (1 << i)) === 0) {
      unsolvedWanted |= (1 << secret[i]);
    }
  }
  let code = 0;
  for (let i = 0; i < n; i++) {
    const r = res[i] === -1 ? ((unsolvedWanted & (1 << guess[i])) !== 0 ? 1 : 2) : 0;
    code = code * 3 + r;
  }
  return code;
};

HOH.matchesAllTurns = function (secret, turns, n) {
  let lockedMask = 0;
  for (let t = 0; t < turns.length; t++) {
    const slots = turns[t].slots;
    const guess = new Array(n);
    let obsCode = 0;
    let nextLocked = lockedMask;
    for (let i = 0; i < n; i++) {
      const sl = slots[i];
      if (!sl) return false;
      guess[i] = sl.giftIdx;
      obsCode = obsCode * 3 + sl.result;
      if (sl.result === 0) nextLocked |= (1 << i);
    }
    if (HOH.evalTurnCode(secret, guess, lockedMask, n) !== obsCode) {
      return false;
    }
    lockedMask = nextLocked;
  }
  return true;
};

HOH.isMoveWithinCaps = function (move, lockedGift, caps, n) {
  const used = new Array(caps.length).fill(0);
  for (let i = 0; i < n; i++) {
    if (lockedGift[i] >= 0) continue;
    const g = move[i];
    used[g]++;
    if (used[g] > caps[g]) return false;
  }
  return true;
};

HOH.countSavedInMove = function (move, lockedGift, savedFlags, n) {
  let cnt = 0;
  for (let i = 0; i < n; i++) {
    if (lockedGift[i] < 0 && savedFlags[move[i]]) cnt++;
  }
  return cnt;
};

HOH.buildFirstTurnMove = function (gifts, n, caps, savedFlags) {
  const ordered = HOH.getOrderedGiftIndices(gifts);
  const used = new Array(gifts.length).fill(0);
  const move = new Array(n).fill(0);
  let filled = 0;

  // 1. průchod: otestovat co nejvíce různých nešetřených surovin dle pořadí
  for (let i = 0; i < ordered.length && filled < n; i++) {
    const g = ordered[i];
    if (!savedFlags[g] && caps[g] > used[g]) {
      move[filled++] = g;
      used[g]++;
    }
  }
  // 2. průchod: zopakovat běžné nešetřené suroviny, pokud jich je méně než postav
  let guard = 0;
  while (filled < n && guard < 25) {
    guard++;
    let added = false;
    for (let i = 0; i < ordered.length && filled < n; i++) {
      const g = ordered[i];
      if (!savedFlags[g] && caps[g] > used[g]) {
        move[filled++] = g;
        used[g]++;
        added = true;
      }
    }
    if (!added) break;
  }
  // 3. průchod: teprve v nouzi doplnit šetřené suroviny v rámci limitu skladu
  for (let i = 0; i < ordered.length && filled < n; i++) {
    const g = ordered[i];
    while (filled < n && caps[g] > used[g]) {
      move[filled++] = g;
      used[g]++;
    }
  }
  while (filled < n) {
    move[filled++] = ordered[0] || 0;
  }
  return move;
};

HOH.estimateFirstTurnProb = function (n, k, firstMove) {
  const exact = HOH_FIRST_TURN_WIN_TABLE[n + '_' + k];
  const baseProb = exact !== undefined
    ? exact
    : Math.max(5, Math.min(100, Math.round(1000 * Math.pow(n / Math.max(n, k), 2.4)) / 10));
  const maxDistinct = Math.min(n, k);
  const actualDistinct = new Set(firstMove).size;
  if (actualDistinct >= maxDistinct) return baseProb;
  return Math.max(3, Math.round(baseProb * (0.55 + 0.45 * (actualDistinct / maxDistinct)) * 10) / 10);
};

HOH.solveNegotiation = function () {
  const gifts = HOH.state.gifts;
  const turns = HOH.state.turns;
  const n = HOH.state.pirateCount;
  const k = gifts.length;
  if (!k || n < 2) return null;

  const totalSpace = Math.pow(k, n);
  const savedFlags = gifts.map((g) => HOH.isGiftSaved(g));
  const caps = gifts.map((g) => HOH.getEffectiveCap(g, n));
  const lockedGift = new Array(n).fill(-1);
  const deadGifts = new Set();
  const yellowGifts = new Set();
  const forbiddenAt = Array.from({ length: n }, () => new Set());
  let lockedMask = 0;

  for (let t = 0; t < turns.length; t++) {
    const slots = turns[t].slots;
    for (let i = 0; i < n; i++) {
      const sl = slots[i];
      if (!sl) continue;
      if (sl.result === 0) {
        lockedGift[i] = sl.giftIdx;
        lockedMask |= (1 << i);
      } else if (sl.result === 1) {
        forbiddenAt[i].add(sl.giftIdx);
        yellowGifts.add(sl.giftIdx);
      } else if (sl.result === 2) {
        forbiddenAt[i].add(sl.giftIdx);
        deadGifts.add(sl.giftIdx);
      }
    }
  }

  if (lockedGift.every((g) => g >= 0) && turns.length > 0) {
    return {
      status: 'won',
      move: lockedGift.slice(),
      winProb: 100,
      remainingCount: 1,
      totalSpace,
      lockedGift,
      certainAt: new Array(n).fill(true),
      deadGifts,
      yellowGifts,
      stockWarning: false
    };
  }

  if (turns.length === 0) {
    const firstMove = HOH.buildFirstTurnMove(gifts, n, caps, savedFlags);
    return {
      status: 'ready_first',
      move: firstMove,
      winProb: HOH.estimateFirstTurnProb(n, k, firstMove),
      remainingCount: totalSpace,
      totalSpace,
      lockedGift,
      certainAt: new Array(n).fill(false),
      deadGifts,
      yellowGifts,
      stockWarning: !HOH.isMoveWithinCaps(firstMove, lockedGift, caps, n)
    };
  }

  const domains = new Array(n);
  let domainProduct = 1;
  for (let i = 0; i < n; i++) {
    if (lockedGift[i] >= 0) {
      domains[i] = [lockedGift[i]];
    } else {
      const dom = [];
      for (let g = 0; g < k; g++) {
        if (!deadGifts.has(g) && !forbiddenAt[i].has(g)) dom.push(g);
      }
      domains[i] = dom;
    }
    domainProduct *= domains[i].length;
  }

  if (domainProduct === 0 || domainProduct > 200000) {
    return {
      status: domainProduct === 0 ? 'impossible' : 'too_large',
      move: HOH.buildFirstTurnMove(gifts, n, caps, savedFlags),
      winProb: 0,
      remainingCount: domainProduct,
      totalSpace,
      lockedGift,
      certainAt: lockedGift.map((g) => g >= 0),
      deadGifts,
      yellowGifts,
      stockWarning: false
    };
  }

  const possibleSecrets = [];
  const cur = new Array(n);
  const enumSecrets = (idx) => {
    if (idx === n) {
      if (HOH.matchesAllTurns(cur, turns, n)) possibleSecrets.push(cur.slice());
      return;
    }
    const dom = domains[idx];
    for (let d = 0; d < dom.length; d++) {
      cur[idx] = dom[d];
      enumSecrets(idx + 1);
    }
  };
  enumSecrets(0);

  if (possibleSecrets.length === 0) {
    return {
      status: 'impossible',
      move: lockedGift.map((g) => (g >= 0 ? g : 0)),
      winProb: 0,
      remainingCount: 0,
      totalSpace,
      lockedGift,
      certainAt: lockedGift.map((g) => g >= 0),
      deadGifts,
      yellowGifts,
      stockWarning: false
    };
  }

  const certainAt = new Array(n).fill(true);
  for (let i = 0; i < n; i++) {
    for (let s = 1; s < possibleSecrets.length; s++) {
      if (possibleSecrets[s][i] !== possibleSecrets[0][i]) {
        certainAt[i] = false;
        break;
      }
    }
  }

  const remTurns = HOH.state.remainingTurns;
  const effTurns = remTurns > 0 ? remTurns : 1;
  const secretKeys = new Set(possibleSecrets.map((s) => s.join(',')));
  const candidates = [];
  const seen = new Set();

  const addCand = (m) => {
    const key = m.join(',');
    if (!seen.has(key)) {
      seen.add(key);
      candidates.push(m);
    }
  };
  possibleSecrets.forEach(addCand);

  if (effTurns >= 2 && possibleSecrets.length > 1) {
    const active = HOH.getOrderedGiftIndices(gifts).filter((g) => !deadGifts.has(g));
    const openCnt = lockedGift.filter((g) => g < 0).length;
    if (active.length > 0 && Math.pow(active.length, openCnt) <= 2200) {
      const pCur = new Array(n);
      const genProbes = (idx) => {
        if (idx === n) { addCand(pCur.slice()); return; }
        if (lockedGift[idx] >= 0) {
          pCur[idx] = lockedGift[idx];
          genProbes(idx + 1);
        } else {
          for (let a = 0; a < active.length; a++) {
            pCur[idx] = active[a];
            genProbes(idx + 1);
          }
        }
      };
      genProbes(0);
    }
  }

  let playable = candidates.filter((m) => HOH.isMoveWithinCaps(m, lockedGift, caps, n));
  let stockWarning = false;
  if (playable.length === 0) {
    stockWarning = true;
    playable = candidates;
  }
  if (effTurns === 1) {
    const direct = playable.filter((m) => secretKeys.has(m.join(',')));
    if (direct.length > 0) playable = direct;
    else stockWarning = true;
  }

  let bestMove = playable[0];
  let bestScore = null;

  for (let mIdx = 0; mIdx < playable.length; mIdx++) {
    const m = playable[mIdx];
    const buckets = new Map();
    for (let s = 0; s < possibleSecrets.length; s++) {
      const code = HOH.evalTurnCode(possibleSecrets[s], m, lockedMask, n);
      let arr = buckets.get(code);
      if (!arr) { arr = []; buckets.set(code, arr); }
      arr.push(possibleSecrets[s]);
    }
    let wins = 0;
    let maxB = 0;
    buckets.forEach((arr, code) => {
      if (arr.length > maxB) maxB = arr.length;
      if (effTurns === 1) {
        if (code === 0) wins += 1;
      } else if (effTurns === 2) {
        if (code === 0 || stockWarning || arr.some((sec) => HOH.isMoveWithinCaps(sec, lockedGift, caps, n))) {
          wins += 1;
        }
      } else {
        wins += Math.min(arr.length, Math.max(1, Math.ceil(arr.length * 0.75)));
      }
    });
    const score = [
      wins,
      -HOH.countSavedInMove(m, lockedGift, savedFlags, n),
      secretKeys.has(m.join(',')) ? 1 : 0,
      buckets.size,
      -maxB
    ];
    if (!bestScore || hohCompareTuple(score, bestScore) > 0) {
      bestScore = score;
      bestMove = m;
    }
  }

  return {
    status: remTurns === 0 ? 'out_of_turns' : 'active',
    move: bestMove,
    winProb: Math.min(100, Math.round((bestScore[0] / possibleSecrets.length) * 1000) / 10),
    remainingCount: possibleSecrets.length,
    totalSpace,
    lockedGift,
    certainAt,
    deadGifts,
    yellowGifts,
    stockWarning
  };
};

function hohCompareTuple(a, b) {
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return a[i] > b[i] ? 1 : -1;
  }
  return 0;
}

// --- src/04-ui-panel.js ---
// STAVITEL_JS_APP: PmHoh
// STAVITEL_JS_OUT: pm-hoh.js

const HOH_ICON_3D_SVG = '<img src="data:image/webp;base64,UklGRpYHAABXRUJQVlA4WAoAAAAQAAAALwAALwAAQUxQSD0CAAABoGvbtmnb6mPOeW3bvjezbTNmZNs2nq3ITJ3Ztm17zzlGf9icXxARE4DyJQBwfeZsOH7ZpUfXze7tAASHqosHGs655pXfWfK3V66d3xjwUiUPdDz8AUlaKmok+dGJroCvSkCDA9+RGtVY0jQm8sejTeArE4+Jr5JRWbFG8u0ZcFKBOOwyRmNVLZJHIFKWOLmBqqy6Jt7qRcoQjztYMNaywPuDk1IB17PAGhd4K4IU89jGAmte4EGEIh4jNFrtLHISPABxdV9lYobK9xo5ATy2MjLLyIPwEGnxrWoepj+1ExewnZGZRh5GkPC2aS5qn9QXjKUyW+UM4KzFfKJdDTzJlI/yJdfuB1o+xt+6j2PWxhnLqDklrt7JlNeRw7ldOJLbJTtyO76cmtfGCbScjPM6/kzLx/hnH3mWmo/yjYBLLOYT7QZgMjWfxHmQuh+Y5qL2ZSME7GPMJfIUgkjrn2h5mP7WWRwCNjDmEXkKHuLrX0LNQu2Tpk4QsIqJWUbOhgc8HtU8Ek8g4H9XpJhDslubOQEQsIcxau1MH/j6Pggg0uZBkhpNtXqqLDoYDv8ffOot/j9ZdSyRUakFuwcegAhQd9qNn334PhmtMovka4+RxhjfRXEXADRq2Pjoj2SKaqVMYyJ/Od2wxe4nWSAvwBcBxHsA6HryE5LUVFRJ8vNzPQCgzrP8bK8TKQFARDzQZOHNb/7Fkn+/dcvSZoAXqYP26ztDULELAOoMXLTt/LXXXdixZFBdAMEBgAAIAAAAVlA4IDIFAABQFgCdASowADAAPkkYiUQioaEePfwAKASEtgBOmVxh1934h3kx6M7lgJ9FO2A553ozOoU3kD9zvRsuy/EFxo+YYwZw/0a/W+RfeD76cnv+W3ljH3/B8BDUCVJ+7vYA/N//O9lT+V/6X+Y8935n/ifYD/m39M/3vYZ/XD2XP2AJoJn1C3AeWJHq7KPT3b7QWAvk/egrmJVxRbg7PbcKpXnm5cpwFSCnzG8qTEbdxyrSFYYBDPh5jOCKrDAAAP7nBc5f51+l0NSkxk8P+lUxHCTXyQV9RstVD5Vl38GHkX4zub/VeL+m9gz+1FOYkoroXUtN4/kP++47f+i2q3/vaicB8VhLkg761W6MfQJgh1ue96Cu3czXPn2b7qkoFmsv/jDcOeAlTMz06SaqOKqjeu9tc1SoWPFPjO6/akc10WLX2kwTogtK2frEySvT9osDJ8zgu65wI5yKvFCfYrj6C//RJtrmsZWQYsbTZOl33v+hrMSvHON/Or8ZE4gxccirieKYyGp5Bu21u3KGa6YfO40hJIMeoUFU36tlJRdGcW3X02paHDgl+w0axbSrsySldSzQwc/08yQeJSh+XZGUniv+Z5Rg75cnjUdeL8CEJn/E7Xtknm8nsjTFZvcknaRavxz+Mpes77fh38hVChJrwKVdqNPC0rjG1OLfOSzdIADJP8tBevkbE/UfwaJ7iW8P1ibrFM85pgECtY4bTE2+4x+nDGMmNikDlk8TtOLC8ooSVjR/1IPdCUjEVv9Tthc8iNBv8pxvo9cEWQvEDZ3Wcz4Vz+/jQveuFcobb+2mv6XwHtPE941q53+RtNJd30pdNTebq65U+wo3SIg/nMcMf2NEW6q+8El6EfkLhPuD52CT6kRgr+x5GR+y/Ym8dJQ4AJp64GEMhFVsZrFErh+TIbJX5d++I0INtNqUEo93oU2ly8oSOqGbraoG+2YHTyjfUkmJjnbUZ3W/G5KDk6zPWWd4lKVF48cFFIS2Rcr9SXTE9TZFubjSKUT/85Z8yT7fau27LafsThZwlwPuXFJZe0+r6GHsnjSCEdhxGv0pqVoyT0apyqLmMOaW5N8TvTk66y0QpT+FYWXr3nOxAlbIii9+rJgq+8ezMMa2i3CJhEk6fxo79BtZvCpuNEtnL7Lxijj3LjjFM8AR88S3qsOiDpTkHJ3CPna6+/+egVSc9Dy3DbSUQIT+4uGgdvdaixGSrwoJo4lMefV1Q9zwNJJgRF0T2kzTE/KA0YoEv0y1UiE+0UcGVMTQY5FhnGDmF10E2qYBxZoZFcxSmdT1hrvsSkQpJhfjmL/PJH8zYDaDYRkR2hBzvb6DnTGGjNPKwTM4dEosV81lCPPwFNb/1gJxVWAVZhD0i+p9nx1mvgcC7MBMXH3BagYy72I/vH2rne6TShkQS5eWx6KYqWiwzMM/ECrI33TP6qNzoyL6os2btY3PfDv6um+R15vHWr4aGR1plfoISgPH7YnRsKMFNPwDSut74cAE9+AuNOlH6FY0LThKJ9CSxvO9dAsCH5fS3Au+coXPU2SFXA4bGdmDxnuiVAyg6rDulWDrQ+wr68TeYS1+f78OZQqLaoY+N47KL3xl8FJvsnQx+x1h8KfEHp+SuGuHukNoOl2xsicHKkmi9dJeIEEHKIUKkwobkXDZZnfsTu4W0eHrKCg5VjEiVtjrhDAyBDRgCKkBi3ZMzrNHHsoMVNgZsE+io9S6wigY69ETXacx/nYPKgTtLz0QsesrtjpfBpNxJ3Vh1iI2fjLT2GH9WAAA" width="24" height="24" alt="" draggable="false" style="display:block;flex-shrink:0;filter:drop-shadow(0 1px 2px rgba(0,0,0,.65))"/>';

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

// --- src/04a-icon-cropper.js ---
// STAVITEL_JS_APP: PmHoh
// STAVITEL_JS_OUT: pm-hoh.js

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
  const lmLum = 0.299 * lm[0] + 0.587 * lm[1] + 0.114 * lm[2];
  const rmLum = 0.299 * rm[0] + 0.587 * rm[1] + 0.114 * rm[2];
  const mDiff = Math.hypot(lm[0] - rm[0], lm[1] - rm[1], lm[2] - rm[2]);
  if (lmLum < 18 || rmLum < 18 || mDiff > 48) return false;

  const bgR = new Float32Array(bh), bgG = new Float32Array(bh), bgB = new Float32Array(bh);
  for (let y = 0; y < bh; y++) {
    let r = 0, g = 0, b = 0, c = 0;
    for (let x = lx0; x < lx1; x += 2) { const o = (y * W + x) * 4; r += d[o]; g += d[o + 1]; b += d[o + 2]; c++; }
    for (let x = rx0; x < rx1; x += 2) { const o = (y * W + x) * 4; r += d[o]; g += d[o + 1]; b += d[o + 2]; c++; }
    bgR[y] = r / c; bgG[y] = g / c; bgB[y] = b / c;
  }

  const ry0 = Math.floor(bh * 0.72), ry1 = Math.floor(bh * 0.92), rCnt = Math.max(1, ry1 - ry0);
  const colD = new Float32Array(W);
  for (let y = ry0; y < ry1; y++) {
    for (let x = 0; x < W; x++) {
      const o = (y * W + x) * 4;
      colD[x] += Math.hypot(d[o] - bgR[y], d[o + 1] - bgG[y], d[o + 2] - bgB[y]);
    }
  }
  let nMax = 0;
  for (let x = 0; x < W; x++) {
    colD[x] /= rCnt;
    if (((x >= lx0 && x < lx1) || (x >= rx0 && x < rx1)) && colD[x] > nMax) nMax = colD[x];
  }
  const thrX = Math.max(11, nMax + 5.5);
  let tx0 = -1, tx1 = -1;
  for (let x = Math.floor(W * 0.11); x < Math.floor(W * 0.89); x++) {
    if ((colD[x - 2] + colD[x - 1] + colD[x] + colD[x + 1] + colD[x + 2]) / 5 > thrX) {
      if (tx0 < 0) tx0 = x;
      tx1 = x;
    }
  }
  const tw = tx1 - tx0, ix0 = tx0 + 6, ix1 = tx1 - 6;
  if (tx0 < 0 || tw < 40 || ix1 - ix0 < 20) return false;
  if (Math.abs(0.5 * (tx0 + tx1) - 0.5 * W) > W * 0.055) return false;

  const thrY = Math.max(14, nMax + 6.5), rowP25 = new Float32Array(bh), sBuf = [];
  for (let y = 0; y < bh; y++) {
    sBuf.length = 0;
    for (let x = ix0; x < ix1; x += 2) {
      const o = (y * W + x) * 4;
      sBuf.push(Math.hypot(d[o] - bgR[y], d[o + 1] - bgG[y], d[o + 2] - bgB[y]));
    }
    sBuf.sort((a, b) => a - b);
    rowP25[y] = sBuf[Math.floor(sBuf.length * 0.25)] || 0;
  }

  let ty1 = -1;
  for (let y = bh - 1; y > Math.floor(bh * 0.40); y--) if (rowP25[y] > thrY) { ty1 = y; break; }
  if (ty1 < 0) return false;
  let ty0 = ty1;
  for (let y = ty1; y > 0 && rowP25[y] > thrY; y--) ty0 = y;

  const th = ty1 - ty0;
  if (th < 24 || (tw / k) / th < 0.62 || (tw / k) / th > 1.50) return false;

  const pad = tw * (k >= 5 ? 0.018 : 0.028), inW = tw - 2 * pad;
  const sz = Math.max(20, Math.round(Math.min((inW / k) * 0.82, th * 0.70)));
  const iy0 = Math.max(0, Math.min(bh - sz, Math.round(ty0 - 0.21 * th)));

  const ic = document.createElement('canvas');
  ic.width = 64; ic.height = 64;
  const iCtx = ic.getContext('2d', { willReadFrequently: true });
  const out = {};

  for (let i = 0; i < k; i++) {
    const bx = Math.max(0, Math.min(W - sz, Math.round(tx0 + pad + (i + 0.5) * (inW / k) - sz / 2)));
    iCtx.clearRect(0, 0, 64, 64);
    iCtx.drawImage(strip, bx, iy0, sz, sz, 0, 0, 64, 64);
    const id = iCtx.getImageData(8, 8, 48, 48).data;
    let s1 = 0, s2 = 0, n = id.length / 4;
    for (let p = 0; p < id.length; p += 4) {
      const l = 0.299 * id[p] + 0.587 * id[p + 1] + 0.114 * id[p + 2];
      s1 += l; s2 += l * l;
    }
    if (Math.sqrt(Math.max(0, s2 / n - (s1 / n) * (s1 / n))) < 14) return false;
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

// --- src/04b-ui-render.js ---
// STAVITEL_JS_APP: PmHoh
// STAVITEL_JS_OUT: pm-hoh.js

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
    root.innerHTML = `<div class="pmh-hdr"><div style="display:flex;align-items:center;gap:7px">${HOH_ICON_3D_SVG}<b>Kladivo na piráty • ${hdrR}</b></div><div style="display:flex;gap:4px">${hohBtn('unhide', '▼', 'Rozbalit')}${hohBtn('hide', '✖', 'Schovat (Alt+H)')}</div></div>`;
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
    `<div class="pmh-ftr"><span>© 2026 Created by Pavel Mareš</span><span>Zbývá kombinací: ${sol ? sol.remainingCount.toLocaleString('cs-CZ') : '—'}</span><span class="pmh-rsz" title="Tažením upravíš šířku tabulky"></span></div>`;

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
})();
