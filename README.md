# Project Rex Center

Project Rex Center is a local-only Discord webhook dashboard with a holiday center, developer clock, Rex Studio project workspace, restore points, and an update log. All data stays in your browser (`localStorage`); there is no server and no account.

**Current version: V14.18.0**

### V14.18.0: Island takes over pop-ups
Pop-up messages and the saved tag move into the Island.

### V14.17.0: Island in the tour
Two new tour steps about the Island; the save tag moves into the Island on phones.

### V14.16.0: Customizable Island
Custom colors, size, shape, position, saved looks, sounds, quiet mode and 15 more app themes.

### V14.15.0: More themes
12 new app themes and 15 Island looks.

### V14.14.0: Desktop Island, activity panel, better preview
Live activity panel, bigger Island, richer live preview and a resizable split.

### V14.13.0: Update news in Discord
Optional "Tell my Discord" card posts what is new when an update is available or installed.

### V14.12.0: Nicer Island
Smooth morphing, live status, glow, three looks, swipe to open.

### V14.11.1: AI sleeps after each answer on phones
Frees graphics memory after every answer so phones stop crashing.

### V14.11.0: More Island
Scheduled countdown, problem alerts, quick actions pill and queue controls in the Island.

### V14.10.2: Safer AI on phones
Shorter answers, less memory and less redrawing on phones.

### V14.10.1: Island tells you about updates
Update available shows in the Island instead of the Home card; the Island also shows whenever the AI is answering.

### V14.10.0: Toolbox and Rex Island
A Toolbox page (webhook tester, send queue, variables, emoji and Discord time) plus a Dynamic-Island-style pill for phones (in-app imitation; not the real iPhone one).

### V14.9.0: New update area
A Rex-style update page (hero card, clear status, big Check/Install button, switches) that matches the new Ask AI look. Apple and Classic layouts are still available from a switch at the bottom.

### V14.8.0: AI tools
Rex helper, builder fix-it buttons (spelling, shorter, translate...), say-it-in-words scheduling, server text helpers and Christmas fun (gift ideas into the Gift List, Secret Santa notes, story scenes). Uses the same free local AI as Ask AI; results are always reviewed before use.

### V14.7.0: Ask AI polish
Built-in AI auto-starts once downloaded, an "Improve the message in my builder" shortcut, tidier answers, Discord character counters, and a crash guard so a phone that runs out of memory does not crash-loop (safe model, no auto-start).

### V14.6.0: Built-in AI
Ask AI can now run a small open model inside the page with WebGPU (WebLLM, Apache-2.0, bundled in lib/). No app or account; the model downloads once from Hugging Face and is cached in the browser. Needs Chrome or Edge with WebGPU.

### V14.5.0: Ask Ollama
A free, local chat page and message writer that use Ollama running on your own computer (default http://localhost:11434). Nothing is sent anywhere else. Needs Ollama installed, a pulled model and OLLAMA_ORIGINS set to your site address; works best in Chrome, Edge or Firefox on the same computer.

### V14.4.0: Update experience
A plain Apple-style update screen (logo and one thin bar), an Apple-style Software Update page in Settings with Automatic Updates and Restore Point switches (classic layout still available), Check for updates with a progress bar, and a Release history timeline.

### V14.3.0: Christmas update
Christmas countdown, Gift List and Secret Santa drawer and Gingerbread House Builder on Home, countdown post for Discord, six Christmas templates, Yuletide and Snowfall looks, festive trail snow.

### V14.2.0: New looks
Four new looks: Aurora, Sunset, Cosmos and Holo, and the first leaked photo in Rex Insider (Insider items can now carry a photo from icons/insider/).

### V14.1.0: Seasons Four and Five
The Emberwild and The Moonwood for Story Mode, a Home "Jump back in" row, a livelier trail with effects and collectible Trail finds, and a better Update Center (safety check, live countdown, update search).

### V14.0.1: Bottom bar fixes
More button icon stays visible after customizing; All Features opens from the menu.

### V14.0.0: The big update
All Features finder, un-hidden pages, customizable phone bottom bar, Data Health 2.0 (score, protection, real storage, safe cleanup).

### V13.18.0: Watch-style pairing screen
Viewfinder with a snapping frame, manual code entry, and a particle sphere on the sender.

### V13.17.0: Fast link
Scan one code with any camera and the data downloads straight from your computer (WebRTC through the free public PeerJS broker; offline stream fallback).

### V13.16.0: Link your phone
Point a camera at an animated cloud of codes to move your Rex data between devices. Free, no account, nothing uploaded.

### V13.15.0: Change everything + plugins
Swap Rex for your own mascot, themes, backgrounds, fonts, colors, effects, and free data-only plugins (themes, templates, stickers, music) for the Cutscene Maker.

### V13.14.0: Cutscene Maker, the visual editor
A big live preview, a shot list, undo/redo, quick-start templates, and objects (your own pictures, emoji, text, Rex) you drag, resize and turn right on the preview.

### V13.13.2: Cutscene Maker in the sidebar
A Cutscene Maker button in the Rex Studio group opens the maker from anywhere.

### V13.13.1: Webhook fix
The Cutscene Maker's Send to Discord box now finds the webhooks saved in your current workspace.

### V13.13.0: Cinematic trailers + Keepsake collection
Every update now plays its own trailer, and all keepsakes from all seasons live on one page. Also a Surprise me look button and a busiest-day Analytics fact.

### V13.11.1: Update card
The "update available" card has an aligned header, a version badge, a tidy change list and bigger buttons.

### V13.11.0: Looks
Six new looks (1900, Midnight Neon, Ocean, Forest, Sakura, Terminal) and a card grid with live previews in Settings → Appearance → Look.

### V13.10.3: Update screen
Every change listed at once, tips in their own line, one percent badge, steady background on phones.

### V13.10.2: Analytics fix
The 7-day chart is visible again with counts, weekday labels match your date, and Details is cleaner.

### V13.10.1: Season time fix
Season Two and Three now follow the live Dev Clock and resume counting if it ever gets stuck.

### V13.10.0: Story Mode Season Three
The Starfall Isles: a sky voyage with 12 places, scenes, keepsakes. Seasons now unlock in order: finish Season One (100 h) for Season Two, finish Season Two for Season Three. Anyone who already began a season keeps it.

### V13.9.0: Story Mode Season Two
The Frostline: a new winter trail with 12 places, 12 scenes with choices, 12 keepsakes, its own backpack and journal. Unlocks at Mossy Creek (3 h) and counts focus time from the day you begin.

### V13.8.0: Rex Insider newsroom
Search across everything, a latest-release spotlight, a Since-your-last-visit note, a roadmap board, saved items, month-grouped release history with filters and Copy notes.

### V13.7.0: Story Mode, the bigger story
Chapters, a scene with a choice at every place, a backpack of keepsakes, a journal, a Daily Trail with small bonus miles, and Rex talking to you.

### V13.6.2: Link styles and real-buttons guide
Choose row, list or box for buttons shown as links; a free step-by-step guide for application webhooks that show real buttons.

### V13.6.1: Buttons fix
Buttons are requested the way Discord needs; if a webhook cannot show them they are added as links under the message.

### V13.6.0: Discord-style preview, Home and Launchpad
Live preview looks like a real Discord message (dark/light, desktop/phone, APP tag, embeds, variables filled in). Home, Dashboard and Launchpad redesigned.

### V13.5.0: First message in the guided setup
The welcome guide (name, webhook, test) gains a step to send your first real message; new command Send my first message.

### V13.4.0: Send history with Resend
Failed sends are kept with a plain-language reason; Resend, Send again, Retry all failed, All/Failed/Sent tabs.

### V13.3.1: Compact Update Center
Slimmer banner and cards; options fold out. Behavior unchanged.

### V13.3.0: Polish
Keyboard skip link and focus outline, missing labels added, bigger tap targets, reduced-motion support, and a recent-problems list in Data Health.

### V13.2.1: Update screens redesign
New look for the Updating screen, the Install window and the Update Center. Behavior is unchanged: nothing installs without Update Now.

### V13.2.0 (RexOS 28): Backup, Data Health and Webhook upgrades
Backup status is checked at every open and shown the same everywhere; overdue backups are made automatically; failures are reported with Try again; optional cleanup (ON/OFF, days) only removes old automatic copies and always keeps the newest good one. New Data Health page scans and repairs safely (safety backup first, quarantine box, no deletions). Webhook builder gains variables, limits check, starter colors, Test all and clearer errors. All free and local.

## Files
- `index.html` — page structure and embedded CSS
- `js/01-main.js` — main application logic (webhooks, scheduling, testing events, profile, weather, appearance)
- `js/02-clock-and-changelog.js` — developer clock and the Update Log (release history lives here)
- `js/03-holidays.js` — holiday center, themes, effects, and the Holiday Bot
- `js/04-studio-and-restore.js` — Rex Studio, Project Notebook, Knowledge Base, Automation Lab, Task Center, System Monitor, and Restore Points
- `js/05-v11-features.js` — Rex Backup, Achievements, Pomodoro, and the install-app card
- `js/06-v11-1-mobile-update.js`, `css/v11-1.css` — phone menu + bottom bar, Settings section tabs, and the full-screen progress screen
- `js/08-rex-day.js` — the Home "Rex's day" card
- `js/07-update-center.js`, `css/v11-5.css` — the safe update engine (check / detect / install) and its card in Settings → App & Updates, Settings search, safer reset and webhook-free export
- `tools/make-version.js`, `tools/check-release.js` — build `version.json` (with file list, fingerprint and full history) and sanity-check a release
- `version.json` — what the website has published (the deploy workflow rewrites it from `APP_VERSION` and the Update Log)
- `manifest.webmanifest`, `sw.js`, `icons/` — make Rex installable, and keep a saved copy of the installed version (see below)
- `.github/workflows/pages.yml` — checks the JavaScript and publishes the site to GitHub Pages

The scripts load in numeric order and share globals (for example `esc()` and `APP_VERSION` from `01-main.js`), so keep the order in `index.html`.

## Run locally (VS Code)
1. Open this folder in VS Code and install the recommended **Live Server** extension.
2. Right-click `index.html` → **Open with Live Server**.

## Put it on GitHub
```bash
git init
git add .
git commit -m "Project Rex Center V11.1.0"
git branch -M main
git remote add origin https://github.com/RunnerOz/Project-Rex.git
git push -u origin main
```
Then on GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**. Every push to `main` re-checks the scripts and redeploys. Your site will be at `https://runneroz.github.io/Project-Rex/`.

Notes:
- Free GitHub accounts need a **public** repo for Pages. That is fine because Rex keeps webhook URLs in each visitor's own browser, not in the repo. **Never paste a real Discord webhook URL into the code or commit an exported backup**; `.gitignore` blocks the usual backup file names. If a webhook leaks, delete it in Discord and create a new one.
- When you release a new version, update `APP_VERSION` in `js/01-main.js`, add an entry at the top of `CHANGELOG` in `js/02-clock-and-changelog.js`, and the title/sidebar labels in `index.html`.

## Known limits
- Scheduled messages and the Holiday Bot only run while the page is open in a browser.
- Browser storage can be cleared or full; use **Restore Points → Export** for a backup before major changes.
- Restore Points restore saved browser data, not the app code; to roll back code use `git checkout` on an older commit.

## V13.1.0 — Hubs (shown as RexOS 28; real version 13.1.0)
- New js/42-hubs.js: sidebar entries for Seasons & Quests (quests, events, holidays, insider), Play (arcade, room, pals, story) and Daily (focusrooms, reminders, journal, garden); the other pages are hidden in the sidebar (class hub-hide) and reached from a tab bar above the page, the Launchpad, the palette and search. The hub entry opens the first page and stays highlighted on its other pages. No page, data or storage changed.

## V13.0.0 — RexOS 28 (shown as RexOS 28; real version 13.0.0)
- New js/41-journal-garden.js: Rex Journal (mood, win, note, streak, month calendar, a week ago) and Habit Garden (up to 5 habits, plant stages by streak, thirsty not reset). Daily Plan (top 3) on the Today card in js/39-today.js. New Rex Quests for both. Own storage keys rex2000_journal, rex2001_garden, rex2002_plan. The visible number is 28 via SHOWN_VERSION; APP_VERSION stays the real 13.0.0.

## V12.18.0 — Easy to open (shown as RexOS 27; real version 12.18.0)
- New js/40-daily.js and Daily Reminders page: up to 6 reminders (name, time, days, target page), in-app banner with snooze, optional system notification, catch-up for 45 minutes. ?go= quick-open links and manifest icon shortcuts. Install nudge card on Home. Own storage key rex1800_remind. Reminders only fire while Rex is open.

## V12.17.0 — Today card and polish pass (shown as RexOS 27; real version 12.17.0)
- New js/39-today.js: a read-only Today card under the Rex welcome on Home (next scheduled message, focus today, quests, coins, quick actions). CSS polish: bigger phone tap targets, odd last Home card spans the row, gentle page fade-in (off with reduced motion), clearer focus outlines. No data or storage changes.

## V12.16.0 — Focus Rooms (shown as RexOS 27; names: RexOS on both; real version 12.16.0)
- New Focus Rooms page and js/38-focus-rooms.js: four live canvas rooms (rain window, fireplace, night sky, aurora), 15/25/45/60 minute timer, pause/resume/end, reload-safe session, optional browser-made soft sound (off by default), stats, coins (1 per 5 min, 12 per session, 40 per day) and two new Rex Quests. Own storage key rex1600_focus. Nothing is sent anywhere.

## V12.15.0 — RexOS 27 (names: RexOS 27 on computers, RexOS 27 Go on phones)
- New design layer css/rexos27.css (scoped to html.os27): glass surfaces, floating dock, capsule tab bar, big titles, amber accent, light and dark. New js/37-rexos27.js: Launchpad (every page as an app), tab bar icons, RexOS wordmark, and the Look switch (RexOS 27 / Classic) in Settings → Appearance. Storage key rex1500_look. No feature or data changed.

## V12.14.0 — Rex Quests (names: Questline on computers, Quest on phones)
- New Rex Quests page: 3 daily and 2 weekly goals picked per day/week (only from features you have unlocked), claim for coins, daily bonus and streak. Counts from numbers Rex already keeps; own storage key rex1400_quests; nothing leaves the device.

## V12.13.1 — Preparing step (names: Prelude on computers, Prime on phones)
- Update Now now opens a Preparing screen (real download progress, release notes, step checklist, cancel with button or Esc) before the install screen; the install reuses the checked download. Small World Clock fixes. Updates still never install by themselves.

## V12.13.0 — World Clock (names: Meridian on computers, Zone on phones)
- New World Clock page: pin up to 4 teammates, see local time, ahead/behind, working/awake/asleep, a 24-hour strip, a look-ahead slider and the next time everyone is in working hours. Uses the browser's Intl time zone data (offline, DST-aware). Own storage key rex1313_wclock.

## V12.12.4 — Install area polish (names: Landing on computers, Land on phones)
- Finish screen after an update redesigned (version path, grouped typed changes, Got it / Trailer / Update Log); the trailer waits for it. "Install Rex as an app" card is platform-aware with numbered steps. Install mechanics untouched.

## V12.12.3 — Update timeline (names: Milestone on computers, Mark on phones)
- Settings → App & Updates → Update timeline: reads the install records the Update Center already keeps (`rex115_installs`, newest 30) and shows them grouped by month with notes and a trailer replay. Writes nothing.

## V12.12.2 — Update Trailer 2.0 (names: Premiere on computers, Reel on phones)
- Story-style parts with highlight cards, summary, optional "coming next" teaser (from the saved announcement), pause/back/forward/jump, optional browser-made sound (off by default). Reduced motion still gets the still card.

## V12.12.1 — Update Center look (names: Gleam on computers, Shine on phones)
- Settings → App & Updates redesigned: status banner, version chips, tiles. Behaviour unchanged.

## V12.12.0 — Rex Pals and the Daily Mystery Egg (names: Hatch on computers, Peep on phones)
- 16 pals (6 gifts for progress, 10 from the daily egg), naming, up to 3 visiting Rex's Room. Egg: ~50% coins, ~25% room item, ~25% pal; one per local day, no streak penalty. Data in `rex1312_pals`.

## V12.11.0 — Rex Arcade and Rex's Room (names: Arcade on computers, Play on phones)
- Arcade: Memory Match (unlocks at 15 min Dev Clock), Reaction Test (1 h), Rex Runner (3 h). Coins capped at 100/day. Room: items bought with coins or earned from Story Mode, achievements and sessions; Rex sleeps at night and cheers after a 25+ minute session. Data in `rex1311_play`.

## V12.10.1 — Plugin gallery (names: Gallery on computers, Pick on phones)
- One-click gallery of built-in plugins; new blocks `timer`, `habits`, `progress`; "Copy to share" plus Paste JSON for sharing. Same safety rules (data only, no scripts, no remote loading).

## V12.10.0 — Language, plugins and notification center (names: Babel on computers, Hola on phones)
- **Language:** English, Español, Français, Português (Settings → General). Bundled in `js/i18n-data.js`; machine translations, main screens only. Saved in `rex1300_lang`.
- **Plugins:** declarative JSON only (no scripts, no remote loading); see "How to write a plugin" on the Plugins page. Saved in `rex1300_plugins`.
- **Notifications:** grouping, topic/type filters, search, snooze, mark all read. Saved in `rex1300_notif`.

## V12.9.9 — Missed-message report (names: Rewind on computers, Recap on phones)
- `js/01-main.js` `tickSchedule()`: asks `RexMissed.hold(s, W, now)` for every due message and has a re-entrancy guard (`schedBusy`) so two ticks never send the same message twice.
- `js/27-missed-messages.js`: a pending message overdue by more than the grace period (default 10 min) is held. Modes in Settings → Alerts: ask (default), send late automatically (old behaviour), skip automatically. Cards `#msHome` / `#msSched` list held messages with Send now / Skip / Send all / Skip all. Skip = status `cancelled` (same as Cancel); Send now sets `s.release = true` and runs the scheduler. Own key `rex1299_missed` = {mode, grace, log, notified}.
- No `next-update.json` in this release (available as soon as it is deployed).

## V12.9.8 — Story Mode + Update Trailer (names: Odyssey on computers, Quest on phones)
- `js/25-story-mode.js`: new page `#view-story` (sidebar: Rex Studio → Story Mode). Reads `rex_dev_clock_data` (sum of session durations + the live session), 12 places at 0/1/3/6/10/15/22/30/40/55/75/100 hours, SVG map (desktop) and list (phones). Own key `rex1298_story` {seen, visited, maxH, news}; places stay reached via `maxH`. First run records existing progress without celebrating. Toast on a new place (checked every 30 s while visible).
- `js/26-update-trailer.js`: first load of a newer version plays an animated trailer from `RexLogParts.CHANGELOG` (skip: button/Esc/click; reduced-motion = still card; never in automated browsers or on fresh installs; Settings → App & Updates card to turn off/replay). Key `rex1298_trailer` {last, off}.
- No `next-update.json` in this release (no scheduled hold).

## V12.9.7 — Welcome + guided first webhook (names: Hello on computers, Hey on phones)
- `js/24-welcome.js`: on a brand-new install (flag `window.__rexFreshInstall`, set in `js/20-tour-shortcuts.js`; never in automated browsers) a 3-step window asks for a name (saved to `state.profile.username`), guides the first webhook (link check in plain words, saved like Add Webhook, test message via `fetch`, clear Discord error explanations) and offers the tour. Skippable (Esc / Skip for now). Existing users get only a dismissible Home card (`#wzHome`). Palette commands: "Guided first webhook", "Change what Rex calls me". Own key: `rex1297_welcome`.
- `css/v12.css`: fixed `.ul { display:block }` (from 12.9.0), which overrode `.view { display:none }` and showed the Update Log under every page once opened; now `.ul.active` / `.ul:not(.active)`.
- `next-update.json`: `at` 2026-10-19T16:00:00Z = 12:00 PM US Eastern (EDT).

## V12.9.6 — Home update card, Remind me later, steadier Update Log (names: Herald on computers, Nudge on phones)
- `js/22-update-log-plus.js`: release bodies are built lazily (`fillBody`), searching auto-opens at most 3 cards, `renderChangelog` has a re-entrancy guard and a plain-list fallback, and a crash flag (`rex1296_ulguard`, set while drawing, cleared 2.5 s later) makes the next visit use a light view (4 releases, no achievements grid) with a "Use full view" button.
- `js/23-next-update.js`: the Update Log fetches the announcement at most once a minute.
- `js/07-update-center.js`: `confirmModal({later:true})` adds "Remind me later" (1 hour, `remindLater`) to the install window.
- `next-update.json`: `at` 2026-10-19T02:00:00Z = 10:00 PM US Eastern (EDT), so the deploy workflow derives `releaseAt` and holds the release until then.
- `paintHomeCard()` in `js/07-update-center.js` replaces the one-line Home banner with a card (names, summary, top 3 changes, Install…, Read all notes, Remind me later menu). Snooze is stored in `rex130_remind` `{version, until}`; it hides only the card and the red dot/title/app badge, only for that version, and never installs. `RexUpd.remindLater(ms|'tomorrow')`, `RexUpd.remindNow()`. CSS `.uh-*` in `css/v12.css`.

## V12.9.5 — Install window (names: Gateway on computers, Door on phones)
- `installDialog()` in `js/07-update-center.js` builds the new confirmation (version chips with names, What's New from the manifest history, three steps, restore-point switch); `confirmModal` accepts `head` and `check.sub`. `version.json` names are kept in `S.latest.names`. CSS: `.ucx-*` in `css/v12.css`. Install still only happens on pressing Install.

## V12.9.4 — Scheduled-release test (names: Zero on computers, Go on phones)
- Version bump and Update Log entry only; used to try `tools/release-at.sh` with a real hold-back.

## V12.9.3 — Scheduled releases (names: Hourglass on computers, Sand on phones)
- **Hold-back:** `check()` in `js/07-update-center.js` reads an optional `releaseAt` (ISO string or epoch ms) from `version.json`. If it is in the future and the version is newer than the installed one, the manifest is NOT stored as `S.latest` (so no update is offered and Update Now is unavailable); instead `RexNextUpdate.announce()` saves it as `held` in `rex129_nextupd` and the countdown shows. At the time, `js/23-next-update.js` `autoCheck()` runs `RexUpd.check(false)` (retrying ~every 45 s, max 8) and the normal Update Center flow takes over. Device clock based; only 12.9.3+ holds back.
- `tools/make-version.js` now also writes `names` (from `RELEASE_NAMES`) into `version.json`.
- `tools/release-at.sh +10` or `"YYYY-MM-DD HH:MM"` (run in the site folder after copying the release in): adds `releaseAt` to `version.json` and writes `next-update.json` (version, name, summary) so the countdown shows before the time. Works with macOS (BSD `date`) and Linux; needs `perl`.
- Because the deploy workflow regenerates `version.json`, `tools/make-version.js` now copies the time from `next-update.json` into `releaseAt` whenever that file's `version` equals APP_VERSION (so the hold-back survives deployment). Always write `at` with an explicit zone (`...Z`): the workflow runs in UTC. A stale `next-update.json` for an older time is harmless.

## V12.9.2 — Countdown fixes (names: Chime on computers, Ding on phones)
- `js/23-next-update.js`: re-checks every 3 min while visible (30 s timer, 3 min throttle), on focus/visibility (if >30 s since the last check) and after `RexUpd.check`; `parseAt()` accepts `YYYY-MM-DD HH:MM` (local), ISO with/without zone, epoch ms; saves `status` (`ok|none|bad|error`), `reason`, `checked` in `rex129_nextupd`; `#nuLogStatus` line in the Update Log explains an empty state and has Check now.

## V12.9.1 — Tick / Tock (small countdown test release)
- Update Center "Running version" row also shows the release date/time (from `RexLogParts.CHANGELOG`). Names: Tick on computers, Tock on phones.
- `js/23-next-update.js` `autoCheck()`: once the announced time passes, runs one `RexUpd.check(false)` (version.json only, never installs; skipped when automatic checks are off; once per announced release via `checkedFor` in `rex129_nextupd`).

## V12.9.0 — Update Log redesign (names: Chronicle on computers, Ledger on phones)
- `js/23-next-update.js` (+ `.nu-*` in `css/v12.css`, `tools/set-next-update.js`): optional countdown to the NEXT release. Publish a small `next-update.json` at the site root (`{version, at (ISO), name:{computer,phone}, title, teaser}`; make it with `node tools/set-next-update.js 12.10.0 "2026-10-24 12:00" --computer X --phone Y`; delete it or run with `--clear` after the release). It is not part of the release fingerprint, so publishing it needs no new version. Rex fetches it with `?__rexnet=1` (the service worker passes that straight to the network), at most every 20 min and not when automatic update checks are off; a 404 means nothing is shown; the last good copy is kept in `rex129_nextupd`. It hides itself once the announced version is running or 3 days after the time. It never downloads or installs.
- `js/22-update-log-plus.js` rebuilds the `#view-changelog` markup once and replaces `window.renderChangelog` / `renderChangelogSoon`. It reuses the old log's pieces through `window.RexLogParts` (exported at the end of the Update Log block in `js/02-clock-and-changelog.js`): `CHANGELOG`, `openReleaseDetails`, `copyReleaseLink`, seen-list helpers and `renderUpdateAchievements`. Kept ids/classes other code and tests rely on: `changelogSearch`, `changelogFilters` (`button[data-filter]`), `rexUnseenFilter`, `rexRefreshUpdateLog`, `rexLogMore`, `rexFeaturedRelease`, `rexUpdateLogCurrent/Status/Version`, `.rex-update-version-card`. Styles: `.ul-*` at the end of `css/v12.css`. No per-card banners or blur (phone memory); releases draw 8 at a time. Summary falls back to the first feature for old releases that have none. A visitor with an empty seen-list sees only the newest 3 as NEW (display only).

## V12.8.1 — Live Event reminders (names: Max on computers, Rex on phones)
- Release names: `RELEASE_NAMES` in `js/01-main.js` maps each version to `{computer, phone}` (phone = width ≤ 820px); `releaseLabel()` builds "V12.8.1 Max". Add one line per release; `tools/check-release.js` fails without it.
- `js/21-event-reminders.js` + `.evr-*` styles in `css/v12.css`. Banner container `#evRemBox` (after the topbar) shows up to 2 due reminders; settings and the list of dismissed reminders live in one key, `rex128_evrem` (`{on,start,ending,leadH,seen:{"<instanceId>:start|end":ts}}`), included in the "events" backup section. Rules: *start* reminders only within 24 h of an event starting; *end* reminders when `end - now <= min(leadH, duration/2)`; hidden events skipped; re-checked every 30 s, on focus and on tab return; opening Live Events marks the shown ones as seen. Uses `RexEvents.allInst()` / `_state()` read-only. Settings card is injected into the Alerts tab by wrapping `showView('settings')`. No push notifications.

## V12.7.0 — Full backup & restore, first-run tour, shortcuts search
- `js/19-full-backup.js`: Settings → Data card. File format `project-rex-full-backup` v1 = `{format, formatVersion, app, created, webhookUrlsIncluded, sections, keyCount, data:{localStorageKey: rawString}}`. Sections are defined in `SECTIONS` (add a key there to include new data; any other `rex*`/`projectRex*` key falls in "Other"). Never included: `rex115_*` (update machinery), `rex127_prerestore`, `rex127_restored`, first-seen/last-download/last-reminder markers. Restore validates the file (size, keys, JSON shape), previews, writes only ticked sections (no deletes), keeps an undo copy in `rex127_prerestore`, sets `window.__rexResetting` so the page auto-save cannot overwrite it, then reloads. Also reads old `project-rex-restore-point` exports. `js/04-studio-and-restore.js` `restorePoint()` now sets the same flag (fixes a bug where Restore Points restores of the main data were overwritten by auto-save).
- `js/20-tour-shortcuts.js`: tour steps in `STEPS`; auto-starts only when there is no `rex110_first_seen`, no saved appearance and no `rex127_tour` (new install), never when `navigator.webdriver` is set. Shortcuts list data in `SHORT`; it also lists `COMMANDS`. Palette commands: "Take the tour", "Keyboard shortcuts".

## V12.6.0 — Live Events on the Holiday Calendar
- `js/18-calendar-events.js` + styles at the end of `css/v12.css`. A MutationObserver on `#holCal` decorates each redraw: bars/emoji on event days, a "Live Events this month" list in `#holLegend`, and event cards in `#holCalSelected` (wraps `window.holCalendarDay`). Reads `RexEvents.allInst()` and `RexEvents._state()` only. Switch saved in `rex126_calev`.

## V12.5.0 — Funny Live Events + Insider button fix
- `js/11-live-events.js`: sixteen funny bonus events appended to `EV` (41 total); effects in `js/03-holidays.js` `FX_PRESETS` and the Effect Lab list. Movable dates are computed (Napping Day, Donut Day, Ice Cream Day).
- `js/12-rex-insider.js`: announcement links accept `tab` (`featured`, `soon`, `dev`, `history`, `holiday`) so "See what is coming" opens Coming Soon. Example in `js/insider-data.js`.

## V12.4.0 — Global search, Update Log on phones, nine more Live Events
- `js/17-global-search.js`: overrides `filterPalette` / `renderPaletteList` so the Ctrl/Cmd+K palette also searches pages, projects, project tasks, notebook entries, KB notes, tasks, workflows, templates, drafts, webhook names (never URLs) and Live Events. Read-only. Result groups are built in `collect()`; to add a source, push another group there.
- Update Log (`js/02-clock-and-changelog.js`): draws 8 releases at a time (`BATCH`), no start-up draw unless the page is showing, debounced search, try/catch with a Try again button; `css/v12.css` removes blur layers, shadows and entry animations on phones.
- `js/11-live-events.js`: nine new entries at the end of the `EV` table (25 events now). Dates are computed (Lunar New Year uses the `LNY` table for 2025–2035, then falls back to Feb 1). New effects (`lanterns, pi, rocket, dogs, bugs, pirate, coffee, code`) are in `js/03-holidays.js` `FX_PRESETS` and the Effect Lab list. To add an event, copy an entry in `EV`.

## V12.3.1 — Fixed Live Events dates
- Removed the Schedule card (date editor) and its handlers from `js/11-live-events.js`. `inst()` no longer reads `rexev1_config.over`; old saved overrides stay in storage but are ignored. Dates come only from each event's `win()` in the `EV` table.

## V12.3.0 — Achievements 2.0
- `js/16-achievements-plus.js` + styles at the end of `css/v12.css`. Replaces `RexV110.renderAchievements` (05-v11-features.js now also exports `ACH`, `metrics`, `evaluateAchievements`). Adds a Platinum tier (`PLAT` table), 4 new achievements (`NEW`), 6 secret ones (`SECRET`), categories, points (10/25/50/100 per tier; 20 single; 100 secret) and levels (`level = floor(sqrt(xp/40)) + 1`). To add one, edit those arrays. Storage: reads `rex110_achievements` (unchanged) and writes only `rex163_ach`. First run seeds silently (no toast flood).

## V12.2.0 — Profile upgrade
- `js/15-profile-plus.js` + styles at the end of `css/v12.css`. Wraps `renderProfile()` (read-only): builds a two-column layout once by moving the existing cards (all ids/handlers kept), adds hero chips, Profile strength (10 real fields), Rewards shelf (reads `rexev1_*` via `RexEvents`) and Workspace at a glance (reads `rex101_*`, `rex121_favs`). It never writes to any storage key.

## V12.1.0 — Favorites
- `js/14-favorites.js`: star buttons beside sidebar items (wrapped in `.nav-row`), a Favorites group at the top, Alt+1…8, palette command. Storage: `rex121_favs` (array of page names, validated against the real sidebar on load, max 8). Dashboard Quick links list favorites first.

## V12.0.0 — UI revamp
- `css/v12.css`: design tokens (dark deep-navy palette, refined light palette), buttons, cards, forms, modals, toasts, focus rings; loaded last and driven by the existing CSS variables, so Appearance settings, holiday colours and light/dark keep working.
- Sidebar rebuilt in `index.html` (`.sb12`): grouped, collapsible, SVG icons, compact mode, Rex footer. Every `data-view` button is unchanged, so navigation code is untouched. "Update Center" opens Settings → App & Updates (`RexUpd.open()`); there is still no separate Update Center page.
- `js/13-v12-shell.js`: group collapse (`rex12_nav`), compact sidebar (`rex12_compact`) and the Dashboard overview, which reads only real saved data (`rex101_projects`, `rex101_notes`, `rex101_restore_points`, `rex101_tasks`, `rex101_activity`, the workspace's webhooks, `RexEvents`, `RexInsider`).
- New icon set in `icons/` (SVG + PNG, maskable and Apple touch versions) and `icons/rex-mascot.svg` used in the sidebar and dashboard.
- Theme: new installs start dark. `toggleTheme()` now also saves to the Appearance key (previously the sun/moon button did not survive a reload).

## V11.7.0 — Rex Insider
- `js/12-rex-insider.js` + `css/v11-7.css` + `js/insider-data.js`. Five tabs (Featured, Coming Soon, Development, Release History, Event Previews). Release History reads `RexReleases` (the existing Update Log); Event Previews reads `RexEvents` (read-only) and links into Holiday Live Events, so nothing from Live Events is duplicated. Only storage written: `rexins1_seen` (ids of read announcements).

### Adding Rex Insider announcements
1. Open `js/insider-data.js`. It has four lists: `featured` (news), `coming` (roadmap), `dev` (progress notes) and `holiday` (preview settings and a note per event key).
2. Copy an existing item, give it a **new unique `id`**, a `date` (YYYY-MM-DD), `title` and `body` (plain text). Optional: `pinned: true`, `link: { label, view: 'events' }` or `{ label, url: 'https://…' }`, `hideAfter: 'YYYY-MM-DD'`, `draft: true`.
3. Release History fills itself from the Update Log (`CHANGELOG` in `js/02-clock-and-changelog.js`), so just keep adding release entries as usual.
4. Commit and push. Users get the new announcements when they press **Update Now** (updates stay manual). Check the syntax with `node --check js/insider-data.js`.

## V11.6.0 — Holiday Live Events
- `js/11-live-events.js` + `css/v11-6.css`: one data-driven event engine (16 events). Status is computed from the device clock in LOCAL time (upcoming / active / archived; instances for last year, this year and next year), so movable dates (Easter, Thanksgiving, Memorial Day) are right for any year and a deployed event starts without an app update. Schedules can be overridden per event instance in Live Events → Settings (`rexev1_config`).
- Storage is separate and namespaced: `rexev1_progress` (items, claimed rewards, flags, Advent doors, gratitude notes), `rexev1_config`, `rexev1_prefs`. Nothing else is read or written, no migration, no deletion. "Reset all data" removes them with the other `rex*` keys; the regular data export does not include them (Settings → Live Events has a download button).
- Collectibles are appended as the last element of 20 approved pages (never over controls; Webhook Builder, Settings, Testing, Restore and System Monitor are excluded). Positions are deterministic per event instance (seeded shuffle), so every device agrees where they are.
- Effects: `03-holidays.js` gained `RexFxPresets` (15 new Effect Lab styles reused by events) and a non-persistent `__rexEventFx` hook. Priority: Effect Lab (if on) → event layers (if the user ticked them) → holiday glyph → theme. Reduced motion / animations-off disable all animated effects.
- Honest limits: device clock and time zone decide everything (no server, no cross-device sync); First Day of Summer/Fall use fixed date windows around the solstice/equinox rather than astronomical times; the Project Rex anniversary bonus event is not included; artwork is emoji + CSS; archived hunts cannot be played again (finds, stories and rewards are kept).

## V11.5.5 — Small tidy-up
- Shortcuts list updated (Alt+N, focus sound); `?` no longer fires while a dropdown or Rex dialog is focused; late-night greeting.

## V11.5.4 — Focus sounds
- `js/10-focus-sounds.js`: Rain / Brown / White / Wind noise generated with Web Audio on the Dev Clock page, with volume and a stop timer. Never autoplays. Preferences in `rex1154_sound`.

## V11.5.3 — Quick Capture
- `js/09-quick-capture.js`: Alt+N / palette / Home button opens a quick note that saves into the Knowledge Base list (`rex101_notes`). Rex's day gained a 7-day focus chart and a streak.

## V11.5.2 — Rex's day
- New Home card (`js/08-rex-day.js`): Rex's mood follows today's Dev Clock focus time and messages sent, with a goal bar, open-task count and a Pet Rex button (stores only the count in `rex1152_pets`).

## V11.5.1 — Update Center removed, bug fixes
- The Update Center page is removed. Everything lives in **Settings → App & Updates**: status, Check for Updates, Update Now (asks first), release notes, update preferences, and Go back / Repair / diagnostics. Safe-update behaviour below is unchanged.
- Fixed: the "Update notifications" switch now works (one notification per new version); exports use the real version in the file name.

## V11.5.0 — Safe updates, Update Center, better Settings
**Refreshing or reopening Rex never installs an update or touches your data.**

How it works now
- Rex runs from a *saved copy* of the version you installed (service worker caches `rex-release-<version>`, plus a small `rex-control` entry that says which one is active). Reload, refresh, reopen and relaunch all show that saved copy.
- **Check** (`Check for Updates` or `Auto Check`) only reads `version.json` from the website. **Detected** = the published version is newer than the saved one. **Install** happens only when you press **Update Now** and confirm. Auto Check never installs; it can be switched off in Update Settings.
- Install = download every file of the new release into a new cache, check each file, check the fingerprint (`build` in `version.json`) and that `APP_VERSION` matches, re-read `version.json` to make sure nothing changed mid-download, then switch the active pointer and restart. If any step fails, the partial download is deleted, the old version keeps running, and an error says why.
- **Go back** switches to the previous saved copy (Update Settings). **Repair** deletes saved copies and reloads from the website (data untouched).
- Saved data (`localStorage`) keeps the same keys and formats as 11.4.0. New keys: `rex115_prefs`, `rex115_latest`, `rex115_last_ok`, `rex115_installs`.
- Where the Update Log gets its data: the `CHANGELOG` list in `js/02-clock-and-changelog.js` is the single source. `tools/make-version.js` publishes it (all releases) into `version.json`; the Update Center merges that with the local list, so releases newer than your running copy appear there before you install them.

Honest limits of a static site on GitHub Pages
- A **hard refresh** (Ctrl/Cmd+Shift+R) bypasses every service worker, so the browser loads whatever is hosted right now. Rex shows a note in the Update Center when the running tab and the saved copy differ; a normal reload returns to the saved copy.
- The **first visit** (nothing saved yet), browsers without service workers, some private windows, and `file://` copies load whatever the website serves. Moving from 11.4.0 to 11.5.0 is the one-time exception: 11.4.0 always loaded the newest site, so your first load of 11.5.0 happens by itself, then it is saved.
- Browsers can clear cached copies when storage is low. Rex notices and saves the running version again (if it is still the published one).
- GitHub Pages caches files for a few minutes after a deploy; Rex's installer fetches with cache-busting and verifies the fingerprint, so a half-published deploy is rejected rather than installed.

Releasing
1. Bump `APP_VERSION` in `js/01-main.js`; add the entry at the top of `CHANGELOG` (newest first, `summary` optional; `size: 'big'|'small'` optional).
2. Update the version labels in `index.html`.
3. `node tools/make-version.js && node tools/check-release.js` (the workflow also does this).
4. Commit and push to `main`. Do not edit `sw.js` for a normal release; it is version-independent.

Deploy to GitHub Pages: unzip over your local clone of the repo (keep `.git`), `git add -A && git commit -m "Project Rex Center V11.5.0" && git push`. The existing Pages workflow publishes it.

Webhook safety: **Settings → Data → Export without webhook URLs** and **Copy diagnostics** strip Discord webhook links. The normal export and Rex Backup files contain your webhook URLs, so never commit or share them.

## V11.1.0 — Phone layout, Settings, Update button, new icon
- **Phones**: slim top bar, slide-out menu (☰) with full names, and a bottom tab bar (Home, Webhooks, Holidays, Clock, More).
- **Settings** is split into sections: Appearance, General, Alerts, Weather, Data, App & Updates.
- **Counts and history** (V11.4.0): the red dot shows how many updates are waiting, and Settings keeps an Update history of what you installed and when.
- **Skip ahead**: if you missed several updates, Settings shows every one you are behind, with what each added, and one **Install all** button jumps straight to the newest (it includes the older ones). `version.json` is now generated by `tools/make-version.js` from `APP_VERSION` and the `CHANGELOG`, so you only write the Update Log entry; do not edit `version.json` by hand.
- **Big vs small updates**: a release that changes the major or minor number (11.1.x to 11.2.0, 12.0.0) shows the Apple-style screen for about 3 minutes; a patch (11.2.0 to 11.2.1) shows it for about 1 minute. Add `"size": "big"` or `"small"` to `version.json` to force one.
- **Red dots**: a red dot appears on the ☰ button, the bottom More tab, Settings in the menu, and the App & Updates chip while an update is waiting.
- **Go back**: Rex saves a copy of each version it runs (the newest two) in browser storage. Settings → App & Updates → **Go back to vX** switches to the previous one without touching your data; **Update now** returns to the newest. It works on the hosted site only, and first becomes available after the update following V11.2.0.
- **Update screen**: shows the time now, elapsed time, when it should finish, and a What's new list (from `changes` in `version.json`). After the reload a short "Rex is now vX" card shows what changed. Edit the `changes` list in `version.json` each release.
- **Update button** (Settings → App & Updates): reads `version.json` from the website, shows what is new, and **Update now** reloads with the newest files. Rex also checks quietly on open. (Superseded in V11.5.0: see the Update Center above.) Your data stays in the browser. It only works on the hosted site, not from a local file.
- **New icon**: `icons/rex-icon.svg` is the source; PNG sizes are in `icons/`. On an installed phone app you may need to remove and re-add it to see the new icon.
- Releasing: bump `APP_VERSION` in `js/01-main.js`, add a `CHANGELOG` entry, update the labels in `index.html`, (no `sw.js` change is needed since V11.5.0). The workflow generates `version.json`.

## V11.0.0 — Rex Backup, Achievements, Pomodoro, installable app
- **Rex Backup** (sidebar → Rex Backup): automatic daily backups stored in this browser (newest 5), **Download backup file**, **Restore from a file**, and a reminder to download a file. Automatic backups live in browser storage, so a downloaded file is the real safety copy.
- **Achievements** (sidebar → Achievements): 16 achievements with Bronze/Silver/Gold tiers computed from your real data. Nothing leaves your browser.
- **Pomodoro** (Dev Clock page): focus and break timer with notifications, sound, and a weekly summary. It is separate from the Dev Clock stopwatch.
- **Install as an app** (Settings): works on the hosted https site (GitHub Pages), not when `index.html` is opened as a file. `sw.js` keeps a copy for offline use. (From V11.5.0 it serves the saved installed version instead of fetching fresh files.)
- Fixed restore points that saved copies of each other and grew huge; old ones are cleaned automatically.
- Releasing: bump `APP_VERSION` in `js/01-main.js`, add a `CHANGELOG` entry in `js/02-clock-and-changelog.js`, update the version labels in `index.html`, and change `CACHE` in `sw.js`.

## V10.4.1 — Compact Holiday calendar
- Fixed the oversized Holiday Calendar (day cells were 62px tall); the calendar is now compact. The spotlight card is no longer oversized: on wide screens the Upcoming list sits under it with the calendar on the right, and on smaller screens everything stacks.

## V10.4.0 — Holiday Center upgrades
- ⭐ Favorites: tap ☆ on a holiday, then use the Favorites filter.
- 📅 Add to calendar: per-holiday `.ics` download, plus **Export .ics** for the next 12 months (works with Apple, Google, and Outlook calendars).
- ✏️ Edit custom holidays in place (name, date, emoji, description, theme, falling symbol, yearly repeat).
- The Upcoming list now covers the next 12 months with a **Show more** button instead of stopping at 14 rows.

## V10.3.4 fixes
- Page title, sidebar, status line, About card, Home card, and `APP_VERSION` now all report the same version; Restore Points record the real version.
- Fixed the holiday ⓘ button failing on descriptions with apostrophes.
- Friend names, status text, avatars, and custom ping labels are escaped before display (a shared profile code can no longer inject HTML).
- Added the missing V10.3.1 release and made the LATEST tag automatic.

# Release notes

## V10.0.0 major visual refresh
- Refreshed sidebar, navigation states, workspace switcher, top bar, cards, statistics, form controls, and modal styling.
- Improved responsive navigation and added reduced-motion accessibility support.
- Existing app features and JavaScript file order are preserved.


## Profile additions
- Add your role, current project, favorite tools, optional region/timezone, a goal, skills you are learning, and interests from **Profile → Edit Profile**.
- Profile details are stored in the app’s existing local save data. Share codes can carry these profile fields to friends when you choose to share a code.
- Region/timezone is optional; avoid putting sensitive personal information in a shareable profile.


### Holiday Center UI refresh (V10.0.0)
- Restyled holiday cards, filters, upcoming-holiday rows, countdown badges, calendar days, seasonal theme previews, bot settings, and custom holiday form.
- Kept existing Holiday Center controls and behavior; this is a presentation-focused update.


## Holiday Center Festive Edition
- Added an overview row showing the next upcoming holiday, the number of visible holidays still to come this month, and the number of saved custom holidays.
- Added search for holiday names, categories, and descriptions; category filters and hidden-holiday controls remain available.
- Added colorful responsive overview cards and a clearer search field.
- Existing holiday theme controls, calendar, descriptions, custom holiday storage, reminders, and bot settings remain in the existing module.
- JavaScript syntax and archive integrity should be checked after packaging; the app still requires hands-on browser testing for full interaction verification.


## Holiday Studio
- Create custom holidays with a name, emoji, date, description, and yearly-repeat option.
- Preview the holiday card live while editing and select a seasonal theme.
- Custom holiday data continues to use the existing local holiday storage.
- Existing built-in holidays, calendar, reminders, theme effects, and Holiday Bot controls are retained.


## Update Log gallery additions (V10.0.0)
- Added a featured latest-release panel above the version history.
- Added per-release collapse/expand controls and direct-link copy buttons.
- Added a local NEW marker that disappears after opening a release's details; the marker is stored in this browser only.
- Kept the existing release history, keyword search, and type filters.
- Release notes describe the changes recorded in the app; the gallery does not invent a separate roadmap.


### V10.0.0 release history
- Update cards open a dedicated in-app release details page.
- Details pages include the full recorded changelog, categorized feature highlights, improvements, fixes, and removals.
- Optional screenshots are supported through each release entry’s `screenshots` array; no screenshot assets are bundled by default.
- The release page includes a return-to-log action and a copy-release-link action.

## V10.1.0 additions
- Rex Studio: local project organizer with status tracking.
- Knowledge Base: searchable local notes, tutorials, snippets, and references.
- Automation Lab: workflow planning cards only; these do not run in the background.
- Task Center: local tasks with priority, due dates, and completion state.
- System Monitor: lightweight local checks for key page elements and browser storage.
- Restore Points: manual browser-data snapshots, restore with a safety snapshot, and JSON backup import/export.

Restore Points restore saved browser data/settings, not the app's HTML/JavaScript version. To roll back app code, reopen the ZIP for the older release.


### Rex Studio project workspace (V10.1.0)
- Project cards support emoji icons, optional cover-image URLs, pinning, status, and per-project task lists.
- Project progress bars are calculated from completed project tasks; a project marked Complete displays 100%.
- Recent activity records project creation, edits, status changes, pins, and task changes in local browser storage.
- Cover images use image URLs; they are not uploaded to a server.

## V10.1.0 update
- Updated the Update Log to record the V10.1.0 Studio suite and its features.
- Added a Project Notebook inside each Rex Studio project. Notebook entries can be categorized as Note, Useful link, Reference image, Code snippet, or Decision, with an optional title, URL, and text content.
- Notebook entries are saved with their project in browser local storage. Reference images are linked by URL rather than uploaded as files.


## V10.2.0 — Bug fixes only
- Fixed Project Notebook discoverability with a dedicated sidebar page.
- Added a project selector to access each project's notebook from one place.
- Improved notebook form layout and navigation labels.
- Updated version labels and release notes to V10.2.0.
- This version is limited to bug fixes and usability corrections, not new feature areas.


## V10.3.0 — Profile Dashboard
- Added profile accent and compact-card preferences stored locally.
- Added profile-only JSON export/import with validation and confirmation.
- Import affects profile fields only; it does not replace projects, notebooks, or the rest of app state.


## V10.3.1 — Profile Center Fixes
- Fixed resilience for older/partial profile data and nested preferences.
- Improved profile-only backup validation and safer settings import.
- Improved profile export download timing for Safari.
- Refined profile cards, responsive spacing, compact mode, focus states, and accent styling.
- Kept project data and Project Notebook content outside profile-only imports.


### V10.3.2 — Edit Profile Refresh
- Rebuilt the Edit Profile layout for desktop and mobile, with a clearer live preview and sticky save actions.
- Added a live profile-completion meter, avatar clear/random actions, banner reset, and copyable profile summary.
- Limited profiles to 8 links and validate URL schemes before saving.
- Fixed the editor pre-filling an empty current-project field with a placeholder value.


## V10.3.3 Update Log fixes
- Fixed hard-coded V10.2.0 labels in the Update Log header/current-release badge.
- Synced visible release labels with the newest entry in the bundled changelog.
- Added a Refresh Log control and a startup render fallback.


## V10.3.4 — Home page current update
- Added a Current Update card to the Home page showing the installed version.
- Clicking the card opens the Update Log.
- Synchronized the app version constant and release history to V10.3.4.
