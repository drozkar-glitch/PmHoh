// STAVITEL_JS_APP: PmHoh
// STAVITEL_JS_OUT: pm-hoh.js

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
