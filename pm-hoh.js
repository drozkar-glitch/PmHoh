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


const hohTextDecoder = new TextDecoder('utf-8', { fatal: true });

HOH.pbReadVarint = function (u8, pos) {
  let val = 0n;
  let shift = 0n;
  let p = pos;
  while (p < u8.length) {
    const b = u8[p++];
    val |= BigInt(b & 0x7f) << shift;
    if ((b & 0x80) === 0) {
      const signed = BigInt.asIntN(64, val);
      const num = (signed >= -9007199254740991n && signed <= 9007199254740991n)
        ? Number(signed)
        : Number(val & 0xffffffffn);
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
    const tagRes = HOH.pbReadVarint(u8, pos);
    if (!tagRes || tagRes.val <= 0) break;
    pos = tagRes.pos;
    const fieldNo = Math.floor(tagRes.val / 8);
    const wireType = tagRes.val & 7;
    if (fieldNo <= 0) break;

    if (wireType === 0) {
      const vRes = HOH.pbReadVarint(u8, pos);
      if (!vRes) break;
      pos = vRes.pos;
      fields.push({ f: fieldNo, wt: 0, v: vRes.val });
    } else if (wireType === 1) {
      if (pos + 8 > u8.length) break;
      fields.push({ f: fieldNo, wt: 1, v: u8.subarray(pos, pos + 8) });
      pos += 8;
    } else if (wireType === 2) {
      const lRes = HOH.pbReadVarint(u8, pos);
      if (!lRes || lRes.val < 0 || lRes.pos + lRes.val > u8.length) break;
      pos = lRes.pos;
      fields.push({ f: fieldNo, wt: 2, v: u8.subarray(pos, pos + lRes.val) });
      pos += lRes.val;
    } else if (wireType === 5) {
      if (pos + 4 > u8.length) break;
      fields.push({ f: fieldNo, wt: 5, v: u8.subarray(pos, pos + 4) });
      pos += 4;
    } else {
      break;
    }
  }
  return fields;
};

HOH.pbToString = function (u8) {
  if (!(u8 instanceof Uint8Array)) return '';
  try {
    return hohTextDecoder.decode(u8);
  } catch (_) {
    return '';
  }
};

HOH.pbToFloat32 = function (u8) {
  if (!(u8 instanceof Uint8Array) || u8.byteLength < 4) return 1.0;
  const dv = new DataView(u8.buffer, u8.byteOffset, 4);
  return dv.getFloat32(0, true);
};

HOH.bytesIncludeAscii = function (u8, ascii) {
  if (!u8 || u8.length < ascii.length) return false;
  const first = ascii.charCodeAt(0);
  const max = u8.length - ascii.length;
  for (let i = 0; i <= max; i++) {
    if (u8[i] !== first) continue;
    let ok = true;
    for (let j = 1; j < ascii.length; j++) {
      if (u8[i + j] !== ascii.charCodeAt(j)) {
        ok = false;
        break;
      }
    }
    if (ok) return true;
  }
  return false;
};

HOH.pbExtractAny = function (u8, out, depth) {
  const list = out || [];
  const d = depth || 0;
  if (d > 6 || !u8 || u8.length < 16) return list;

  const fields = HOH.pbParseFields(u8);
  if (fields.length === 2 && fields[0].f === 1 && fields[0].wt === 2 && fields[1].f === 2 && fields[1].wt === 2) {
    const typeUrl = HOH.pbToString(fields[0].v);
    if (typeUrl.indexOf('type.googleapis.com/') === 0) {
      list.push({ typeUrl, bytes: fields[1].v });
      if (typeUrl.endsWith('/RootContextDTO')) {
        HOH.pbExtractAny(fields[1].v, list, d + 1);
      }
      return list;
    }
  }

  for (let i = 0; i < fields.length; i++) {
    const fld = fields[i];
    if (fld.wt === 2 && fld.v.length >= 20 && HOH.bytesIncludeAscii(fld.v, 'type.googleapis.com/')) {
      HOH.pbExtractAny(fld.v, list, d + 1);
    }
  }
  return list;
};

HOH.parseInventoryUpdate = function (bytes) {
  const fields = HOH.pbParseFields(bytes);
  let changed = false;
  for (let i = 0; i < fields.length; i++) {
    if (fields[i].f !== 1 || fields[i].wt !== 2) continue;
    const itemFields = HOH.pbParseFields(fields[i].v);
    let amount = 0;
    let resKey = '';
    for (let j = 0; j < itemFields.length; j++) {
      if (itemFields[j].f === 2 && itemFields[j].wt === 0) amount = itemFields[j].v;
      if (itemFields[j].f === 4 && itemFields[j].wt === 2) resKey = HOH.pbToString(itemFields[j].v);
    }
    if (resKey) {
      HOH.state.inventory[resKey] = amount;
      changed = true;
    }
  }
  return changed;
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
  let dynAnyBytes = null;
  for (let i = 0; i < inner.length; i++) {
    if (inner[i].f === 1 && inner[i].wt === 2) giftId = HOH.pbToString(inner[i].v);
    if (inner[i].f === 2 && inner[i].wt === 2) dynAnyBytes = inner[i].v;
  }

  let resourceKey = '';
  let goodSlot = 0;
  let lastBaseAmount = 1;

  if (dynAnyBytes) {
    const dynAny = HOH.pbParseFields(dynAnyBytes);
    const dynBody = dynAny.find((x) => x.f === 2 && x.wt === 2);
    if (dynBody) {
      const ageEntries = HOH.pbParseFields(dynBody.v);
      for (let a = 0; a < ageEntries.length; a++) {
        if (ageEntries[a].wt !== 2) continue;
        const agePair = HOH.pbParseFields(ageEntries[a].v);
        const giftDefAny = agePair.find((x) => x.f === 2 && x.wt === 2);
        if (!giftDefAny) continue;
        const gdFields = HOH.pbParseFields(giftDefAny.v);
        const gdPayload = gdFields.find((x) => x.f === 2 && x.wt === 2);
        if (!gdPayload) continue;
        const subAnyWrap = HOH.pbParseFields(gdPayload.v).find((x) => x.f === 1 && x.wt === 2);
        if (!subAnyWrap) continue;
        const subAny = HOH.pbParseFields(subAnyWrap.v);
        const subType = subAny.find((x) => x.f === 1 && x.wt === 2);
        const subBody = subAny.find((x) => x.f === 2 && x.wt === 2);
        if (!subType || !subBody) continue;
        const tStr = HOH.pbToString(subType.v);
        const valFields = HOH.pbParseFields(subBody.v);
        if (tStr.endsWith('/ResourceGiftDTO')) {
          const rk = valFields.find((x) => x.f === 1 && x.wt === 2);
          const am = valFields.find((x) => x.f === 2 && x.wt === 0);
          if (rk) resourceKey = HOH.pbToString(rk.v);
          lastBaseAmount = am ? am.v : 1;
        } else if (tStr.endsWith('/GoodGiftDTO')) {
          const gs = valFields.find((x) => x.f === 2 && x.wt === 0);
          const am = valFields.find((x) => x.f === 3 && x.wt === 0);
          if (gs) goodSlot = gs.v;
          if (am) lastBaseAmount = am.v;
        }
      }
    }
  }

  const desc = HOH.describeGift(giftId, resourceKey, goodSlot, index);
  const isSingleUnit = /ResearchPoints|TechMaterial/i.test(giftId) || lastBaseAmount === 1;

  return {
    index,
    giftId,
    cleanId: desc.cleanId,
    resourceKey: /Good_\d+/i.test(desc.cleanId) && resourceKey === 'resource.food' ? '' : resourceKey,
    short: desc.short,
    detail: desc.detail,
    color: desc.color,
    priority: desc.priority,
    defaultSave: desc.defaultSave,
    weight,
    unitCost: isSingleUnit ? 1 : Math.max(1, Math.floor(lastBaseAmount * weight))
  };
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
      const rawUuid = idSub ? idSub.v : fld.v;
      gameId = Array.from(rawUuid, (b) => b.toString(16).padStart(2, '0')).join('');
    } else if (fld.f === 2 && fld.wt === 2) {
      const locAny = HOH.pbParseFields(fld.v);
      const locBody = locAny.find((x) => x.f === 2 && x.wt === 2);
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
      const tFields = HOH.pbParseFields(fld.v);
      let turnIndex = 0;
      const rawSlots = [];
      for (let j = 0; j < tFields.length; j++) {
        if (tFields[j].f === 1 && tFields[j].wt === 0) {
          turnIndex = tFields[j].v;
        } else if (tFields[j].f === 2 && tFields[j].wt === 2) {
          const sFields = HOH.pbParseFields(tFields[j].v);
          let pirateIndex = 0;
          let sGiftId = '';
          let result = 0; // Protobuf3: vynechané pole = 0 = ZELENÁ!
          for (let k = 0; k < sFields.length; k++) {
            if (sFields[k].f === 1 && sFields[k].wt === 0) pirateIndex = sFields[k].v;
            if (sFields[k].f === 2 && sFields[k].wt === 2) sGiftId = HOH.pbToString(sFields[k].v);
            if (sFields[k].f === 3 && sFields[k].wt === 0) result = sFields[k].v;
          }
          rawSlots.push({ pirateIndex, giftId: sGiftId, result });
        }
      }
      rawTurns.push({ turnIndex, rawSlots });
    }
  }

  if (!gifts.length) return false;

  const giftById = {};
  for (let i = 0; i < gifts.length; i++) {
    giftById[gifts[i].giftId] = i;
  }

  rawTurns.sort((a, b) => a.turnIndex - b.turnIndex);

  let maxPirateIdx = -1;
  for (let t = 0; t < rawTurns.length; t++) {
    for (let s = 0; s < rawTurns[t].rawSlots.length; s++) {
      if (rawTurns[t].rawSlots[s].pirateIndex > maxPirateIdx) {
        maxPirateIdx = rawTurns[t].rawSlots[s].pirateIndex;
      }
    }
  }

  let pirateCount = HOH.state.gameId === gameId && HOH.state.pirateCountLocked
    ? HOH.state.pirateCount
    : HOH.prefs.defaultPirates;

  if (reqPirateHint && reqPirateHint >= 2 && reqPirateHint <= 6) {
    pirateCount = reqPirateHint;
  }
  if (maxPirateIdx + 1 >= 2) {
    pirateCount = Math.max(maxPirateIdx + 1, reqPirateHint || 0);
  }

  const lockedAt = Array(pirateCount).fill(null);
  const turns = [];

  for (let t = 0; t < rawTurns.length; t++) {
    const slots = Array(pirateCount).fill(null);
    const rs = rawTurns[t].rawSlots;
    for (let s = 0; s < rs.length; s++) {
      const pIdx = rs[s].pirateIndex;
      if (pIdx >= 0 && pIdx < pirateCount) {
        const gIdx = Object.prototype.hasOwnProperty.call(giftById, rs[s].giftId)
          ? giftById[rs[s].giftId]
          : 0;
        slots[pIdx] = { giftIdx: gIdx, giftId: rs[s].giftId, result: rs[s].result };
      }
    }
    for (let p = 0; p < pirateCount; p++) {
      if (!slots[p] && lockedAt[p]) {
        slots[p] = { giftIdx: lockedAt[p].giftIdx, giftId: lockedAt[p].giftId, result: 0 };
      }
      if (slots[p] && slots[p].result === 0) {
        lockedAt[p] = { giftIdx: slots[p].giftIdx, giftId: slots[p].giftId };
      }
    }
    turns.push({ turnIndex: rawTurns[t].turnIndex, slots });
  }

  HOH.state.mode = 'auto';
  HOH.state.gameId = gameId || ('auto_' + Date.now());
  HOH.state.encounterInfo = encounterInfo;
  HOH.state.pirateCount = pirateCount;
  HOH.state.pirateCountLocked = rawTurns.length > 0 || Boolean(reqPirateHint);
  HOH.state.remainingTurns = remainingTurns;
  HOH.state.gifts = gifts;
  HOH.state.turns = turns;
  HOH.state.lastPacketAt = new Date().toLocaleTimeString('cs-CZ');
  return true;
};

HOH.inspectOutgoingTurnReq = function (u8) {
  if (!u8 || u8.length < 16) return 0;
  const fields = HOH.pbParseFields(u8);
  let maxPirate = -1;
  let count = 0;
  for (let i = 0; i < fields.length; i++) {
    if (fields[i].f === 3 && fields[i].wt === 2) {
      count++;
      const sub = HOH.pbParseFields(fields[i].v);
      const pField = sub.find((x) => x.f === 1 && x.wt === 0);
      const pIdx = pField ? pField.v : 0;
      if (pIdx > maxPirate) maxPirate = pIdx;
    }
  }
  return Math.max(count, maxPirate + 1);
};

HOH.processBinaryPacket = function (url, reqBytes, resBytes) {
  if (!resBytes || resBytes.length < 16) return;
  const isNegUrl = /negotiation-game/i.test(url || '');
  const hasNegDto = isNegUrl || HOH.bytesIncludeAscii(resBytes, 'NegotiationGameDTO');
  const hasInvDto = HOH.bytesIncludeAscii(resBytes, 'InventoryUpdateDTO');
  if (!hasNegDto && !hasInvDto) return;

  const anyBlocks = HOH.pbExtractAny(resBytes);
  let updated = false;
  const reqHint = isNegUrl && reqBytes ? HOH.inspectOutgoingTurnReq(reqBytes) : 0;

  for (let i = 0; i < anyBlocks.length; i++) {
    const blk = anyBlocks[i];
    if (blk.typeUrl.endsWith('/InventoryUpdateDTO')) {
      if (HOH.parseInventoryUpdate(blk.bytes)) updated = true;
    }
  }
  for (let i = 0; i < anyBlocks.length; i++) {
    const blk = anyBlocks[i];
    if (blk.typeUrl.endsWith('/NegotiationGameDTO')) {
      if (HOH.parseNegotiationGame(blk.bytes, reqHint)) updated = true;
    }
  }

  if (updated) {
    HOH.notify();
  }
};

HOH.hookNetworkInContext = function (win) {
  if (!win || win.__pmHohNetHooked) return;
  win.__pmHohNetHooked = true;

  if (typeof win.fetch === 'function') {
    const origFetch = win.fetch;
    win.fetch = async function (...args) {
      const [input, init] = args;
      const url = typeof input === 'string' ? input : ((input && input.url) || '');
      let reqBytes = null;
      if (/negotiation-game/i.test(url)) {
        try {
          const b = init && init.body;
          if (b instanceof ArrayBuffer) reqBytes = new Uint8Array(b.slice(0));
          else if (ArrayBuffer.isView(b)) reqBytes = new Uint8Array(b.buffer, b.byteOffset, b.byteLength).slice();
        } catch (_) {}
      }

      const res = await origFetch.apply(this, args);
      try {
        const ct = (res.headers && res.headers.get('content-type')) || '';
        if (/protobuf|octet-stream/i.test(ct) || /negotiation-game/i.test(url)) {
          res.clone().arrayBuffer().then((ab) => {
            HOH.processBinaryPacket(url, reqBytes, new Uint8Array(ab));
          }).catch(() => {});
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
      let reqBytes = null;
      if (/negotiation-game/i.test(url)) {
        try {
          if (body instanceof ArrayBuffer) reqBytes = new Uint8Array(body.slice(0));
          else if (ArrayBuffer.isView(body)) reqBytes = new Uint8Array(body.buffer, body.byteOffset, body.byteLength).slice();
        } catch (_) {}
      }
      this.addEventListener('loadend', () => {
        try {
          const ct = (this.getResponseHeader && this.getResponseHeader('content-type')) || '';
          if (!/protobuf|octet-stream/i.test(ct) && !/negotiation-game/i.test(url)) return;
          if (this.response instanceof ArrayBuffer) {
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
    try {
      if (frames[i].contentWindow) HOH.hookNetworkInContext(frames[i].contentWindow);
    } catch (_) {}
  }
};

HOH.hookAllFrames();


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

  let unsolvedWantedMask = 0;
  for (let i = 0; i < n; i++) {
    if ((solvedMask & (1 << i)) === 0) {
      unsolvedWantedMask |= (1 << secret[i]);
    }
  }

  let code = 0;
  for (let i = 0; i < n; i++) {
    let r = res[i];
    if (r === -1) {
      r = (unsolvedWantedMask & (1 << guess[i])) !== 0 ? 1 : 2;
    }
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
    if (lockedGift[i] >= 0) continue;
    if (savedFlags[move[i]]) cnt++;
  }
  return cnt;
};

HOH.buildFirstTurnMove = function (gifts, n, caps, savedFlags) {
  const k = gifts.length;
  const order = gifts
    .map((g, idx) => ({ idx, saved: savedFlags[idx], cap: caps[idx], prio: g.priority }))
    .sort((a, b) => {
      if (a.saved !== b.saved) return a.saved ? 1 : -1;
      return a.prio - b.prio;
    });

  const used = new Array(k).fill(0);
  const move = new Array(n).fill(0);
  let filled = 0;

  // 1. průchod: otestovat co nejvíce RŮZNÝCH nešetřených surovin
  for (let i = 0; i < order.length && filled < n; i++) {
    const gIdx = order[i].idx;
    if (!order[i].saved && caps[gIdx] > used[gIdx]) {
      move[filled++] = gIdx;
      used[gIdx]++;
    }
  }
  // 2. průchod: pokud je nešetřených méně než pirátů, zopakovat běžné nešetřené suroviny
  let guard = 0;
  while (filled < n && guard < 30) {
    guard++;
    let added = false;
    for (let i = 0; i < order.length && filled < n; i++) {
      const gIdx = order[i].idx;
      if (!order[i].saved && caps[gIdx] > used[gIdx]) {
        move[filled++] = gIdx;
        used[gIdx]++;
        added = true;
      }
    }
    if (!added) break;
  }
  // 3. průchod: teprve když jinak sloty zaplnit nelze, použít šetřené s dostupným limitem
  for (let i = 0; i < order.length && filled < n; i++) {
    const gIdx = order[i].idx;
    while (filled < n && caps[gIdx] > used[gIdx]) {
      move[filled++] = gIdx;
      used[gIdx]++;
    }
  }
  while (filled < n) {
    move[filled++] = 0;
  }
  return move;
};

HOH.solveNegotiation = function () {
  const gifts = HOH.state.gifts;
  const turns = HOH.state.turns;
  const n = HOH.state.pirateCount;
  const k = gifts.length;

  if (!k || n < 2) {
    return null;
  }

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

  const allSolved = lockedGift.every((g) => g >= 0);
  if (allSolved && turns.length > 0) {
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

  // Před 1. tahem: okamžitý analytický výpočet bez prodlevy
  if (turns.length === 0) {
    const firstMove = HOH.buildFirstTurnMove(gifts, n, caps, savedFlags);
    const testedDistinct = new Set(firstMove).size;
    return {
      status: 'ready_first',
      move: firstMove,
      winProb: null,
      testedDistinct,
      remainingCount: totalSpace,
      totalSpace,
      lockedGift,
      certainAt: new Array(n).fill(false),
      deadGifts,
      yellowGifts,
      stockWarning: !HOH.isMoveWithinCaps(firstMove, lockedGift, caps, n)
    };
  }

  // Sestavení ořezaných domén pro jednotlivé piráty
  const domains = new Array(n);
  let domainProduct = 1;
  for (let i = 0; i < n; i++) {
    if (lockedGift[i] >= 0) {
      domains[i] = [lockedGift[i]];
    } else {
      const dom = [];
      for (let g = 0; g < k; g++) {
        if (!deadGifts.has(g) && !forbiddenAt[i].has(g)) {
          dom.push(g);
        }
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
  function enumSecrets(idx) {
    if (idx === n) {
      if (HOH.matchesAllTurns(cur, turns, n)) {
        possibleSecrets.push(cur.slice());
      }
      return;
    }
    const dom = domains[idx];
    for (let d = 0; d < dom.length; d++) {
      cur[idx] = dom[d];
      enumSecrets(idx + 1);
    }
  }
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

  // Zjištění 100% jistých pozic napříč všemi zbývajícími kombinacemi
  const certainAt = new Array(n).fill(true);
  for (let i = 0; i < n; i++) {
    const firstVal = possibleSecrets[0][i];
    for (let s = 1; s < possibleSecrets.length; s++) {
      if (possibleSecrets[s][i] !== firstVal) {
        certainAt[i] = false;
        break;
      }
    }
  }

  const remTurns = HOH.state.remainingTurns;
  const effTurns = remTurns > 0 ? remTurns : 1;
  const secretKeySet = new Set(possibleSecrets.map((s) => s.join(',')));

  // Kandidátní tahy: všechny zbývající tajné kombinace + případné rozřazovací tahy
  const candidateMoves = [];
  const seenMoves = new Set();

  function addCandidate(m) {
    const key = m.join(',');
    if (!seenMoves.has(key)) {
      seenMoves.add(key);
      candidateMoves.push(m);
    }
  }

  for (let s = 0; s < possibleSecrets.length; s++) {
    addCandidate(possibleSecrets[s]);
  }

  if (effTurns >= 2 && possibleSecrets.length > 1) {
    const activeGifts = [];
    for (let g = 0; g < k; g++) {
      if (!deadGifts.has(g)) activeGifts.push(g);
    }
    const openCount = lockedGift.filter((g) => g < 0).length;
    const probeSpace = Math.pow(activeGifts.length, openCount);

    if (probeSpace <= 2400 && activeGifts.length > 0) {
      const pCur = new Array(n);
      const genProbes = (idx) => {
        if (idx === n) {
          addCandidate(pCur.slice());
          return;
        }
        if (lockedGift[idx] >= 0) {
          pCur[idx] = lockedGift[idx];
          genProbes(idx + 1);
        } else {
          for (let a = 0; a < activeGifts.length; a++) {
            pCur[idx] = activeGifts[a];
            genProbes(idx + 1);
          }
        }
      };
      genProbes(0);
    }
  }

  let playableMoves = candidateMoves.filter((m) => HOH.isMoveWithinCaps(m, lockedGift, caps, n));
  let stockWarning = false;
  if (playableMoves.length === 0) {
    stockWarning = true;
    playableMoves = candidateMoves;
  }

  // Při posledním tahu preferuj tahy, které mohou vyhrát hned (jsou v possibleSecrets)
  if (effTurns === 1) {
    const directWins = playableMoves.filter((m) => secretKeySet.has(m.join(',')));
    if (directWins.length > 0) {
      playableMoves = directWins;
    } else {
      stockWarning = true;
    }
  }

  let allGreenCode = 0; // 0 na všech pozicích = 0
  let bestMove = playableMoves[0];
  let bestScore = null;

  for (let mIdx = 0; mIdx < playableMoves.length; mIdx++) {
    const m = playableMoves[mIdx];
    const buckets = new Map();
    for (let s = 0; s < possibleSecrets.length; s++) {
      const code = HOH.evalTurnCode(possibleSecrets[s], m, lockedMask, n);
      let arr = buckets.get(code);
      if (!arr) {
        arr = [];
        buckets.set(code, arr);
      }
      arr.push(possibleSecrets[s]);
    }

    let winningSecrets = 0;
    let maxBucket = 0;

    buckets.forEach((arr, code) => {
      if (arr.length > maxBucket) maxBucket = arr.length;
      if (effTurns === 1) {
        if (code === allGreenCode) winningSecrets += 1;
      } else if (effTurns === 2) {
        if (code === allGreenCode) {
          winningSecrets += 1;
        } else {
          const hasPlayableInBucket = stockWarning || arr.some((sec) => HOH.isMoveWithinCaps(sec, lockedGift, caps, n));
          if (hasPlayableInBucket) winningSecrets += 1;
        }
      } else {
        // 3 a více zbývajících tahů: odhad přes větvení skupin
        winningSecrets += Math.min(arr.length, Math.max(1, Math.ceil(arr.length * 0.75)));
      }
    });

    const savedUsed = HOH.countSavedInMove(m, lockedGift, savedFlags, n);
    const isDirectCandidate = secretKeySet.has(m.join(',')) ? 1 : 0;
    const distinctBuckets = buckets.size;

    const score = [
      winningSecrets,
      -savedUsed,
      isDirectCandidate,
      distinctBuckets,
      -maxBucket
    ];

    if (!bestScore || hohCompareTuple(score, bestScore) > 0) {
      bestScore = score;
      bestMove = m;
    }
  }

  const winProb = Math.min(100, Math.round((bestScore[0] / possibleSecrets.length) * 1000) / 10);

  return {
    status: remTurns === 0 ? 'out_of_turns' : 'active',
    move: bestMove,
    winProb,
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
})();
