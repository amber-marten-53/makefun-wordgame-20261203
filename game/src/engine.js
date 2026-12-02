(() => {
const { WORDS, WORD_LIST } = window.TidemarkWords;

const VOYAGE_SEEDS = ["MINT", "SAND", "COLD"];
const MOVES_PER_VOYAGE = 6;
const ECHO_TURNS = new Set([3, 6]);

const GUIDED_ROUTES = {
  MINT: ["MIND", "MINE", "DINE", "DIVE", "FIVE", "FINE"],
  SAND: ["BAND", "BEND", "SEND", "SEED", "SEER", "SEEN"],
  COLD: ["CORD", "LORD", "LARD", "CARD", "CARE", "DARE"],
};

function createGame() {
  return {
    stage: "intro",
    voyageIndex: 0,
    turn: 1,
    current: "MINT",
    used: new Set(),
    drift: [],
    history: [],
    voyages: [],
    score: 0,
    voyageScore: 0,
    streak: 0,
    totalEchoes: 0,
    passes: 0,
    notice: null,
    draft: "",
    hintPending: false,
  };
}

function prepareVoyage(game, index) {
  const seed = VOYAGE_SEEDS[index];
  game.voyageIndex = index;
  game.turn = 1;
  game.current = seed;
  game.used = new Set([seed]);
  game.drift = [];
  game.history = [];
  game.voyageScore = 0;
  game.streak = 0;
  game.passes = 0;
  game.draft = "";
  game.hintPending = false;
  game.notice = {
    kind: "plain",
    title: "A fresh current",
    text: `Begin at ${seed}. Change one letter at a time; catch a shed letter at turns 3 and 6.`,
  };
}

function beginGame(game) {
  game.score = 0;
  game.totalEchoes = 0;
  game.voyages = [];
  game.stage = "play";
  prepareVoyage(game, 0);
  return game;
}

function resetGame() {
  return createGame();
}

function gateLetters(game) {
  return game.drift.slice(-2);
}

function isEchoTurn(turn) {
  return ECHO_TURNS.has(turn);
}

function checkWord(game, input) {
  const word = String(input || "").trim().toUpperCase();
  if (!/^[A-Z]{4}$/.test(word)) {
    return { ok: false, reason: "Use four letters to chart this stretch." };
  }
  if (!WORDS.has(word.toLowerCase())) {
    return { ok: false, reason: "That word is outside this little logbook. Try another four-letter word." };
  }
  if (word === game.current) {
    return { ok: false, reason: "Give the current a new word; the same word cannot move the boat." };
  }
  if (game.used.has(word)) {
    return { ok: false, reason: `${word} has already sailed this voyage. Find a fresh word.` };
  }

  let changedAt = -1;
  let changes = 0;
  for (let index = 0; index < 4; index += 1) {
    if (word[index] !== game.current[index]) {
      changedAt = index;
      changes += 1;
    }
  }
  if (changes !== 1) {
    return { ok: false, reason: "Keep three letters anchored and change exactly one." };
  }

  const echo = isEchoTurn(game.turn);
  const caught = echo ? gateLetters(game).find((letter) => word.includes(letter)) : null;
  if (echo && !caught) {
    const carried = gateLetters(game);
    const readable = carried.length ? carried.map((letter) => `“${letter}”`).join(" or ") : "a letter from the wake";
    return {
      ok: false,
      reason: `Echo gate: bring back ${readable} in your new word. A hint or a pass can carry you on.`,
    };
  }

  return {
    ok: true,
    word,
    changedAt,
    shed: game.current[changedAt],
    echo,
    caught,
  };
}

function playWord(game, input) {
  const result = checkWord(game, input);
  if (!result.ok) {
    game.draft = String(input || "").toUpperCase().slice(0, 4);
    game.notice = { kind: "error", title: "Not quite", text: result.reason };
    return result;
  }

  const base = 12 + Math.min(game.streak, 4) * 2;
  const echoBonus = result.echo ? 24 : 0;
  const hintCost = game.hintPending ? 12 : 0;
  const points = base + echoBonus - hintCost;
  game.score += points;
  game.voyageScore += points;
  game.streak += 1;
  game.used.add(result.word);
  game.current = result.word;
  game.history.push({
    step: game.turn,
    word: result.word,
    shed: result.shed,
    echo: result.caught,
    points,
  });
  game.drift.push(result.shed);
  if (result.echo) {
    game.totalEchoes += 1;
    game.drift = [];
  }
  game.notice = result.echo
    ? {
        kind: "success",
        title: `Echo caught · ${result.caught}`,
        text: `${result.word} brings ${result.caught} back from the wake. +${base + echoBonus} points${hintCost ? `, hint −${hintCost}` : ""}.`,
      }
    : {
        kind: "success",
        title: `${result.word} catches the current`,
        text: `You shed ${result.shed}. +${base} points${hintCost ? `, hint −${hintCost}` : ""}.`,
      };
  game.turn += 1;
  game.draft = "";
  game.hintPending = false;

  if (game.turn > MOVES_PER_VOYAGE) finishVoyage(game);
  return { ...result, points };
}

function passTurn(game) {
  const fee = Math.min(18, game.score);
  game.score -= fee;
  game.voyageScore -= fee;
  game.streak = 0;
  game.passes += 1;
  game.history.push({ step: game.turn, pass: true, points: -fee });
  const wasEcho = isEchoTurn(game.turn);
  if (wasEcho) game.drift = [];
  game.notice = {
    kind: "warning",
    title: wasEcho ? "The echo slips away" : "A tide pass",
    text: `The voyage keeps moving. This pass uses ${fee === 18 ? "18 points" : `${fee} available points`}; your next word starts from ${game.current}.`,
  };
  game.turn += 1;
  game.draft = "";
  game.hintPending = false;
  if (game.turn > MOVES_PER_VOYAGE) finishVoyage(game);
}

function finishVoyage(game) {
  game.voyages.push({
    seed: VOYAGE_SEEDS[game.voyageIndex],
    score: game.voyageScore,
    words: game.history.filter((move) => !move.pass).length,
    echoes: game.history.filter((move) => move.echo).length,
    passes: game.passes,
  });
  game.stage = "dock";
  game.notice = null;
}

function continueVoyage(game) {
  if (game.stage !== "dock") return;
  if (game.voyageIndex === VOYAGE_SEEDS.length - 1) {
    game.stage = "finished";
    return;
  }
  prepareVoyage(game, game.voyageIndex + 1);
  game.stage = "play";
}

function isLegalNeighbor(game, candidate) {
  const word = candidate.toUpperCase();
  if (game.used.has(word) || word === game.current) return false;
  let changes = 0;
  for (let index = 0; index < 4; index += 1) {
    if (word[index] !== game.current[index]) changes += 1;
  }
  if (changes !== 1) return false;
  if (isEchoTurn(game.turn) && !gateLetters(game).some((letter) => word.includes(letter))) return false;
  return true;
}

function hintWord(game) {
  const planned = GUIDED_ROUTES[VOYAGE_SEEDS[game.voyageIndex]][game.turn - 1];
  if (planned && isLegalNeighbor(game, planned)) return planned;

  const candidates = WORD_LIST
    .filter((word) => isLegalNeighbor(game, word))
    .sort((left, right) => {
      const leftEcho = isEchoTurn(game.turn) && gateLetters(game).some((letter) => left.includes(letter));
      const rightEcho = isEchoTurn(game.turn) && gateLetters(game).some((letter) => right.includes(letter));
      if (leftEcho !== rightEcho) return Number(rightEcho) - Number(leftEcho);
      return left.localeCompare(right);
    });
  return candidates[0] || null;
}

function useHint(game) {
  const word = hintWord(game);
  if (!word) {
    game.notice = {
      kind: "warning",
      title: "No open word in this logbook",
      text: "Pass this beat to keep the voyage moving; your next stretch starts from the same word.",
    };
    return null;
  }
  game.draft = word;
  game.hintPending = true;
  game.notice = {
    kind: "plain",
    title: "A word on the water",
    text: `Try ${word}. The hint costs 12 points when you sail it.`,
  };
  return word;
}

function routeFor(seed) {
  return [...GUIDED_ROUTES[seed]];
}

window.TidemarkEngine = Object.freeze({
  VOYAGE_SEEDS,
  MOVES_PER_VOYAGE,
  ECHO_TURNS,
  createGame,
  beginGame,
  resetGame,
  isEchoTurn,
  checkWord,
  playWord,
  passTurn,
  continueVoyage,
  hintWord,
  useHint,
  routeFor,
});
})();
