// STAVITEL_JS_APP: PmHoh
// STAVITEL_JS_OUT: pm-hoh.js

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
