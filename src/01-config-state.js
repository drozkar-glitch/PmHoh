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
