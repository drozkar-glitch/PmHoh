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
