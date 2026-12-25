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
