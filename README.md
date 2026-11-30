# NAME THAT ERA

A mobile-first, pass-the-phone nostalgia trivia game. Pick a generation, add players, and take turns
identifying **three sounds** from that era. Plain HTML, CSS and JavaScript — no backend, no login,
no API keys, no build step.

**Everything lives in one flat folder** — no subfolders. Keep all the files together.

## Run it locally

**Easiest:** double-click `index.html` (it works straight from the file system).

**Or with a tiny local server** (handy for testing on a phone on your Wi-Fi):

```bash
cd name-that-era          # this folder
python3 -m http.server 8000
# open http://localhost:8000   (on a phone: http://<your-computer-ip>:8000)
```

Works in current Safari (iOS), Chrome (Android/desktop), Firefox and Edge.

## How to play

1. **Main menu** — one screen, no scrolling. Pick an era (Silent, Boomers, Gen X, Millennials, Gen Z or Gen Alpha;
   the whole game re-skins instantly), enter at least two player names (add/remove with ＋ Add / ✕; with many
   players the list scrolls inside its box), choose 5 / 10 / 15 / 20 rounds or type a custom number (1–50) in the
   Custom box, then tap **START GAME**.
2. **Gameplay** — the host holds the device; the players guess out loud. The screen shows whose turn it is,
   the round, a scoreboard strip and a progress bar. Tap **SOUND 1 / 2 / 3** to hear each clip (5 seconds each;
   tap again to restart it). Then:
   - **ANSWER** (⏱) — stops all audio and starts the speaking countdown (default 15 s) so the player can say
     their guess with no sound playing. When time is up the screen shows "TIME'S UP" (beep + vibration) —
     **nothing is scored automatically**. Tap again to cancel, or tap a sound to keep listening.
   - **CORRECT ANSWER** (big green button) — host judges the guess right: scores a point, shows the real answer.
   - **WRONG** — asks "are you sure?", then records an incorrect answer / pass (0 points).
   - **QUESTION** — shows a hint (counted per player). The popup also has a hidden *Host only: show answer*
     button so the host can judge a guess.
   - **MENU** — scoreboard, restart, quit, reset saved data.
3. After each turn a result popup shows the answer. Tap **NEXT PLAYER** to continue (or **undo** if you mis-tapped).
4. After the last round the **results screen** shows the winner (ties are handled), a ranked leaderboard
   with score, correct/incorrect, accuracy and hints, plus **Play again** and **Main menu**.

Nothing is scored automatically: every point needs the host to tap CORRECT ANSWER. Each player gets exactly one
turn per round, in the order the names were entered. Every turn uses a different question.

Progress is saved in the browser (`localStorage`), so an accidental refresh puts you right back where you were.
**Reset all saved data** is on the main menu and in the in-game menu.

## Replace the three placeholder sounds

The placeholders are three generated five-second tones/noise effects — no copyrighted audio.

**Quickest way (same sounds for every question):** overwrite these files with your own audio, keeping the names:

```
sound-1.wav
sound-2.wav
sound-3.wav
```

Using a different format (e.g. `.mp3`)? Add the files, then update the three names in
`config.js` → `DEFAULT_SOUND_FILES`.

**Per-question sounds (recommended once you have real content):** give a question its own three files in
`questions.js`. Since everything is in one folder, a simple naming scheme keeps them organised:

```js
{ answer: 'Rotary phone', hint: 'You had to wait for it to spin back.',
  sounds: ['silent-phone-1.mp3', 'silent-phone-2.mp3', 'silent-phone-3.mp3'] }
```

Notes
- Playback is cut off at 5 seconds (`SOUND_DURATION_MS` in `config.js`), so longer files are trimmed.
- If a file is missing or can't load, the game plays a built-in Web Audio tone instead (`synth.js`), so the
  buttons never go silent. Turn that off with `USE_SYNTH_FALLBACK: false`.
- `EXCLUSIVE_PLAYBACK: true` means starting one sound stops the others; set it to `false` to let them overlap.

## Add or edit questions, answers and hints

Open **`questions.js`**. There is one list per generation (`silent`, `boomers`, `genx`, `millennials`,
`genz`, `alpha`). Add an entry to any list:

```js
{ answer: 'Dial-up modem', hint: 'Screeching before you could check email.' }
```

- `answer` — shown after each turn and in the host peek.
- `hint` — shown by the QUESTION button.
- `sounds` — optional three audio file names (see above); omit it to use the default files.

Each list has 10 placeholders. A game needs `rounds × players` questions; if you have fewer, the list is
reshuffled and reused, so add as many as you like.

To rename a generation or change its label/emoji, edit `generations.js`.

## Change the rules

All in `config.js`:

| Setting | Default | Meaning |
|---|---|---|
| `POINTS_CORRECT` | `1` | Points for a correct answer |
| `POINTS_INCORRECT` | `0` | Points for an incorrect answer / pass |
| `HINT_PENALTY` | `0` | Points taken off a correct answer when a hint was used that turn |
| `MIN_PLAYERS` / `MAX_PLAYERS` | `2` / `8` | Player limits |
| `ROUND_PRESETS`, `MIN_ROUNDS`, `MAX_ROUNDS` | `5,10,15,20`, `1`, `50` | Round choices |
| `ANSWER_SECONDS` | `15` | Length of the speaking countdown (`0` = no countdown, just "speak now") |
| `ANSWER_ALERT` | `true` | Beep + vibrate when the answer time is up |
| `ALLOW_HOST_ANSWER_PEEK` | `true` | Show the host-only answer button in the hint popup |

## Replace the artwork

Each era has a drawn SVG banner (`themes.js`). To use your own image, put it in this folder and set `artwork`
on that generation in `generations.js`, e.g. `artwork: 'genx.png'`.
Colours, borders and animations for each era live in `themes.css` (one block per generation). The font is the
 same in every era — it is set once in `base.css` (`--font`), so change it there if you want a different one.

## Files (all in the same folder)

```
index.html          screens (menu, game, results) and popups
base.css            layout & components — identical for every era
themes.css          the six visual skins (colours, fonts, backgrounds, animation)
config.js           rules, limits, sound settings, default sound file names
generations.js      the six generations (names, years, emoji, theme, artwork)
questions.js        answers, hints and optional per-question sounds   <- edit this
validation.js       player-name and round-count validation
storage.js          safe localStorage wrapper
scoring.js          points, accuracy, ranking and tie handling
turns.js            turn order and round tracking
game.js             game state, hint/submit/undo/next, save & restore
synth.js            Web Audio fallback voices (used only if a file can't play)
sound.js            the three sound slots: play, 5-second limit, restart
answer-timer.js     the host-judged "say it out loud" countdown (never auto-scores)
themes.js           applies the era theme and draws the banner artwork
ui.js               menu, gameplay, popups and results screens
main.js             start-up
sound-1.wav         placeholder sound 1
sound-2.wav         placeholder sound 2
sound-3.wav         placeholder sound 3
logic.test.js       optional rules/scoring/turn tests (plain Node)
e2e.smoke.js        optional full menu -> game -> results browser test (Playwright)
```

## Tests (optional)

```bash
node logic.test.js                                          # no dependencies
NODE_PATH=/path/to/node_modules node e2e.smoke.js           # needs playwright + Chrome (set CHROME_PATH)
```
