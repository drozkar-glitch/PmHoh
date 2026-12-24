// STAVITEL_JS_APP: PmHoh
// STAVITEL_JS_OUT: pm-hoh.js

const HOH_STORAGE_KEY = 'pm_hoh_prefs_v1';

const HOH_RESOURCE_NAMES = {
  'resource.coins': { short: 'Mince', detail: 'Mince', color: '#eab308' },
  'resource.food': { short: 'Jídlo', detail: 'Jídlo', color: '#84cc16' },
  'resource.research_points': { short: 'Výzkum', detail: 'Výzkumné body', color: '#38bdf8', defaultSave: true },
  'resource.gems': { short: 'Drahokamy', detail: 'Drahokamy', color: '#a855f7', defaultSave: true },
  'resource.petroglyph': { short: 'Petroglyf', detail: 'Tech. surovina', color: '#14b8a6' },
  'resource.minoan_frescoes': { short: 'Fresky', detail: 'Tech. surovina', color: '#14b8a6' },
  'resource.greek_lyre': { short: 'Lyra', detail: 'Tech. surovina', color: '#14b8a6' },
  'resource.etruscan_bronze_mirror': { short: 'Zrcadlo', detail: 'Tech. surovina', color: '#14b8a6' },
  'resource.roman_cameo_ring': { short: 'Kamej', detail: 'Tech. surovina', color: '#14b8a6' },
  'resource.byzantine_ewer': { short: 'Džbán', detail: 'Tech. surovina', color: '#14b8a6' },
  'resource.frankish_fibula': { short: 'Spona', detail: 'Tech. surovina', color: '#14b8a6' },
  'resource.medieval_tapestry': { short: 'Tapiserie', detail: 'Tech. surovina', color: '#14b8a6' },
  'resource.iberian_torc_necklace': { short: 'Náhrdelník', detail: 'Tech. surovina', color: '#14b8a6' },
  'resource.arabesque_wood_carving': { short: 'Řezba', detail: 'Tech. surovina', color: '#14b8a6' },
  'resource.cloisonne_enamel': { short: 'Smalt', detail: 'Smaltovaná váza', color: '#14b8a6' },
  'resource.illuminated_locket': { short: 'Medailon', detail: 'Zboží', color: '#f59e0b' },
  'resource.retort': { short: 'Křivule', detail: 'Zboží (kotlík)', color: '#fb923c' }
};

function hohLoadPrefs() {
  const defaults = {
    theme: 'auto',
    pos: { top: 14, left: null },
    minimized: false,
    defaultPirates: 5,
    savedKeys: {
      'resource.research_points': true,
      'ResearchPoints': true
    },
    maxCaps: {}
  };
  try {
    const raw = localStorage.getItem(HOH_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return {
      theme: ['auto', 'light', 'dark'].includes(parsed.theme) ? parsed.theme : 'auto',
      pos: parsed.pos && typeof parsed.pos === 'object' ? parsed.pos : defaults.pos,
      minimized: Boolean(parsed.minimized),
      defaultPirates: [3, 4, 5, 6].includes(parsed.defaultPirates) ? parsed.defaultPirates : 5,
      savedKeys: Object.assign({}, defaults.savedKeys, parsed.savedKeys || {}),
      maxCaps: Object.assign({}, parsed.maxCaps || {})
    };
  } catch (_) {
    return defaults;
  }
}

const HOH = {
  version: '1.0.0',
  prefs: hohLoadPrefs(),
  state: {
    mode: 'auto', // 'auto' | 'manual'
    gameId: '',
    encounterInfo: '',
    pirateCount: 5,
    pirateCountLocked: false,
    remainingTurns: 3,
    gifts: [],
    turns: [],
    inventory: {},
    manualDraft: [0, 1, 2, 3, 4],
    manualResults: [2, 2, 2, 2, 2],
    manualOpen: false,
    lastPacketAt: '',
    solution: null
  },
  onUpdate: null
};

HOH.state.pirateCount = HOH.prefs.defaultPirates;

HOH.savePrefs = function () {
  try {
    localStorage.setItem(HOH_STORAGE_KEY, JSON.stringify(HOH.prefs));
  } catch (_) {}
};

HOH.notify = function () {
  if (typeof HOH.solveNegotiation === 'function') {
    HOH.state.solution = HOH.solveNegotiation();
  }
  if (typeof HOH.onUpdate === 'function') {
    HOH.onUpdate();
  }
};

HOH.getGiftPrefKey = function (gift) {
  if (!gift) return '';
  if (gift.resourceKey && gift.resourceKey !== 'resource.food') return gift.resourceKey;
  return gift.cleanId || gift.giftId || ('slot_' + gift.index);
};

HOH.isGiftSaved = function (gift) {
  const k = HOH.getGiftPrefKey(gift);
  if (Object.prototype.hasOwnProperty.call(HOH.prefs.savedKeys, k)) {
    return Boolean(HOH.prefs.savedKeys[k]);
  }
  if (gift && gift.defaultSave) return true;
  return false;
};

HOH.toggleGiftSaved = function (gift) {
  const k = HOH.getGiftPrefKey(gift);
  if (!k) return;
  HOH.prefs.savedKeys[k] = !HOH.isGiftSaved(gift);
  HOH.savePrefs();
  HOH.notify();
};

HOH.getManualCap = function (gift) {
  const k = HOH.getGiftPrefKey(gift);
  const v = HOH.prefs.maxCaps[k];
  return typeof v === 'number' && v >= 0 ? v : null;
};

HOH.cycleGiftCap = function (gift) {
  const k = HOH.getGiftPrefKey(gift);
  if (!k) return;
  const order = [null, 1, 2, 3, 0];
  const cur = HOH.getManualCap(gift);
  const idx = order.indexOf(cur);
  const next = order[(idx + 1) % order.length];
  if (next === null) {
    delete HOH.prefs.maxCaps[k];
  } else {
    HOH.prefs.maxCaps[k] = next;
  }
  HOH.savePrefs();
  HOH.notify();
};

HOH.getKnownStock = function (gift) {
  if (!gift || !gift.resourceKey) return null;
  if (Object.prototype.hasOwnProperty.call(HOH.state.inventory, gift.resourceKey)) {
    return HOH.state.inventory[gift.resourceKey];
  }
  return null;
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

HOH.describeGift = function (giftId, resourceKey, goodSlot, index) {
  const cleanId = String(giftId || '').replace(/^negotiation_game_gifts\.NegotiationGift_(ATH_)?/i, '');
  const slotNum = index + 1;

  if (resourceKey && HOH_RESOURCE_NAMES[resourceKey] && !/Good_\d+/i.test(cleanId)) {
    const info = HOH_RESOURCE_NAMES[resourceKey];
    return {
      cleanId,
      short: info.short,
      detail: info.detail,
      color: info.color,
      priority: info.defaultSave ? 90 : (resourceKey === 'resource.coins' || resourceKey === 'resource.food' ? 10 : 50),
      defaultSave: Boolean(info.defaultSave)
    };
  }

  if (/Coins/i.test(cleanId)) {
    return { cleanId, short: 'Mince', detail: 'Mince', color: '#eab308', priority: 10, defaultSave: false };
  }
  if (/Food/i.test(cleanId)) {
    return { cleanId, short: 'Jídlo', detail: 'Zásoby jídla', color: '#84cc16', priority: 12, defaultSave: false };
  }
  if (/ResearchPoints/i.test(cleanId)) {
    return { cleanId, short: 'Výzkum', detail: 'Výzkumné body', color: '#38bdf8', priority: 95, defaultSave: true };
  }

  const goodMatch = cleanId.match(/Good_(\d+)_(Current|Previous\d*)/i);
  if (goodMatch) {
    const gNum = goodMatch[1];
    const eraRaw = goodMatch[2].toLowerCase();
    const eraLabel = eraRaw === 'current' ? 'akt.' : (eraRaw === 'previous' ? 'předch.' : '-2 doby');
    const colors = { '1': '#f59e0b', '2': '#fb923c', '3': '#c084fc', '4': '#f472b6' };
    return {
      cleanId,
      short: 'Zboží ' + gNum + ' (' + eraLabel + ')',
      detail: 'Zboží ' + gNum + ' • ' + (eraRaw === 'current' ? 'aktuální doba' : 'předchozí doba'),
      color: colors[gNum] || '#f59e0b',
      priority: eraRaw === 'current' ? 30 + Number(gNum) : 20 + Number(gNum),
      defaultSave: false
    };
  }

  const techMatch = cleanId.match(/TechMaterial_T(\d+)_(Current|Previous\d*)/i);
  if (techMatch) {
    const tNum = techMatch[1];
    const known = resourceKey && HOH_RESOURCE_NAMES[resourceKey] ? HOH_RESOURCE_NAMES[resourceKey].short : ('Tech T' + tNum);
    return {
      cleanId,
      short: known,
      detail: 'Tech. surovina T' + tNum,
      color: '#14b8a6',
      priority: 65 + Number(tNum),
      defaultSave: false
    };
  }

  if (resourceKey) {
    const nice = resourceKey.replace(/^resource\./, '').replace(/_/g, ' ');
    return {
      cleanId,
      short: nice.slice(0, 14),
      detail: nice,
      color: '#60a5fa',
      priority: 45,
      defaultSave: false
    };
  }

  const fallback = cleanId ? cleanId.replace(/_/g, ' ').slice(0, 14) : ('Surovina ' + slotNum);
  return {
    cleanId: cleanId || ('manual_' + slotNum),
    short: fallback,
    detail: cleanId || ('Slot #' + slotNum),
    color: ['#eab308', '#f59e0b', '#fb923c', '#22c55e', '#38bdf8', '#a855f7', '#14b8a6', '#f43f5e'][index % 8],
    priority: 30 + index,
    defaultSave: false
  };
};

HOH.initManualGame = function (pirateCount, giftCount) {
  const pCount = Math.max(2, Math.min(6, Number(pirateCount) || 5));
  const gCount = Math.max(2, Math.min(10, Number(giftCount) || 7));
  const palette = ['#eab308', '#f59e0b', '#fb923c', '#22c55e', '#60a5fa', '#38bdf8', '#14b8a6', '#a855f7', '#f43f5e', '#94a3b8'];
  const gifts = [];
  for (let i = 0; i < gCount; i++) {
    gifts.push({
      index: i,
      giftId: 'manual_slot_' + (i + 1),
      cleanId: 'manual_slot_' + (i + 1),
      resourceKey: '',
      short: 'Surovina #' + (i + 1),
      detail: (i + 1) + '. pozice v dolní liště',
      color: palette[i % palette.length],
      priority: 20 + i,
      unitCost: 1,
      defaultSave: false
    });
  }
  HOH.state.mode = 'manual';
  HOH.state.gameId = 'manual';
  HOH.state.encounterInfo = 'Ruční zadání';
  HOH.state.pirateCount = pCount;
  HOH.state.pirateCountLocked = false;
  HOH.state.remainingTurns = 3;
  HOH.state.gifts = gifts;
  HOH.state.turns = [];
  HOH.state.manualDraft = Array.from({ length: pCount }, (_, idx) => idx % gCount);
  HOH.state.manualResults = Array(pCount).fill(2);
  HOH.notify();
};

globalThis.__PM_HOH__ = HOH;
