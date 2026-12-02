(() => {
const {
  beginGame,
  continueVoyage,
  createGame,
  playWord,
  resetGame,
  routeFor,
  useHint,
  passTurn,
} = window.TidemarkEngine;
const { render } = window.TidemarkRender;

const mount = document.querySelector("#app");
let game = createGame();
let bestScore = 0;

try {
  bestScore = Number(window.localStorage.getItem("tidemark-best") || 0) || 0;
} catch {
  bestScore = 0;
}

function paint({ focus = false } = {}) {
  mount.innerHTML = render(game, bestScore);
  if (focus) {
    requestAnimationFrame(() => document.querySelector("#word-input")?.focus({ preventScroll: true }));
  }
}

function rememberBest() {
  if (game.score <= bestScore) return;
  bestScore = game.score;
  try {
    window.localStorage.setItem("tidemark-best", String(bestScore));
  } catch {
    // The game remains complete when local storage is unavailable (for example, on file://).
  }
}

function submitCurrentWord() {
  const field = document.querySelector("#word-input");
  if (!field) return;
  playWord(game, field.value);
  if (game.stage === "finished") rememberBest();
  paint({ focus: game.stage === "play" });
}

function loadScene() {
  const scene = new URLSearchParams(window.location.search).get("shot");
  if (scene === "voyage" || scene === "echo" || scene === "finish") {
    beginGame(game);
    if (scene === "voyage") {
      playWord(game, "MIND");
      playWord(game, "MINE");
      playWord(game, "MILE");
    } else if (scene === "echo") {
      playWord(game, "MIND");
      playWord(game, "MINE");
      playWord(game, "DINE");
    } else {
      const routes = [
        routeFor("MINT"),
        routeFor("SAND"),
        routeFor("COLD"),
      ];
      routes.forEach((route, index) => {
        route.forEach((word) => playWord(game, word));
        if (index < routes.length - 1) continueVoyage(game);
      });
      continueVoyage(game);
    }
  }
}

mount.addEventListener("submit", (event) => {
  if (event.target.id !== "word-form") return;
  event.preventDefault();
  submitCurrentWord();
});

mount.addEventListener("input", (event) => {
  if (event.target.id === "word-input") game.draft = event.target.value.toUpperCase().slice(0, 4);
});

mount.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const action = button.dataset.action;

  if (action === "start" || action === "replay") {
    game = beginGame(resetGame());
    paint({ focus: true });
  } else if (action === "home") {
    game = createGame();
    paint();
  } else if (action === "hint") {
    useHint(game);
    paint({ focus: true });
  } else if (action === "pass") {
    passTurn(game);
    paint({ focus: game.stage === "play" });
  } else if (action === "continue") {
    continueVoyage(game);
    if (game.stage === "finished") rememberBest();
    paint();
  }
});

loadScene();
paint();
})();
