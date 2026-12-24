// STAVITEL_JS_APP: PmHoh
// STAVITEL_JS_OUT: pm-hoh.js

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
