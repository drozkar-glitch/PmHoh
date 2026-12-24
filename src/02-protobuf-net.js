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
