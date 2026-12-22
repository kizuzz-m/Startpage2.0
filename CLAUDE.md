# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A single-page browser startpage — no build step, no framework, no package manager. Open `index.html` directly in a browser to run it. All state is stored in `localStorage`.

## Architecture

Three files plus an optional `defaults.js`, no dependencies:

- [index.html](index.html) — Static markup for a three-column layout (left / center / right)
- [script.js](script.js) — All logic in one flat file, organised by section comments (`// ===`)
- [style.css](style.css) — All styles; theming via CSS custom properties on `:root` / `[data-theme="light"]`
- [defaults.js](defaults.js) — Default layout (`window.STARTPAGE_DEFAULTS = { key: string }`), exported from Settings → "Standardlayout". An inline `<head>` script copies every key that is still missing in `localStorage`, so a fresh browser starts with that layout. `DEFAULT_KEYS` in `script.js` lists what is exported (bookmarks, order, click counts, settings — not notes, tasks or game scores).

### Layout

The page uses a CSS Grid with three fixed-width columns (`270px 1fr 270px`) that collapses to single-column at `≤1200px`. Column heights are equalised at runtime by `syncColumnHeights()` which reads the center column's height and adjusts the left image and right column to match.

### State / persistence

All data lives in `localStorage`:

| Key | Contents |
|-----|----------|
| `bookmarksData` | `{ [category]: [{name, url}] }` — bookmark categories and links |
| `bookmarkCategoryOrder` | `string[]` — drag-reordered category keys |
| `linkClickCounts` | `{ [url]: {name, clicks} }` — used to sort links by frequency |
| `clockFormat` | `"24"` or `"12"` |
| `theme` | `"dark"` or `"light"` |
| `quickNotes` | raw textarea string |
| `weatherCache` | `{ts, data}` — raw Open-Meteo response, 10-min TTL |
| `lang` | `"de"` or `"en"` |
| `motion` | `"1"` / `"0"` — ambient animations; unset → follows `prefers-reduced-motion` |
| `tasks` | `[{text, completed}]` — saved on every `renderTasks()` |
| `pull` | `"1"` / `"0"` — cursor gravity on small elements (default on; only while motion is on) |
| `linkStatus` | `"1"` / `"0"` — status lights on bookmark chips (default on) |
| `workEnd` | `"HH:MM"` (default `17:00`) — used by the greeting countdown under the clock |

### Motion & gravity

`body.motion-on` enables the ambient layer (section `LEBENDIGE SEITE / MOTION`): one rAF loop, which runs only while something is still moving, drives spring physics per widget and writes the tilt directly as inline `style.transform` (read all rects first, then write — no interleaving), plus a cursor "gravity" on every small element in `PULL_SELECTOR` (spring offset written to the CSS `translate` property so existing hover `transform`s still apply; cleared by `clearPulls()` when gravity starts or motion is turned off), `--px/--py` on the two images for parallax and `--mgx/--mgy/--mgs` for the magnetic top-right icons. While motion is on, the mouse pointer is a white dot via CSS `cursor: url(data:svg…)` (a real system cursor, so no lag), larger over clickable elements. The `⇊` button toggles gravity mode (section `SCHWERKRAFT / GRAVITY`): every single element in `GRAV_LEAVES` (chips, calendar days, clock digits, rows …) becomes an AABB body moved via inline `transform`; the `GRAV_PANELS` (cards with a background) fall as empty frames, moved via `position: relative` + `left/top` so they create no stacking context, and their contents compensate for the panel offset. Panel and contents ignore each other until they have separated once (`ignoreWith`). Re-rendered elements (bus, bookmarks, calendar, tasks) are rebound by selector + index in `gravSync()` (MutationObserver). Broad phase is sweep-and-prune on x; 24 solver iterations, mass = √area. `body.gravity-on` disables the tilt so the two don't fight. Don't give these widgets CSS animations with `fill-mode: both/forwards` — the filled `transform` would override both effects.

### Floating window motion

With motion on, `fwOpen`/`fwClose` fly the window out of / back into its button (`FW_ORIGIN`, Web Animations API; `w._closing` holds the running close animation, so `fwIsOpen` is false while closing). Title-bar dragging keeps physics state in `w._ph`: the window body bends in a curve behind the cursor like jelly (`fwApplyJelly`: an SVG `feDisplacementMap` filter per window whose map shifts each row by ~(y/h)², so the title bar stays straight; plus `scaleY` from the top edge with the inverse on the title bar) and glides with friction after a throw (`fwPhysStep`). Minimize/maximize use `fwFlip()` (FLIP animation).

### Loading intro

`#intro` (first element in `<body>`) shows a spinner, the time and a progress bar. Steps `images` (window load), `weather` and `bus` call `introDone(step)`; it hides after all steps finish (min 0.9 s, max 2.5 s) and then calls `playEntrance()` for the staggered widget fade-in. An inline `<head>` script sets `data-theme` early and adds `html.no-intro` when motion is off.

### Language (i18n)

All UI strings live in the `I18N` object (`de` / `en`) in `script.js`; read them with `t(key)`. Static markup uses `data-i18n` (text), `data-i18n-ph` (placeholder) and `data-i18n-title` (tooltip), applied by `applyStaticI18n()` (run at init and again on `DOMContentLoaded`, because the floating windows sit below the `<script>` tag). `setLanguage()` re-renders all dynamic widgets. Holiday names, quotes and the games are not translated.

### Bookmark rendering

`renderBookmarks()` reads `getCategoryOrder()` (merges saved order with current keys), sorts each category's links by click count descending (each `<a>` keeps its original index in `data-idx`, which the context menu uses), then injects drag-and-drop via `initDrag()`. Right-click on any bookmark chip opens a context menu (edit/delete) via an event-delegated `contextmenu` listener on the grid.

### Weather

Uses the [Open-Meteo](https://open-meteo.com/) public API — no API key required. Location is hard-coded to Aarau (lat `47.3925`, lon `8.0444`). One request (current + daily + hourly, 5 days) via `getWeatherData()` feeds both the weather week (`initWeatherWeek`, force-refreshed every 10 minutes) and the hourly detail window (`loadWeatherDetail`). The current weather code also drives `setWeatherFx()`: a `#weatherFx` canvas behind the content draws rain or snow (only while motion is on). Test with `index.html?wetter=regen|schnee|gewitter`. `weatherWarnings()` derives warnings for today/tomorrow from the same forecast (gusts, rain, snow, thunderstorm, ice, heat, frost; levels 1–3 after MeteoSwiss thresholds) and shows them at the top of the weather week — not official, the MeteoSwiss API has no CORS. Test with `?warnung=1`.

### Calendar

Holiday and freeday data is hard-coded in `script.js` as arrays of `{name, start, end}` / `{name, date}` objects covering 2025–2028 for the canton of Aargau / Swiss federal holidays. `renderCalendar` also calls `updateKWLabel()` (always the current week) and `updateNextHolidayCountdown()`.

### Bus widget

Bus line B2 (Aarau, Bahnhof → Aarau Rohr, Unterdorf). Live data from [transport.opendata.ch](https://transport.opendata.ch/) (`stationboard?id=8502996`, filtered to `number === '2'` and destination containing "Rohr"), fetched every 60 s while the tab is visible; includes delays (`+N`) and platform. Re-renders every 10 s. If live data is missing or older than 5 min, it falls back to the static `BUS_TIMES` timetable (weekdays only, no holiday handling). A green dot in the title means live data.

### Status lights

`checkLinkStatus()` (every 5 min while the tab is visible, first run 3 s after load) sends one `fetch(HEAD, mode: no-cors)` per bookmark origin, max. 6 in parallel, 6 s timeout. Any HTTP response = up (green dot, latency in the tooltip); network error/timeout = down (red pulsing dot) — this includes certificates the browser doesn't trust. `applyLinkStatus()` sets `.st-up`/`.st-down` on the chips and runs after every `renderBookmarks()`.

### Chess

Section between the Tetris `GAMES` entry and `TASCHENRECHNER` in `script.js` (German-only UI). Engine: alpha-beta + quiescence (`chSearch`, `chBestMove` with a root window of `2 × noise`). Opponents are the bots in `CH_BOTS` (Elo 250–1800; params `depth`, `q`, `noise`, `rand` = chance of a random move, `book` = plays `CH_OPENINGS` lines via `chBookMove`); `ch.level` holds the bot id, old `leicht/mittel/schwer` map via `CH_BOT_ALIAS`. `CH_LEVELS` is only used internally (hint = `mittel`).
- **Elo**: `chessElo` (`{r, best, n, hist}`, start 800, K = 40 for the first 20 rated games, then 20), updated in `chRecordGame()`. Undo or 💡 in a game vs. a bot sets `ch.unrated` (coach is allowed). Bot picker: `chShowBots()` (🤖 button / `B`), reuses the stats container (`chUI.view = 'bots'`).
- **Shop** (🛒 / `K`, vs. bots only): `CH_SPAWN` prices (pawn 10 … queen 70) are paid from `chessElo.r` (never below `CH_ELO_MIN` = 100). `chSpawn(sq)` drops a piece on an empty square as your move (SAN `♛@d4`, class `spawn`, excluded from accuracy); the history entry carries `spawn: cost`, so `chUndo` refunds via `chSpawnRefund`. Pieces are separate absolutely positioned elements keyed by ID (`ch.ids` parallel to `ch.b`), positioned with the CSS `translate` property (not `transform`, which `scale` would distort). Every move is classified asynchronously like chess.com (`chQueueClassify` → `ch.cls[i]`, accuracy in `ch.acc[i]`).
- **Input** (chess.com-style, section `Bedienung wie bei chess.com`): press lifts the piece (follows the cursor), drag + release = move, click = select + click target, click again = deselect. During the opponent's turn (bot/online) moves become a premove (`ch.premove`, `chPremoveMoves`, executed by `chTryPremoveSoon` after the opponent's move; auto-queen). Right mouse: drag = arrow (knight moves as L), click = square highlight, Shift/Ctrl/Alt = green/red/blue; stored in `chUI.marks`, cleared by any left click or when a move is played; right-click also cancels a drag or premove.
- **Stats** (📊 / `S`): `chRecordGame()` stores each finished game vs. the computer once (`ch.recorded`) after all own moves are classified — result, level, colour, accuracy, class counts, mistakes per phase — in `chessStats` (`{games: [...], puzzles: {tried, solved, streak, best, next}}`). `chRenderStats()` draws the view, which hides the board (`#gpanel-chess.ch-view-stats`). 🏳 = resign.
- **Coach** (🎓 / `C`, `chessCoach`): `chCoachExplain()` explains the last own move (threat reply, missed capture/mate, better move) with green/red arrows (`chRenderArrows`); `chHanging()` marks own pieces that are attacked and not sufficiently defended (`.ch-danger`).
- **Training** (mode `puzzle`): built-in `CH_PUZZLES` (FEN, `goal: mate|win`, `n` own moves) plus own mistakes/blunders saved in `chessMistakes`. Moves are validated by search (`chPzIsGood`), so alternative solutions count; the opponent replies with the best defence. The running game is parked in `chessGameMain` while training (both `CH_TRAIN` modes).
- **Openings** (mode `opening`, 📖 / `O`): `CH_OPENINGS` (side, lines as plain SAN strings with `{…}` comments after a move; each line should end with the learner's move), parsed and validated against the move generator by `chOpParse`. Stage `learn` shows an arrow + explanation for every move, `practice` is from memory (arrow after 2 misses). Wrong moves are undone (`chOpCheck`), the opponent plays the book move (`chOpReply`). Progress per line in `chessOpenings` (`{last, lines: {"oid:li": {seen, ok, fail, t}}}`); 3 clean practice runs = mastered. `chShowOpenings()` reuses the stats container (`chUI.view = 'openings'`). "▶ Weiterspielen" (`chOpPlayOn`) turns the position into a game vs. the computer (moves marked `book`).

### Online chess & Cloudflare

The project is its own git repo (pushed to a private GitHub repo, deployed by Cloudflare Workers Builds with `npx wrangler deploy` — no local Node.js). `wrangler.jsonc` (repo root) defines a Worker (`cloudflare/src/index.js`) that serves this folder as static assets and routes `/api/chess/<ROOM>` (WebSocket) to the Durable Object `ChessRoom` (`cloudflare/src/index.js`, hibernation API, SQLite-backed, rooms expire after 14 days). The room stores `{w, b (player tokens), moves (UCI), result, game}`; the first joiner picks the colour, the second gets the other, everyone else spectates. The server only checks turn order / ply / format, not chess legality. Private files never leave the PC: `.gitignore` and `.assetsignore` exclude `defaults.js`, the browser bookmark export and `bookmarks.private.js` (the built-in default bookmarks with internal company servers plus `STARTPAGE_WIKI_SEARCH`; `script.js` falls back to neutral links without it). **Never put internal URLs/hostnames into `script.js`, `index.html` or `style.css`** — they are public.

Client (section `ONLINE` in `script.js`, mode `online`, part of `CH_TRAIN`): `chOnlineStart(room)` → `chNetCreate(color)` / join via `?chess=ROOM` (`chNetFromUrl` on load). Per-room secret tokens in `chessNet`; on `file://` the server URL comes from `localStorage.chessServer`. Own moves are sent from `chPlay` (`chNetAfterMove`), remote moves are applied with `chNetApply` (UCI); `chNetOnState` rebuilds via replay when the server state differs (rematch swaps colours). Undo, hint, coach and the eval bar are disabled online; auto-reconnect with backoff.

### Search overlay

Activated by `Ctrl+K` or `/` (when not in an input). Supports three engines: Google, German Wikipedia, and an internal IT-Wiki. `Tab` cycles engines.

### Bookmark import

Settings → "Bookmarks & Kategorien exportieren" (`exportBookmarks()`) downloads `startpage-bookmarks-YYYY-MM-DD.json` (`{type: "startpage-bookmarks", version: 1, categoryOrder, bookmarks}`). The import button accepts that JSON (`importBookmarksJSON()`: OK = replace, Cancel = merge) or Netscape HTML files (exported from any browser). Everything imported goes through `sanitizeBookmarks()` (strings only, no `javascript:`/`data:` URLs); bookmark settings render names via `textContent`. `parseNetscapeBookmarks()` walks the `<DL>` tree recursively, flattening folder paths into category names separated by ` / `.
