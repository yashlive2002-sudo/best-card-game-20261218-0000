# best-card-game-20261218-0000

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/yashlive2002-sudo/best-card-game-20261218-0000/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/yashlive2002-sudo/best-card-game-20261218-0000/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Weaker Every Win: every card that wins gets weaker - 36 cards, 144 matchups.** A browser card duel on a ring of nine beast kinds (FOX, OWL, BEAR, HARE, WOLF, STAG, CROW, BOAR, LYNX), each with its own colour and suit shape. A kind beats the next 4 kinds clockwise and loses to the 4 before it. Every card that wins a clash drops one rank down the ring, so the web of who-beats-whom changes every round and your best card becomes the rival's target.

- **The hook:** EVERY CARD THAT WINS GETS WEAKER: the winner slides one rank down the ring.
- **Decisions on screen:** each card in your hand shows `BEATS n · LOSES TO n` against the rival's open hand, whether it beats the rival's LIKELY card, and where it lands if it wins. A PLAN line sums up the best play (`PLAN STAG 2 = BEATS LIKELY · BEATS 1 OF RIVAL'S 5 · DROPS TO RANK 5 · RIVAL CAN THEN BEAT IT WITH 4 CARDS`).
- **Pressure:** `ROUND 6 OF 9 · YOU 3 - 2 MARLO · FIRST TO 5 · 00:10 LEFT`; a lost round gives the rival a point and costs 50 pts; a timeout plays a random card.
- **Counts:** 36 cards (9 kinds x 4 tiers), 144 winning matchups (36 x 4), 24 rivals, 8 temperaments (each with a readable tell), 12 table rules, 6 table palettes, 3 hints, 3 endings (VICTORY, FLAWLESS SWEEP, DEFEAT), 10 badges.

Play with the mouse (click a card) or keys 1-6. R returns to the title.

## Run it

```sh
node serve.ts   # then open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes the entry (game/, screenshots/, dossier.json)
node tools/shoot.mjs   # retakes the screenshots from the game's ?shot= scenes
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=7vgp79bp&utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
