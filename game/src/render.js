(() => {
const { ECHO_TURNS, VOYAGE_SEEDS } = window.TidemarkEngine;
const { WORD_LIST } = window.TidemarkWords;

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
}[character]));

const pad = (value) => String(value).padStart(2, "0");

function brandHeader(game) {
  const playing = ["play", "dock"].includes(game.stage);
  return `
    <header class="topbar">
      <a class="brand" href="#top" aria-label="TIDEMARK home">
        <span class="brand-mark" aria-hidden="true"><span></span><span></span><span></span></span>
        <span><strong>TIDEMARK</strong><small>THE WORDS THAT COME BACK</small></span>
      </a>
      <div class="topbar-right">
        <span class="offline-tag"><span class="offline-dot"></span> SOLO · OFFLINE</span>
        ${playing ? `<div class="score-chip"><span>YOUR CHART</span><strong>${game.score}<small> pt</small></strong></div>` : ""}
        ${playing ? `<button class="icon-button" type="button" data-action="home" aria-label="Return to the welcome screen" title="Start over">↺</button>` : ""}
      </div>
    </header>`;
}

function introScreen() {
  return `
    <main class="intro-screen">
      <section class="intro-hero">
        <div class="intro-copy">
          <p class="eyebrow"><span class="eyebrow-line"></span> A SMALL GAME OF WORDS &amp; MEMORY</p>
          <h1>Leave a word.<br><em>Catch what it sheds.</em></h1>
          <p class="intro-lede">Change one letter each turn. At turns 3 and 6, bring back a letter from your wake.</p>
          <button class="primary-button launch-button" type="button" data-action="start">Set sail <span aria-hidden="true">↗</span></button>
          <p class="launch-note">${WORD_LIST.length} FOUR-LETTER WORDS · 18 TURNS · NO TIMER</p>
        </div>
        <div class="tide-illustration" aria-label="MINT changes to MIND; its lost T drifts into the echo tide">
          <div class="sun-disc"></div>
          <div class="illustration-label">THE FIRST LITTLE CURRENT</div>
          <div class="word-row example-word"><span>M</span><span>I</span><span>N</span><span>T</span></div>
          <div class="drift-line"><span class="drift-arrow">↓</span><span class="drift-caption">T drifts away</span><span class="drift-chip">T</span></div>
          <div class="word-row example-word second-word"><span>M</span><span>I</span><span>N</span><span class="changed-tile">D</span></div>
          <div class="ripple ripple-one"></div><div class="ripple ripple-two"></div><div class="ripple ripple-three"></div>
          <div class="illustration-caption"><span class="mini-star">✳</span> On turn 3, catch a letter from your wake.</div>
        </div>
      </section>

      <section class="how-to" aria-labelledby="how-title">
        <div class="section-heading"><div><p class="eyebrow">THE TIDE IN THREE BEATS</p><h2 id="how-title">Easy to learn. Hard to let go.</h2></div><span class="turn-count">01 — 03</span></div>
        <div class="how-grid">
          <article class="how-card"><span class="how-number">01</span><div><h3>Change one</h3><p>Swap one letter; keep the other three. Use a fresh four-letter word.</p></div></article>
          <article class="how-card echo-card"><span class="how-number">02</span><div><h3>Catch an echo</h3><p>On turns 3 and 6, reuse one of the last two letters you shed.</p></div></article>
          <article class="how-card"><span class="how-number">03</span><div><h3>Ride the wake</h3><p>Words and streaks score. Echo +24. Hint −12. Pass costs up to 18.</p></div></article>
        </div>
      </section>
      <footer class="page-foot"><span>One quiet harbor. Three different currents.</span><span>TYPE + ENTER · OR CLICK TO SAIL</span></footer>
    </main>`;
}

function routeProgress(game) {
  return VOYAGE_SEEDS.map((seed, index) => {
    let className = "route-stop";
    if (index < game.voyageIndex) className += " completed";
    if (index === game.voyageIndex) className += " active";
    return `<div class="${className}"><span class="route-dot">${index < game.voyageIndex ? "✓" : pad(index + 1)}</span><span>${seed}</span></div>`;
  }).join("");
}

function wakeMarkup(game) {
  if (!game.drift.length) return `<span class="wake-empty">Your wake is quiet</span>`;
  return game.drift.map((letter, index) => `<span class="wake-letter" aria-label="Shed letter ${letter}">${letter}<small>${index === 0 ? "1 back" : "2 back"}</small></span>`).join("");
}

function logMarkup(game) {
  if (!game.history.length) return `<p class="log-empty">Your first word is still ahead.</p>`;
  return game.history.map((move) => {
    if (move.pass) return `<li class="log-pass"><span class="log-step">${pad(move.step)}</span><span class="log-word">PASS</span><span class="log-detail">${move.points === 0 ? "0" : `−${Math.abs(move.points)}`}</span></li>`;
    return `<li class="${move.echo ? "log-echo" : ""}"><span class="log-step">${pad(move.step)}</span><span class="log-word">${move.word}</span><span class="log-detail">${move.echo ? `↶ ${move.echo}` : `−${move.shed}`}</span></li>`;
  }).join("");
}

function noticeMarkup(notice) {
  if (!notice) return "";
  return `<aside class="notice notice-${escapeHtml(notice.kind)}" role="status"><span class="notice-mark">${notice.kind === "success" ? "✳" : notice.kind === "error" ? "!" : notice.kind === "warning" ? "↝" : "·"}</span><div><strong>${escapeHtml(notice.title)}</strong><p>${escapeHtml(notice.text)}</p></div></aside>`;
}

function turnDots(game) {
  return Array.from({ length: 6 }, (_, index) => {
    const turn = index + 1;
    const completed = game.history.some((entry) => entry.step === turn);
    const classes = ["turn-dot"];
    if (completed) classes.push("done");
    if (turn === game.turn && game.stage === "play") classes.push("now");
    if (ECHO_TURNS.has(turn)) classes.push("is-gate");
    return `<span class="${classes.join(" ")}" title="Turn ${turn}${ECHO_TURNS.has(turn) ? ", echo gate" : ""}"><i>${pad(turn)}</i>${ECHO_TURNS.has(turn) ? "<b>↶</b>" : ""}</span>`;
  }).join("");
}

function playScreen(game) {
  const echo = ECHO_TURNS.has(game.turn);
  const remaining = Math.max(0, 7 - game.turn);
  return `
    <main class="voyage-screen">
      <div class="voyage-heading"><div><p class="eyebrow"><span class="eyebrow-line"></span> VOYAGE ${pad(game.voyageIndex + 1)} OF 03</p><h1>Keep the word moving.</h1></div><p class="heading-aside">A word voyage in six small turns.</p></div>
      <div class="voyage-grid">
        <aside class="logbook card">
          <div class="logbook-head"><div><p class="card-kicker">YOUR ROUTE</p><h2>Harbor log</h2></div><span class="logbook-icon" aria-hidden="true">⌁</span></div>
          <div class="route-list">${routeProgress(game)}</div>
          <div class="log-divider"></div>
          <div class="log-row-title"><span>WORDS IN THIS WAKE</span><span>${game.history.filter((move) => !move.pass).length}/6</span></div>
          <ol class="word-log">${logMarkup(game)}</ol>
          <div class="log-divider wake-divider"></div>
          <div class="wake-heading"><span class="card-kicker">LETTERS ADRIFT</span>${echo ? `<span class="gate-live">ECHO GATE</span>` : ""}</div>
          <div class="wake-letters">${wakeMarkup(game)}</div>
          ${echo ? `<p class="wake-rule">Bring one of these letters into your next word.</p>` : `<p class="wake-rule">The last two shed letters may answer later.</p>`}
        </aside>

        <section class="play-card card" aria-labelledby="current-title">
          <div class="play-card-top"><div><p class="card-kicker">TURN ${pad(game.turn)} <span class="slash">/</span> 06</p><h2 id="current-title">${echo ? "The echo gate is open." : "Find the next word."}</h2></div><span class="step-seal ${echo ? "seal-echo" : ""}">${echo ? "↶" : pad(remaining)}<small>${echo ? "ECHO" : "LEFT"}</small></span></div>
          <div class="turn-track" aria-label="Voyage turns">${turnDots(game)}</div>
          <p class="current-label">YOUR WORD NOW</p>
          <div class="letter-row current-word" aria-label="Current word ${game.current}">${[...game.current].map((letter, index) => `<span class="letter-tile ${index === 0 ? "tile-ink" : ""}">${letter}</span>`).join("")}</div>
          <div class="word-connector"><span></span><small>KEEP THREE · CHANGE ONE</small><span></span></div>
          <form class="word-form" id="word-form" autocomplete="off">
            <label class="input-label" for="word-input">YOUR NEXT WORD <span>FOUR LETTERS</span></label>
            <input id="word-input" name="word" class="word-input" type="text" maxlength="4" minlength="4" pattern="[A-Za-z]{4}" value="${escapeHtml(game.draft)}" placeholder="_ _ _ _" autocapitalize="characters" spellcheck="false" aria-describedby="input-hint" />
            <p class="input-hint" id="input-hint">Type it, then press <kbd>ENTER</kbd> — or use the sail button.</p>
            <div class="action-row">
              <button class="primary-button sail-button" type="submit">Sail this word <span aria-hidden="true">↗</span></button>
              <button class="secondary-button hint-button" type="button" data-action="hint">Find a hint <small>−12 pt</small></button>
            </div>
            <button class="pass-button" type="button" data-action="pass">Pass this turn <span>up to 18 pt · keep the voyage moving</span></button>
          </form>
          ${noticeMarkup(game.notice)}
        </section>
      </div>
      <footer class="page-foot voyage-foot"><span>Logbook: ${game.history.length} of 6 turns charted</span><span>HINT −12 · PASS UP TO 18 · NO TIMER</span></footer>
    </main>`;
}

function dockScreen(game) {
  const lastVoyage = game.voyageIndex === VOYAGE_SEEDS.length - 1;
  const result = game.voyages[game.voyages.length - 1];
  const chain = game.history.filter((move) => !move.pass).map((move) => `<span class="chain-word ${move.echo ? "chain-echo" : ""}">${move.word}</span>`).join(`<span class="chain-arrow" aria-hidden="true">→</span>`);
  return `
    <main class="interlude-screen">
      <section class="dock-card card">
        <div class="dock-illustration" aria-hidden="true"><span class="dock-sun"></span><span class="dock-wave wave-a"></span><span class="dock-wave wave-b"></span><span class="dock-wave wave-c"></span><span class="dock-boat">⌁</span></div>
        <p class="eyebrow">${lastVoyage ? "THE LAST CURRENT IS HOME" : `VOYAGE ${pad(game.voyageIndex + 1)} HAS MADE HARBOR`}</p>
        <h1>${lastVoyage ? "Three tides, one tidy wake." : "A good word to carry."}</h1>
        <p class="dock-lede">${lastVoyage ? "One final harbor, then your chart is complete." : "Take a breath. The next current has a different word waiting."}</p>
        <div class="chain-line">${chain}</div>
        <div class="dock-stats"><div><strong>${result?.score ?? 0}</strong><span>VOYAGE POINTS</span></div><div><strong>${result?.echoes ?? 0}<small> / 2</small></strong><span>ECHOES CAUGHT</span></div><div><strong>${result?.words ?? 0}</strong><span>WORDS SAILED</span></div></div>
        <button class="primary-button dock-button" type="button" data-action="continue">${lastVoyage ? "Read my final chart" : `Set sail · voyage ${pad(game.voyageIndex + 2)}`} <span aria-hidden="true">↗</span></button>
      </section>
      <footer class="page-foot"><span>A letter is never truly lost if you remember where it went.</span><span>TIDEMARK · SOLO WORD VOYAGE</span></footer>
    </main>`;
}

function scoreTitle(score) {
  if (score >= 444) return ["Keeper of the tide", "Every echo found its way home."];
  if (score >= 420) return ["Harbor wordsmith", "A bright chart, with a lovely sense of flow."];
  if (score >= 300) return ["Current reader", "You found your rhythm across three tides."];
  return ["First soundings", "Every voyage teaches the water a new shape."];
}

function finishScreen(game, bestScore) {
  const [rank, subtitle] = scoreTitle(game.score);
  const words = game.voyages.reduce((sum, voyage) => sum + voyage.words, 0);
  const passes = game.voyages.reduce((sum, voyage) => sum + voyage.passes, 0);
  return `
    <main class="finish-screen">
      <section class="finish-card card">
        <div class="finish-ribbon"><span>✳</span> YOUR WORD VOYAGE IS COMPLETE <span>✳</span></div>
        <div class="finish-heading"><div><p class="eyebrow">A CHARTED WAKE · THREE VOYAGES</p><h1>${rank}</h1><p class="finish-subtitle">${subtitle}</p></div><div class="final-score"><strong>${game.score}</strong><span>POINTS</span></div></div>
        <div class="finish-stats"><div><strong>03</strong><span>VOYAGES</span></div><div><strong>${words}</strong><span>WORDS SAILED</span></div><div><strong>${game.totalEchoes}</strong><span>ECHOES CAUGHT</span></div><div><strong>${passes}</strong><span>OPEN-WATER PASSES</span></div></div>
        <div class="voyage-results">${game.voyages.map((voyage, index) => `<div class="result-row"><span class="result-number">${pad(index + 1)}</span><span class="result-seed">${voyage.seed} current</span><span class="result-echo">${voyage.echoes}/2 echoes</span><strong>${voyage.score} <small>pt</small></strong></div>`).join("")}</div>
        <div class="score-note"><span class="score-note-mark">i</span><span>Words score 12–20 points; a caught echo adds 24. Hints cost 12; a pass uses up to 18 available points.</span></div>
        ${bestScore > 0 ? `<p class="personal-best">PERSONAL BEST <strong>${bestScore}</strong> PT</p>` : ""}
        <button class="primary-button replay-button" type="button" data-action="replay">Sail another chart <span aria-hidden="true">↗</span></button>
      </section>
      <footer class="page-foot"><span>Same rules. A new route through the words.</span><span>MADE FOR A QUIET FIVE-MINUTE BREAK</span></footer>
    </main>`;
}

function render(game, bestScore = 0) {
  let content = introScreen();
  if (game.stage === "play") content = playScreen(game);
  if (game.stage === "dock") content = dockScreen(game);
  if (game.stage === "finished") content = finishScreen(game, bestScore);
  return `${brandHeader(game)}${content}`;
}

window.TidemarkRender = Object.freeze({ render });
})();
