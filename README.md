# MY GENERATION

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
   the selected card glows gold). Type a player name in the long name box and tap **＋** (or press Enter) — each
   player appears below as a coloured circle with their first letter. **Tap a circle to rename or remove that
   player.** Add at least two players (up to 8). Choose 5 / 10 / 15 / 20 rounds or type a custom number (1–50) in
   the Custom box (the chosen rounds glow too). Under the eras pick a **category**: **Sounds**, **Quotes** or **Images**.
   Then tap **START GAME**.
2. **Gameplay** — the host holds the device; the players guess out loud. Each turn the current player gets
   **three items** from the chosen category. The screen shows whose turn it is, the round, a scoreboard strip and a
   progress bar. For every item there is one row:
   - **SOUND / QUOTE / IMAGE n** button.
     - *Sounds:* plays the clip (5 seconds). When it ends, a **countdown with ticking** starts (default 10 s).
     - *Quotes / Images:* the quote or picture fills the screen for the player and the same countdown starts
       straight away. The answer is never shown there. When the player has answered (or time is up) the host taps
       **Done — host judges**.
   - **🔑 answer** — the correct answer, shown on the row for the host only.
   - **✖ / ✔** — the host taps ✖ (incorrect) or ✔ (correct); each plays its own jingle. A ✔ is worth 1 point.
     They unlock once the item has been played/shown, and each item can be judged once.
   - Nothing is scored automatically — when time runs out you get a "TIME'S UP" buzz, and the host still decides.
   - **☰ Menu** (top right, the only other button) — scoreboard, restart, quit, reset saved data.
3. After the third sound is judged, a summary shows the three answers with ✔ / ✖ and the points earned. Tap
   **NEXT PLAYER** to continue (or **undo** to take back the last verdict). Turns rotate through all players
   each round.
4. After the last round the **results screen** shows the winner (ties are handled), a ranked leaderboard
   with score, correct/incorrect and accuracy, plus **Play again** and **Main menu**.

Each player gets exactly one turn (three sounds) per round, in the order the names were entered. Sounds are
drawn from the era's list, never repeating inside a turn.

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

**Per-sound audio (recommended once you have real content):** give each sound entry its own file in
`questions.js` (one file per entry — see the next section). Since everything is in one folder, a simple naming
scheme keeps them organised, e.g. `silent-rotary-phone.mp3`.

Notes
- Playback is cut off at 5 seconds (`SOUND_DURATION_MS` in `config.js`), so longer files are trimmed.
- If a file is missing or can't load, the game plays a built-in Web Audio tone instead (`synth.js`), so the
  buttons never go silent. Turn that off with `USE_SYNTH_FALLBACK: false`.
- `EXCLUSIVE_PLAYBACK: true` means starting one sound stops the others; set it to `false` to let them overlap.

## Add or edit sounds, quotes, images and answers

Open **`questions.js`**. There is one list per generation (`silent`, `boomers`, `genx`, `millennials`,
`genz`, `alpha`). **Each entry is one sound and its answer.** Add an entry to any list:

```js
{ answer: 'Dial-up modem', sound: 'dialup.mp3' }
```

- `answer` — shown to the host under the sound button and in the turn summary.
- `sound` — optional audio file name; omit it to use the default `sound-1/2/3` file for that slot.

A turn plays three sounds, so every turn draws three different entries from the era's list (shuffled). Each
list has 10 placeholders; if a game needs more sounds than you have, the list is reshuffled and reused, so add
as many as you like.

### Archive sounds

`questions.js` now ships with 55 real archival recordings (NASA, Internet Archive, BBC/CBS broadcasts, etc.) that stream from their
web links, so the device needs an internet connection; if a link fails, the old placeholder tone plays instead. Use `start: seconds`
to choose where the 5-second clip begins. Details, licences and sources are in `sounds-master-database.json` and the CSVs.
Many music/broadcast items are still copyrighted: fine for private play, check before publishing.

### Quotes and images

- **`quotes.js`** — `{ quote: 'I\'ll be back.', answer: 'The Terminator (1984)' }`. The quote is shown to the player;
  the answer only to the host.
- **`images.js`** — `{ image: 'gen-x-walkman.jpg', answer: 'Sony Walkman' }`. Put the picture file in this same folder.
  Leave `image` out and a coloured placeholder picture is drawn instead.

Each has one list per generation with 10 placeholders. A turn shows three different entries.

## Change the rules

All in `config.js`:

| Setting | Default | Meaning |
|---|---|---|
| `POINTS_CORRECT` | `1` | Points for each correct sound |
| `POINTS_INCORRECT` | `0` | Points for each incorrect sound |
| `MIN_PLAYERS` / `MAX_PLAYERS` | `2` / `8` | Player limits |
| `ROUND_PRESETS`, `MIN_ROUNDS`, `MAX_ROUNDS` | `5,10,15,20`, `1`, `50` | Round choices |
| `ANSWER_SECONDS` | `10` | Seconds the player gets to answer after each sound (`0` = no countdown) |
| `ANSWER_TICK` | `true` | Tick every second of the countdown (faster at the end) |
| `EFFECT_SOUNDS` | `true` | Jingles for correct / incorrect |
| `ANSWER_ALERT` | `true` | Beep + vibrate when the answer time is up |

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
questions.js        sounds & answers (one entry per sound)   <- edit this
validation.js       player-name and round-count validation
storage.js          safe localStorage wrapper
scoring.js          points, accuracy, ranking and tie handling
turns.js            turn order and round tracking
game.js             game state, judge/undo/next, save & restore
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
