// STAVITEL_JS_APP: PmHoh
// STAVITEL_JS_OUT: pm-hoh.js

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
