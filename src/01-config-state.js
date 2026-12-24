// STAVITEL_JS_APP: PmHoh
// STAVITEL_JS_OUT: pm-hoh.js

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
