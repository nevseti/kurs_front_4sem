export function uid() {
  return Math.random().toString(36).slice(2, 9);
}

export function roundToPowerOfTwo(n) {
  return 2 ** Math.ceil(Math.log2(n));
}

export function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

/**
 * Классический порядок сидов в первой колонке сетки (степень двойки).
 * Для 8: 1–8, 4–5, 2–7, 3–6 / линии сверху вниз: 1,8,4,5,2,7,3,6
 * @param {number} size — число участников в полной сетке (2^k)
 */
export function standardBracketSeedOrder(size) {
  if (size < 2) return [1];
  if (size === 2) return [1, 2];
  const half = size / 2;
  const prev = standardBracketSeedOrder(half);
  const out = [];
  for (let i = 0; i < prev.length; i++) {
    out.push(prev[i]);
    out.push(size + 1 - prev[i]);
  }
  return out;
}

/** Заголовок колонки раунда (как у Challonge: Раунд 1, 2…, полуфинал, финал) */
export function getRoundTitle(roundIndex, totalRounds) {
  if (totalRounds <= 1) return "Финал";
  const last = totalRounds - 1;
  if (roundIndex === last) return "Финал";
  if (roundIndex === last - 1) return "Полуфинал";
  return `Раунд ${roundIndex + 1}`;
}

function propagateByeAndAdvance(rounds) {
  const isSideResolved = (r, m, sideIndex) => {
    if (r === 0) return true;
    const parentIndex = sideIndex === 0 ? 2 * m : 2 * m + 1;
    const parent = rounds[r - 1]?.[parentIndex];
    return Boolean(parent && parent.winner);
  };

  const maxIter = rounds.length * (rounds[0]?.length ?? 1) + 8;
  for (let iter = 0; iter < maxIter; iter++) {
    let changed = false;
    for (let r = 0; r < rounds.length - 1; r++) {
      for (let m = 0; m < rounds[r].length; m++) {
        const match = rounds[r][m];
        const leftResolved = isSideResolved(r, m, 0);
        const rightResolved = isSideResolved(r, m, 1);

        // Автопобеда только когда второй слот действительно resolved и пустой (bye),
        // а не временно пустой из-за еще не сыгранного родительского матча.
        if (leftResolved && rightResolved && match.p1 && !match.p2 && !match.winner) {
          match.winner = match.p1;
          match.reported = false;
          changed = true;
        }
        if (leftResolved && rightResolved && !match.p1 && match.p2 && !match.winner) {
          match.winner = match.p2;
          match.reported = false;
          changed = true;
        }
        const w = match.winner;
        if (w) {
          const next = rounds[r + 1][Math.floor(m / 2)];
          if (m % 2 === 0) {
            if (next.p1 !== w) {
              next.p1 = w;
              changed = true;
            }
          } else if (next.p2 !== w) {
            next.p2 = w;
            changed = true;
          }
        }
      }
    }
    if (!changed) break;
  }
}

/**
 * Одиночная сетка на выбывание с посевом 1..N и байами до степени двойки.
 * @param {string[]} players — имена в порядке сида (индекс 0 = сид 1)
 */
export function buildBracket(players) {
  const n = players.length;
  if (n < 2) return [];

  const size = roundToPowerOfTwo(n);
  const order = standardBracketSeedOrder(size);
  const slots = order.map((seedNum) =>
    seedNum <= n ? players[seedNum - 1] : null
  );

  const rounds = [];
  const firstRound = [];
  for (let j = 0; j < size / 2; j++) {
    const s1 = order[j * 2];
    const s2 = order[j * 2 + 1];
    const p1 = slots[j * 2];
    const p2 = slots[j * 2 + 1];
    firstRound.push({
      id: uid(),
      p1,
      p2,
      seed1: s1 <= n ? s1 : null,
      seed2: s2 <= n ? s2 : null,
      s1: "",
      s2: "",
      winner: null,
      reported: false,
    });
  }
  rounds.push(firstRound);

  let current = firstRound;
  while (current.length > 1) {
    const next = [];
    for (let i = 0; i < current.length; i += 2) {
      next.push({
        id: uid(),
        p1: null,
        p2: null,
        seed1: null,
        seed2: null,
        s1: "",
        s2: "",
        winner: null,
        reported: false,
      });
    }
    rounds.push(next);
    current = next;
  }

  propagateByeAndAdvance(rounds);
  return rounds;
}

/** Сохранение счёта и победителя (вручную), продвижение дальше + байы */
export function applyMatchResult(bracket, r, m, { s1, s2, winner }) {
  const copy = JSON.parse(JSON.stringify(bracket));
  if (!copy[r] || !copy[r][m]) {
    return bracket;
  }
  const match = copy[r][m];
  match.s1 = String(s1 ?? "").trim();
  match.s2 = String(s2 ?? "").trim();
  match.winner = winner;
  match.reported = true;
  if (copy[r + 1]) {
    const next = copy[r + 1][Math.floor(m / 2)];
    if (m % 2 === 0) next.p1 = winner;
    else next.p2 = winner;
  }
  propagateByeAndAdvance(copy);
  return copy;
}

/** Сброс результата матча (переоткрыть); убирает продвижение в следующий раунд для этого победителя */
export function resetMatchResult(bracket, r, m) {
  const copy = JSON.parse(JSON.stringify(bracket));
  const match = copy[r][m];
  const oldWinner = match.winner;
  match.s1 = "";
  match.s2 = "";
  match.winner = null;
  match.reported = false;
  if (oldWinner && copy[r + 1]) {
    const next = copy[r + 1][Math.floor(m / 2)];
    if (m % 2 === 0 && next.p1 === oldWinner) next.p1 = null;
    if (m % 2 === 1 && next.p2 === oldWinner) next.p2 = null;
  }
  propagateByeAndAdvance(copy);
  return copy;
}

/** Замена имени участника во всех ячейках сетки (после переименования) */
export function replacePlayerNameInBracket(bracket, oldName, newName) {
  if (oldName === newName) return bracket;
  return bracket.map((round) =>
    round.map((m) => ({
      ...m,
      p1: m.p1 === oldName ? newName : m.p1,
      p2: m.p2 === oldName ? newName : m.p2,
      winner: m.winner === oldName ? newName : m.winner,
    }))
  );
}
