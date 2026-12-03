# TIDEMARK

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/amber-marten-53/makefun-wordgame-20261203/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/amber-marten-53/makefun-wordgame-20261203/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Leave a word. Catch what it sheds.** TIDEMARK is a quiet, offline word voyage about changing one letter and remembering where the lost letters went.

## Play

Open [`game/index.html`](game/index.html) directly in desktop Chrome, or serve the `game/` folder with `node serve.ts` and visit `http://localhost:8080`. The page and all its scripts and styles are local; it makes no network requests and needs no install.

Type a word and press **Enter**, or click **Sail this word**. You can also ask for a hint or pass a turn with the buttons. At an interlude, set sail into the next current. Use the round arrow in the header to return to the welcome screen; choose **Sail another chart** after the finish to play again.

## Rules

A chart has three six-turn voyages, starting at **MINT**, **SAND**, and **COLD**. On each turn, make a fresh four-letter word from the 671-word logbook, changing exactly one letter and keeping the other three. A word can be used once per voyage.

Turns 3 and 6 are echo gates. Bring back one of the last two letters your words shed. A caught echo clears the wake for the next stretch. If a guess misses a rule, the game explains why and leaves the turn open; at an echo gate, a hint or pass can move play forward.

Each word earns 12 points plus 2 for each consecutive word, up to 20. An echo adds 24. A hint deducts 12 when its word is played. Passing deducts up to 18 available points, so the score never goes below zero. The chart records each voyage score and your final total.

## Word list and design

The 671 unique four-letter entries are a small, hand-curated list of familiar English vocabulary assembled for TIDEMARK. It uses no commercial-game word list or imported third-party corpus. The interface artwork is drawn with original HTML and CSS; there are no remote fonts, images, sounds, libraries, or other assets.

## Screens

The screenshots below are direct Chrome captures of the game at its welcome, echo-gate feedback, caught-echo, and finished-chart states.

![Welcome and rules](screenshots/1-harbor.jpg)

![Echo gate feedback](screenshots/2-echo-gate.jpg)

![A caught echo](screenshots/3-echo-caught.jpg)

![Final chart](screenshots/4-final-chart.jpg)

## Build the dossier

Node 22.18 or later is enough; no package installation or build step is needed. From the repository root:

```sh
MAKEFUN_OUTPUT_DIR=/tmp/tidemark-output node main.ts
```

This copies `game/` and `screenshots/` to the chosen output directory and writes its `dossier.json` with the vendored make.fun library.
