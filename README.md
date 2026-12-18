# Ashen Sigils

[![make.fun competition](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/licunci/ashen-sigils-card-game/rank.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/licunci/ashen-sigils-card-game/reward.svg)](https://make.fun/c/best-card-game-20261218-0000)

An original browser card duel entered in the
[make.fun best card game competition](https://make.fun/c/best-card-game-20261218-0000).

Four sigil houses — Ember ▲, Tide ●, Thorn ◆, Star ★ — duel over a candle-lit
table. Spend Ember that grows each turn, field minions with Guard, Rush and
Drain, aim bolts and wildfire, and burn the Ashen Warden's 24 health to ash
before it burns yours. The Warden plays readable, counterable turns: it holds
its bolt for a real threat, trades only when ahead, and races your hero when
the way is clear.

## Play

Serve `game/` with any static file server and open `index.html` — it plays
offline with no network requests, mouse and keyboard (1–8 pick a card, E ends
the turn, Enter starts).

## Layout

- `game/index.html`, `game/styles.css` — the table
- `game/src/cards.js` — the card catalogue and deck recipe
- `game/src/engine.js` — pure duel rules (no DOM)
- `game/src/ai.js` — the Ashen Warden opponent
- `game/src/render.js` — table rendering from engine state
- `game/src/main.js` — input wiring and turn flow
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json`
- `screenshots/` — renders of the game itself, cover first

## License

MIT — see `LICENSE`.
