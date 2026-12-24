// ==UserScript==
// @name         PM HoH Vyjednavani
// @namespace    https://xn--mare-j6a.eu/
// @version      1.0.0
// @description  Automaticky pomocnik pro vyjednavani v Heroes of History
// @author       Pavel Mares
// @match        https://*.heroesgame.com/*
// @run-at       document-start
// @grant        none
// ==/UserScript==
/*
 * PM HoH: Pomocnik pro vyjednavani (Heroes of History)
 * © 2026 Created by Pavel Mareš
 */
(function () {
	if (globalThis.__PM_HOH_LOADED__) return;
	globalThis.__PM_HOH_LOADED__ = true;


const HOH_STORAGE_KEY = 'pm_hoh_prefs_v2';

const HOH_ERA_ORDER = [
  'age.StoneAge', 'age.BronzeAge', 'age.MinoanEra', 'age.ClassicGreece',
  'age.EarlyRome', 'age.RomanEmpire', 'age.ByzantineEra', 'age.AgeOfTheFranks',
  'age.FeudalAge', 'age.IberianEra', 'age.KingdomOfSicily', 'age.HighMiddleAges',
  'age.EarlyGothicEra', 'age.LateGothicEra'
];

const HOH_RESOURCE_META = {
  'resource.coins': ['Mince', 'coin', '#eab308', 0],
  'resource.food': ['Jídlo', 'food', '#84cc16', 0],
  'resource.research_points': ['Výzkumné body', 'flask', '#38bdf8', 1],
  'resource.premium': ['Drahokamy', 'gem', '#a855f7', 1],
  'resource.gems': ['Drahokamy', 'gem', '#a855f7', 1],
  'resource.petroglyph': ['Petroglyf', 'vase', '#14b8a6', 1],
  'resource.minoan_frescoes': ['Mínojské fresky', 'vase', '#14b8a6', 1],
  'resource.greek_lyre': ['Řecká lyra', 'vase', '#14b8a6', 1],
  'resource.etruscan_bronze_mirror': ['Bronzové zrcadlo', 'vase', '#14b8a6', 1],
  'resource.roman_cameo_ring': ['Kamejový prsten', 'vase', '#14b8a6', 1],
  'resource.byzantine_ewer': ['Byzantský džbán', 'vase', '#14b8a6', 1],
  'resource.frankish_fibula': ['Franská spona', 'vase', '#14b8a6', 1],
  'resource.medieval_tapestry': ['Tapiserie', 'vase', '#14b8a6', 1],
  'resource.iberian_torc_necklace': ['Iberský náhrdelník', 'vase', '#14b8a6', 1],
  'resource.arabesque_wood_carving': ['Dřevořezba', 'vase', '#14b8a6', 1],
  'resource.cloisonne_enamel': ['Smaltovaná váza', 'vase', '#14b8a6', 1],
  'resource.pepper': ['Pepř', 'good', '#f97316', 0],
  'resource.linen_shirt': ['Lněná košile', 'good', '#e2e8f0', 0],
  'resource.iron_pendant': ['Železný přívěsek', 'locket', '#94a3b8', 0],
  'resource.bronze_bracelet': ['Bronzový náramek', 'locket', '#d97706', 0],
  'resource.wool': ['Vlna', 'good', '#f8fafc', 0],
  'resource.alabaster_idol': ['Alabastrová soška', 'goblet', '#cbd5e1', 0],
  'resource.gold_laurel': ['Zlatý vavřín', 'locket', '#facc15', 0],
  'resource.stone_tablet': ['Kamenná deska', 'glass', '#94a3b8', 0],
  'resource.silver_ring': ['Stříbrný prsten', 'locket', '#e2e8f0', 0],
  'resource.tunic': ['Tunika', 'good', '#fb923c', 0],
  'resource.column': ['Sloup', 'goblet', '#cbd5e1', 0],
  'resource.cartwheel': ['Kolo vozu', 'good', '#b45309', 0],
  'resource.toga': ['Tóga', 'good', '#f87171', 0],
  'resource.marble_bust': ['Mramorová busta', 'goblet', '#e2e8f0', 0],
  'resource.cape': ['Plášť', 'good', '#ef4444', 0],
  'resource.mosaic': ['Mozaika', 'glass', '#38bdf8', 0],
  'resource.goblet': ['Pohár', 'goblet', '#84cc16', 0],
  'resource.planks': ['Prkna', 'glass', '#d97706', 0],
  'resource.parchment': ['Pergamen', 'glass', '#fde68a', 0],
  'resource.ink': ['Inkoust', 'retort', '#6366f1', 0],
  'resource.salt': ['Sůl', 'good', '#f1f5f9', 0],
  'resource.door': ['Dveře', 'glass', '#b45309', 0],
  'resource.barrel': ['Sud', 'retort', '#d97706', 0],
  'resource.herbs': ['Byliny', 'food', '#22c55e', 0],
  'resource.manuscript': ['Rukopis', 'glass', '#fcd34d', 0],
  'resource.wardrobe': ['Skříň', 'glass', '#92400e', 0],
  'resource.saffron': ['Šafrán', 'good', '#f97316', 0],
  'resource.wax_seal': ['Vosková pečeť', 'locket', '#dc2626', 0],
  'resource.tome': ['Svazek', 'glass', '#a855f7', 0],
  'resource.chili': ['Chilli', 'food', '#ef4444', 0],
  'resource.secretary': ['Sekretář', 'glass', '#b45309', 0],
  'resource.cinnamon': ['Skořice', 'good', '#ea580c', 0],
  'resource.grimoire': ['Grimoár', 'glass', '#8b5cf6', 0],
  'resource.illuminated_locket': ['Iluminovaný medailon', 'locket', '#f59e0b', 0],
  'resource.retort': ['Křivule (kotlík)', 'retort', '#d97706', 0],
  'resource.lead_glass': ['Olovnaté sklo', 'glass', '#cbd5e1', 0]
};

function hohLoadPrefs() {
  const def = {
    theme: 'auto',
    pos: { top: 44, left: null },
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

const HOH = {
  version: '1.1.0',
  prefs: hohLoadPrefs(),
  state: {
    mode: 'auto',
    panelHidden: false,
    settingsOpen: false,
    manualOpen: false,
    playerAge: 'age.LateGothicEra',
    athAge: '',
    playerGoods: [],
    inventory: {},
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

HOH.resolvePlayerGoodKey = function (eraOffset, goodSlot) {
  if (!goodSlot || goodSlot < 1 || goodSlot > 3) return '';
  const targetIdx = HOH.getEraIndex(HOH.getEffectiveEra()) + (eraOffset || 0);
  if (targetIdx < 1) return 'resource.food';
  const arrIdx = (targetIdx - 1) * 3 + (goodSlot - 1);
  return (arrIdx >= 0 && arrIdx < HOH.state.playerGoods.length) ? HOH.state.playerGoods[arrIdx] : '';
};

HOH.getGiftPrefKey = function (gift) {
  if (!gift) return '';
  if (gift.resourceKey && gift.resourceKey !== 'resource.food') return gift.resourceKey;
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
  if (!gift || !gift.resourceKey) return null;
  return Object.prototype.hasOwnProperty.call(HOH.state.inventory, gift.resourceKey)
    ? HOH.state.inventory[gift.resourceKey]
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

HOH.getOrderedGiftIndices = function (gifts) {
  return gifts
    .map((g, idx) => {
      const cPos = HOH.prefs.customOrder.indexOf(HOH.getGiftPrefKey(g));
      return { idx, saved: HOH.isGiftSaved(g), cPos: cPos >= 0 ? cPos : 999, prio: g.basePriority };
    })
    .sort((a, b) => (a.saved !== b.saved ? (a.saved ? 1 : -1) : (a.cPos !== b.cPos ? a.cPos - b.cPos : a.prio - b.prio)))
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
  const slotPos = (index + 1) + '. v dolní liště';

  if (resourceKey && HOH_RESOURCE_META[resourceKey]) {
    const [name, iconType, color, rareFlag] = HOH_RESOURCE_META[resourceKey];
    const isRare = Boolean(rareFlag) || isTech || isRp;
    const basePriority = (resourceKey === 'resource.coins' || resourceKey === 'resource.food')
      ? (5 + index)
      : (isCurrentGood ? (40 + index) : (isRare ? (85 + index) : (20 + index)));
    return { cleanId, tooltip: name + ' (' + slotPos + ')', iconType, color, isCurrentGood, isRare, basePriority };
  }
  if (isCurrentGood) {
    const gIdx = Math.max(0, (goodSlot || 1) - 1);
    return {
      cleanId,
      tooltip: 'Současné zboží (' + slotPos + ')',
      iconType: ['goblet', 'locket', 'retort', 'glass'][gIdx % 4],
      color: ['#84cc16', '#22c55e', '#10b981', '#a855f7'][gIdx % 4],
      isCurrentGood: true,
      isRare: false,
      basePriority: 40 + index
    };
  }
  if (isPrevGood) {
    const gIdx = Math.max(0, (goodSlot || 1) - 1);
    return {
      cleanId,
      tooltip: 'Předchozí zboží (' + slotPos + ')',
      iconType: ['locket', 'retort', 'glass'][gIdx % 3],
      color: ['#f59e0b', '#fb923c', '#cbd5e1'][gIdx % 3],
      isCurrentGood: false,
      isRare: false,
      basePriority: 18 + index
    };
  }
  if (isTech || isRp) {
    return {
      cleanId,
      tooltip: (isRp ? 'Výzkumné body' : 'Tech. surovina') + ' (' + slotPos + ')',
      iconType: isRp ? 'flask' : 'vase',
      color: isRp ? '#38bdf8' : '#14b8a6',
      isCurrentGood: false,
      isRare: true,
      basePriority: 85 + index
    };
  }
  return {
    cleanId: cleanId || ('slot_' + (index + 1)),
    tooltip: slotPos,
    iconType: index === 0 ? 'coin' : 'good',
    color: ['#eab308', '#f59e0b', '#fb923c', '#84cc16', '#cbd5e1', '#38bdf8', '#14b8a6', '#a855f7'][index % 8],
    isCurrentGood: false,
    isRare: false,
    basePriority: 25 + index
  };
};

HOH.initManualGame = function (pirateCount, giftCount) {
  const pCount = Math.max(2, Math.min(6, Number(pirateCount) || 5));
  const gCount = Math.max(2, Math.min(10, Number(giftCount) || 7));
  const icons = ['coin', 'locket', 'retort', 'goblet', 'glass', 'flask', 'vase', 'good', 'gem', 'food'];
  const palette = ['#eab308', '#f59e0b', '#d97706', '#84cc16', '#cbd5e1', '#38bdf8', '#14b8a6', '#a855f7', '#f43f5e', '#22c55e'];
  HOH.state.gifts = Array.from({ length: gCount }, (_, i) => ({
    index: i,
    giftId: 'manual_slot_' + (i + 1),
    cleanId: 'manual_slot_' + (i + 1),
    resourceKey: '',
    tooltip: (i + 1) + '. surovina v dolní liště',
    iconType: icons[i % icons.length],
    color: palette[i % palette.length],
    isCurrentGood: false,
    isRare: false,
    basePriority: 10 + i,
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


const HOH_PLAYER_CACHE_KEY = 'pm_hoh_player_cache_v1';

try {
  const cached = JSON.parse(localStorage.getItem(HOH_PLAYER_CACHE_KEY) || 'null');
  if (cached && typeof cached === 'object') {
    if (cached.playerAge) HOH.state.playerAge = cached.playerAge;
    if (cached.athAge) HOH.state.athAge = cached.athAge;
    if (Array.isArray(cached.playerGoods) && cached.playerGoods.length >= 3) {
      HOH.state.playerGoods = cached.playerGoods;
    }
  }
} catch (_) {}

HOH.savePlayerCache = function () {
  try {
    localStorage.setItem(HOH_PLAYER_CACHE_KEY, JSON.stringify({
      playerAge: HOH.state.playerAge,
      athAge: HOH.state.athAge,
      playerGoods: HOH.state.playerGoods
    }));
  } catch (_) {}
};

HOH.clearActiveNegotiation = function () {
  if (HOH._winHideTimer) {
    clearTimeout(HOH._winHideTimer);
    HOH._winHideTimer = null;
  }
  HOH.state.gameId = '';
  HOH.state.encounterInfo = '';
  HOH.state.gifts = [];
  HOH.state.turns = [];
  HOH.state.solution = null;
  HOH.state.manualOpen = false;
  HOH.state.pirateCountLocked = false;
  HOH.state.pirateCount = HOH.prefs.defaultPirates;
  HOH.state.panelHidden = true;
  if (typeof HOH.onUpdate === 'function') HOH.onUpdate();
};

HOH.scheduleAutoHideIfWon = function () {
  if (HOH._winHideTimer) {
    clearTimeout(HOH._winHideTimer);
    HOH._winHideTimer = null;
  }
  const sol = HOH.state.solution;
  if (sol && sol.status === 'won' && HOH.state.gifts.length > 0) {
    const wonId = HOH.state.gameId;
    HOH._winHideTimer = setTimeout(() => {
      HOH._winHideTimer = null;
      if (HOH.state.gameId === wonId && HOH.state.solution && HOH.state.solution.status === 'won') {
        HOH.clearActiveNegotiation();
      }
    }, 2500);
  }
};

HOH.parseGiftEntry = function (entryBytes, index) {
  const outer = HOH.pbParseFields(entryBytes);
  let defBytes = null;
  let weight = 1.0;
  for (let i = 0; i < outer.length; i++) {
    if (outer[i].f === 1 && outer[i].wt === 2) defBytes = outer[i].v;
    if (outer[i].f === 2 && outer[i].wt === 5) weight = HOH.pbToFloat32(outer[i].v);
  }
  if (!defBytes) return null;

  const inner = HOH.pbParseFields(defBytes);
  let giftId = '';
  let dynBytes = null;
  for (let i = 0; i < inner.length; i++) {
    if (inner[i].f === 1 && inner[i].wt === 2) giftId = HOH.pbToString(inner[i].v);
    if (inner[i].f === 2 && inner[i].wt === 2) dynBytes = inner[i].v;
  }

  const playerEraIdx = HOH.getEraIndex(HOH.getEffectiveEra());
  let chosen = null;

  if (dynBytes) {
    const dynBody = HOH.pbParseFields(dynBytes).find((x) => x.f === 2 && x.wt === 2);
    const entries = dynBody ? HOH.pbParseFields(dynBody.v) : [];
    for (let a = 0; a < entries.length; a++) {
      if (entries[a].wt !== 2) continue;
      const pair = HOH.pbParseFields(entries[a].v);
      const ageFld = pair.find((x) => x.f === 1 && x.wt === 2);
      const gdAny = pair.find((x) => x.f === 2 && x.wt === 2);
      if (!gdAny) continue;
      const stepEraIdx = ageFld ? HOH.getEraIndex(HOH.pbToString(ageFld.v)) : 0;

      const gdPay = HOH.pbParseFields(gdAny.v).find((x) => x.f === 2 && x.wt === 2);
      const wrap = gdPay ? HOH.pbParseFields(gdPay.v).find((x) => x.f === 1 && x.wt === 2) : null;
      const sub = wrap ? HOH.pbParseFields(wrap.v) : [];
      const sType = sub.find((x) => x.f === 1 && x.wt === 2);
      const sBody = sub.find((x) => x.f === 2 && x.wt === 2);
      if (!sType || !sBody) continue;

      const tStr = HOH.pbToString(sType.v);
      const vf = HOH.pbParseFields(sBody.v);
      const step = { resourceKey: '', goodSlot: 0, eraOffset: 0, baseAmount: 1 };
      if (tStr.endsWith('/ResourceGiftDTO')) {
        const rk = vf.find((x) => x.f === 1 && x.wt === 2);
        const am = vf.find((x) => x.f === 2 && x.wt === 0);
        if (rk) step.resourceKey = HOH.pbToString(rk.v);
        step.baseAmount = am ? am.v : 1;
      } else if (tStr.endsWith('/GoodGiftDTO')) {
        const gs = vf.find((x) => x.f === 2 && x.wt === 0);
        const am = vf.find((x) => x.f === 3 && x.wt === 0);
        const eo = vf.find((x) => x.f === 4 && x.wt === 0);
        if (gs) step.goodSlot = gs.v;
        if (am) step.baseAmount = am.v;
        if (eo) step.eraOffset = eo.v;
      }
      if (!chosen || stepEraIdx <= playerEraIdx) chosen = step;
    }
  }

  let resourceKey = chosen ? chosen.resourceKey : '';
  const goodSlot = chosen ? chosen.goodSlot : 0;
  let eraOffset = chosen ? chosen.eraOffset : 0;
  const baseAmount = chosen ? chosen.baseAmount : 1;

  if (/Previous2/i.test(giftId) && eraOffset === 0 && goodSlot > 0) eraOffset = -2;
  else if (/Previous/i.test(giftId) && eraOffset === 0 && goodSlot > 0) eraOffset = -1;
  if (!resourceKey && goodSlot > 0) resourceKey = HOH.resolvePlayerGoodKey(eraOffset, goodSlot);

  const desc = HOH.describeGift(giftId, resourceKey, goodSlot, eraOffset, index);
  const unitCost = Math.max(1, Math.floor(baseAmount * weight + 1e-6));
  return Object.assign({ index, giftId, resourceKey, goodSlot, eraOffset, weight, unitCost }, desc);
};

HOH.parseNegotiationGame = function (bytes, reqPirateHint) {
  const fields = HOH.pbParseFields(bytes);
  let gameId = '';
  let encounterInfo = '';
  const gifts = [];
  let remainingTurns = 0;
  const rawTurns = [];

  for (let i = 0; i < fields.length; i++) {
    const fld = fields[i];
    if (fld.f === 1 && fld.wt === 2) {
      const idSub = HOH.pbParseFields(fld.v).find((x) => x.f === 1 && x.wt === 2);
      gameId = Array.from(idSub ? idSub.v : fld.v, (b) => b.toString(16).padStart(2, '0')).join('');
    } else if (fld.f === 2 && fld.wt === 2) {
      const locBody = HOH.pbParseFields(fld.v).find((x) => x.f === 2 && x.wt === 2);
      if (locBody) {
        const nums = HOH.pbParseFields(locBody.v).filter((x) => x.wt === 0).map((x) => x.v);
        if (nums.length >= 2) encounterInfo = 'Střet ' + nums.slice(1).join('/');
      }
    } else if (fld.f === 4 && fld.wt === 2) {
      const g = HOH.parseGiftEntry(fld.v, gifts.length);
      if (g) gifts.push(g);
    } else if (fld.f === 5 && fld.wt === 0) {
      remainingTurns = fld.v;
    } else if (fld.f === 6 && fld.wt === 2) {
      const tf = HOH.pbParseFields(fld.v);
      let turnIndex = 0;
      const rawSlots = [];
      for (let j = 0; j < tf.length; j++) {
        if (tf[j].f === 1 && tf[j].wt === 0) turnIndex = tf[j].v;
        else if (tf[j].f === 2 && tf[j].wt === 2) {
          const sf = HOH.pbParseFields(tf[j].v);
          let pirateIndex = 0;
          let sGiftId = '';
          let result = 0;
          for (let k = 0; k < sf.length; k++) {
            if (sf[k].f === 1 && sf[k].wt === 0) pirateIndex = sf[k].v;
            if (sf[k].f === 2 && sf[k].wt === 2) sGiftId = HOH.pbToString(sf[k].v);
            if (sf[k].f === 3 && sf[k].wt === 0) result = sf[k].v;
          }
          rawSlots.push({ pirateIndex, giftId: sGiftId, result });
        }
      }
      rawTurns.push({ turnIndex, rawSlots });
    }
  }
  if (!gifts.length) return false;

  const giftById = {};
  for (let i = 0; i < gifts.length; i++) giftById[gifts[i].giftId] = i;
  rawTurns.sort((a, b) => a.turnIndex - b.turnIndex);

  let maxP = -1;
  rawTurns.forEach((t) => t.rawSlots.forEach((s) => { if (s.pirateIndex > maxP) maxP = s.pirateIndex; }));

  let pirateCount = (HOH.state.gameId === gameId && HOH.state.pirateCountLocked)
    ? HOH.state.pirateCount
    : HOH.prefs.defaultPirates;
  if (reqPirateHint >= 2 && reqPirateHint <= 6) pirateCount = reqPirateHint;
  if (maxP + 1 >= 2) pirateCount = Math.max(maxP + 1, reqPirateHint || 0);

  const lockedAt = Array(pirateCount).fill(null);
  const turns = [];
  for (let t = 0; t < rawTurns.length; t++) {
    const slots = Array(pirateCount).fill(null);
    rawTurns[t].rawSlots.forEach((rs) => {
      if (rs.pirateIndex >= 0 && rs.pirateIndex < pirateCount) {
        const gIdx = Object.prototype.hasOwnProperty.call(giftById, rs.giftId) ? giftById[rs.giftId] : 0;
        slots[rs.pirateIndex] = { giftIdx: gIdx, giftId: rs.giftId, result: rs.result };
      }
    });
    for (let p = 0; p < pirateCount; p++) {
      if (!slots[p] && lockedAt[p]) slots[p] = { giftIdx: lockedAt[p].giftIdx, giftId: lockedAt[p].giftId, result: 0 };
      if (slots[p] && slots[p].result === 0) lockedAt[p] = { giftIdx: slots[p].giftIdx, giftId: slots[p].giftId };
    }
    turns.push({ turnIndex: rawTurns[t].turnIndex, slots });
  }

  if (HOH._winHideTimer) {
    clearTimeout(HOH._winHideTimer);
    HOH._winHideTimer = null;
  }
  if (HOH.state.gameId !== gameId) HOH.prefs.minimized = false;
  HOH.state.panelHidden = false;
  HOH.state.mode = 'auto';
  HOH.state.gameId = gameId || ('auto_' + Date.now());
  HOH.state.encounterInfo = encounterInfo;
  HOH.state.pirateCount = pirateCount;
  HOH.state.pirateCountLocked = rawTurns.length > 0 || Boolean(reqPirateHint);
  HOH.state.remainingTurns = remainingTurns;
  HOH.state.maxTurns = Math.max(3, turns.length + remainingTurns);
  HOH.state.gifts = gifts;
  HOH.state.turns = turns;
  HOH.state.lastPacketAt = new Date().toLocaleTimeString('cs-CZ');
  return true;
};

HOH.inspectOutgoingTurnReq = function (u8) {
  if (!u8 || u8.length < 16) return 0;
  let maxP = -1;
  let cnt = 0;
  HOH.pbParseFields(u8).forEach((fld) => {
    if (fld.f === 3 && fld.wt === 2) {
      cnt++;
      const pf = HOH.pbParseFields(fld.v).find((x) => x.f === 1 && x.wt === 0);
      if ((pf ? pf.v : 0) > maxP) maxP = pf ? pf.v : 0;
    }
  });
  return Math.max(cnt, maxP + 1);
};

HOH.processBinaryPacket = function (url, reqBytes, resBytes) {
  if (!resBytes || resBytes.length < 8) return;
  let updated = false;
  let metaChanged = false;
  const isNegEndpoint = /\/negotiation-game\//i.test(url || '');

  HOH.pbFindAnyPayloads(resBytes, 'HeroTreasureHuntEventStateDTO').forEach((b) => {
    if (HOH.parseAthStateDto(b)) { updated = true; metaChanged = true; }
  });
  HOH.pbFindAnyPayloads(resBytes, 'PlayerDTO').forEach((b) => {
    if (HOH.parsePlayerDto(b)) { updated = true; metaChanged = true; }
  });
  if (metaChanged) HOH.savePlayerCache();

  HOH.pbFindAnyPayloads(resBytes, 'InventoryDTO').forEach((b) => { if (HOH.parseInventoryBlock(b)) updated = true; });
  HOH.pbFindAnyPayloads(resBytes, 'InventoryUpdateDTO').forEach((b) => { if (HOH.parseInventoryBlock(b)) updated = true; });

  const neg = HOH.pbFindAnyPayloads(resBytes, 'NegotiationGameDTO');
  if (neg.length > 0) {
    const hint = reqBytes ? HOH.inspectOutgoingTurnReq(reqBytes) : 0;
    neg.forEach((b) => { if (HOH.parseNegotiationGame(b, hint)) updated = true; });
  } else if (isNegEndpoint && HOH.state.gifts.length > 0) {
    HOH.clearActiveNegotiation();
    return;
  }

  if (updated) {
    HOH.notify();
    if (neg.length > 0) HOH.scheduleAutoHideIfWon();
  }
};

function hohCloneBodyBytes(b) {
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
    const origFetch = win.fetch;
    win.fetch = async function (...args) {
      const [input, init] = args;
      const url = typeof input === 'string' ? input : ((input && input.url) || '');
      const reqBytes = /negotiation-game/i.test(url) && init ? hohCloneBodyBytes(init.body) : null;
      const res = await origFetch.apply(this, args);
      try {
        const ct = (res.headers && res.headers.get('content-type')) || '';
        if (/protobuf|octet-stream/i.test(ct) || urlRe.test(url)) {
          res.clone().arrayBuffer().then((ab) => HOH.processBinaryPacket(url, reqBytes, new Uint8Array(ab))).catch(() => {});
        }
      } catch (_) {}
      return res;
    };
  }

  if (win.XMLHttpRequest && win.XMLHttpRequest.prototype) {
    const proto = win.XMLHttpRequest.prototype;
    const origOpen = proto.open;
    const origSend = proto.send;
    proto.open = function (method, url, ...rest) {
      this.__pmHohUrl = String(url || '');
      return origOpen.call(this, method, url, ...rest);
    };
    proto.send = function (body) {
      const url = this.__pmHohUrl || '';
      const reqBytes = /negotiation-game/i.test(url) ? hohCloneBodyBytes(body) : null;
      this.addEventListener('loadend', () => {
        try {
          const ct = (this.getResponseHeader && this.getResponseHeader('content-type')) || '';
          if ((/protobuf|octet-stream/i.test(ct) || urlRe.test(url)) && this.response instanceof ArrayBuffer) {
            HOH.processBinaryPacket(url, reqBytes, new Uint8Array(this.response));
          }
        } catch (_) {}
      });
      return origSend.call(this, body);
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


HOH.renderPanel = function () {
  const root = document.getElementById('pmhoh-root');
  if (!root) return;
  const st = HOH.state;
  const sol = st.solution;

  // Mimo aktivní vyjednávání je okno 100% skryté (nic nepřekáží ve městě ani na mapě)
  if (st.gifts.length === 0 || st.panelHidden) {
    root.style.display = 'none';
    root.innerHTML = '';
    return;
  }

  root.style.display = '';
  const isCompact = Boolean(HOH.prefs.minimized);
  root.className = HOH.resolveThemeClass() + (isCompact ? ' pmh-compact' : '');
  root.style.setProperty('--cols', String(st.pirateCount || 5));

  const roundNow = Math.min(st.maxTurns, st.turns.length + 1);
  const probStr = sol && sol.winProb !== null ? (Math.round(sol.winProb) + '%') : '—';
  const hdrRight = (sol && sol.status === 'won') ? 'Vyřešeno 100%' : `Šance: ${probStr} - Kolo ${roundNow}/${st.maxTurns}`;

  if (isCompact) {
    const lbl = `Tabulka Vyjednávání • ${hdrRight}`;
    root.innerHTML =
      `<div class="pmh-hdr"><div style="display:flex;align-items:center;gap:7px">${HOH_ICON_3D_SVG}<b>${lbl}</b></div>` +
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
    const stkLbl = stk !== null ? HOH.formatStock(stk) : ('-' + HOH.formatStock(g.unitCost));
    return `<div class="pmh-gi${sav}${dead}" draggable="true" data-gidx="${gIdx}" title="${g.tooltip} • Cena tahu: ${g.unitCost.toLocaleString('cs-CZ')} (klik = šetřit, přetažení = pořadí)"><span class="pmh-gn">${gIdx + 1}.</span><span class="pmh-gc" data-cap="${gIdx}" title="Max kusů v 1 tahu">${cap === null ? '∞' : ('≤' + cap)}</span>${HOH.renderGiftSvg(g.iconType, g.color, 28)}<span class="pmh-gs">${stkLbl}</span></div>`;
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
    return `<div class="pmh-cell" title="${g.tooltip}"><div style="display:flex;align-items:center;gap:6px">${HOH.renderGiftSvg(g.iconType, g.color, 34)}<span class="${pillCls}">${isOk ? '✓' : (gIdx + 1) + '.'}</span></div><div>${dots}</div><div style="font-weight:700;font-size:10.5px">${isOk ? 'Hotovo' : g.unitCost.toLocaleString('cs-CZ')}</div></div>`;
  }).join('');

  let extra = '';
  if (st.settingsOpen) {
    const pBtns = [3, 4, 5, 6].map((c) => `<button class="pmh-b" data-act="set-p" data-val="${c}"${st.pirateCount === c ? ' style="background:#b45309;color:#fff"' : ''}>${c}</button>`).join(' ');
    extra += `<div class="pmh-set" style="font-size:11px"><span>Postav před 1. tahem: ${pBtns}</span><span><button class="pmh-b" data-act="rst">Výchozí pořadí</button> <button class="pmh-b" data-act="t-man">Ruční zadání</button></span></div>`;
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
    `<div style="display:flex;gap:4px"><button class="pmh-b" data-act="theme" title="Motiv Auto / Den / Noc">${thLbl}</button><button class="pmh-b" data-act="set" title="Nastavení">⚙</button><button class="pmh-b" data-act="min" title="Sbalit na lištu">▲</button><button class="pmh-b" data-act="hide" title="Schovat okno (Alt+H)">✖</button></div></div>` +
    `<div class="pmh-opts"><label class="pmh-chk"><input type="checkbox" data-chk="curr"${HOH.prefs.saveCurrentGoods ? ' checked' : ''}/> Šetřit současné zboží?</label><label class="pmh-chk"><input type="checkbox" data-chk="rare"${HOH.prefs.saveRare ? ' checked' : ''}/> Šetřit vzácné (výzkum / tech.)?</label><span style="color:#fbbf24">${hdrRight}</span></div>` +
    extra +
    `<div class="pmh-sb"><span style="font-size:11px;color:var(--m);white-space:nowrap">Ø Množství</span>${stockItems}</div>` +
    `<div class="pmh-hint">Číslo <b>1. až ${k}.</b> i žlutá tečka ukazují pozici ikony v dolní liště hry zleva • Přetažením ikon výše změníš pořadí • <b>Alt+H</b> skryje/zobrazí</div>` +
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
      }
      else if (a === 'set') { st.settingsOpen = !st.settingsOpen; HOH.renderPanel(); }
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
      HOH.initManualGame(HOH.prefs.defaultPirates, 7);
    }
  });
}

if (document.body) HOH.mountPanel();
else window.addEventListener('DOMContentLoaded', () => HOH.mountPanel(), { once: true });
setInterval(() => HOH.hookAllFrames(), 2500);
})();
