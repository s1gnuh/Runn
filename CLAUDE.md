# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A running-log PWA for general runners ("RUNN · Nhật ký chạy"; each user's data lives only in their own browser, no accounts) in vanilla HTML/CSS/JS — **no framework, no bundler, no build step** — plus a handful of Vercel serverless functions for push reminders. UI language and code comments are Vietnamese; keep both that way.

## Commands

```bash
npx serve                 # or: python -m http.server
```

Open `http://localhost:<port>/index.html`. There is no build, no test suite and no linter — verification is manual in the browser.

`api/` only runs on Vercel (`npm install` only matters for those functions). Locally the app detects no server and falls back to local reminders; everything else works.

Deploy = `git push` to `main` (Vercel Git integration). Env-var changes need a **Redeploy** — Vercel only loads them at deployment creation.

```bash
curl -X POST https://<project>.vercel.app/api/test-push -H "Authorization: Bearer <CRON_SECRET>"
curl https://<project>.vercel.app/api/cron -H "Authorization: Bearer <CRON_SECRET>"
npx web-push generate-vapid-keys
```

## Module system

Every file in `js/` is an IIFE assigned to a global, taking its dependencies as arguments:

```js
window.Blocks = (function (Core, Templates) { 'use strict'; … })(window.Core, window.Templates);
```

Each HTML page lists only the modules it needs, in dependency order, via `<script src>`. **Order in the HTML is the dependency graph** — `i18n.js` and `lang-en.js` first (core.js depends on `I18n`), then `core.js` and `nav.js`, then data modules, then the page controller last.

Two kinds of module:

- **Library modules** (`i18n`, `lang-en`, `core`, `templates`, `blocks`, `races`, `race-form`, `runlog`, `goals`, `shoes`, `predict`, `adapt`, `load`, `weather`, `charts`, `vision`, `backup`, `strava`, `notify`, `migrate`, `nav`) export an object and have no side effects beyond that.
- `js/templates.js` also holds the goal-based plan **generator** (`Templates.generate`): it emits the same shape as the level templates (`days` with `role`, `weeks` with `e/l/q`), saved under `app-templates` with `gen: true`, so Blocks/Adapt/plan page need no special casing. `RaceForm.save` with `templateId === RaceForm.GEN` is the only entry point; it drops orphaned generated templates.
- `js/strava.js` parses a Strava archive's `activities.csv` into run records (`Strava.parse` → `plan` against the existing log → `save`). It is only loaded by `settings.html`; the duplicate rule (same date, under 150 m apart) and the metre-vs-display distance column sniffing live there, not in the page controller.
- Push payload (`api/subscribe.js` → Redis → `api/cron.js`) may carry `wx: {lat, lon, hour}` (rounded, opt-in via `Weather.setPush`), `bk` (last backup date) and per-day `type`/`pace`; `cron.js` can send two notifications in one run (session reminder + backup reminder, the latter paced by `bkNext` stored on the subscription record); `lib/heat.js` duplicates the heat table of `js/weather.js` for Node — change both together.
- `sw.js` handles `POST ./share` (Web Share Target) by stashing files in cache `bn27-share` and redirecting to `log.html?share=1`; `log-page.js` also drains an offline queue (`app-pending`) for Gemini reads / weather on `online`.
- **Page controllers** (`dashboard.js` for index, and `*-page.js`) export nothing, end in a self-calling `boot()`, and own all DOM for their page. Each `boot()` calls `C.registerSW()` and `C.lockOrientation()`.

Races are created on the home page but edited / deleted on their own `race.html`; both go through `js/race-form.js` (`RaceForm.save` / `remove`), which also owns attaching, swapping or dropping a race's block — don't reimplement that per page.

The stats page also switches section on a horizontal swipe (bound at the end of `bindViews`); it ignores anything inside `.tbl`, `.ai-chips`, the open menu and form controls, so horizontally scrolling areas keep working.

Adding a section to `stats.html` means three places: the markup with `data-view="<id>"`, an entry in `VIEWS` (plus its glyph in `SV_ICON`) and a render call in `renderAll()` of `js/stats-page.js`. The dropdown, the prev/next pager and `stats.html#<id>` links all come from `VIEWS`.

Page → controller map: `index.html`→`dashboard.js`, `plan.html`→`plan-page.js`, `log.html`→`log-page.js`, `stats.html`→`stats-page.js`, `settings.html`→`settings-page.js`, `race.html`→`race-page.js`.

### Adding or renaming a JS file requires three edits

1. `<script src>` in every HTML page that needs it, in the right position.
2. The `CORE` array in `sw.js` (precache list).
3. **Bump `CACHE` in `sw.js`** (`bn27-cache-vNN`). The service worker is stale-while-revalidate for html/css/js/json, so without a version bump returning users keep the old shell. Bump it for any meaningful change, not just new files.

Missing step 2 or 3 is the usual cause of "my change didn't show up".

## Language (vi / en)

The code and every UI string stay **Vietnamese**; English is a DOM-level layer. `js/i18n.js` (choice in `localStorage['app-lang']`, a first-run picker `#lang-welcome` when unset, switching reloads the page) translates text nodes and `placeholder`/`title`/`aria-label`/`alt` on load and through a MutationObserver, using `js/lang-en.js`: exact pairs plus `{x}` patterns (`{n}`/`{k}`/`{p}` only match numbers; `{n|one|many}` plurals). Compound strings are split on ` · `, `; `, ` — `, `, ` and sentences; results with no Vietnamese left win.

- **Any new or changed UI string needs an entry in `lang-en.js`**, otherwise it shows in Vietnamese in English mode. Logic must not depend on translated text (e.g. `log-page.js` matches Vietnamese error messages — that keeps working because translation is display-only).
- Wrap user content (notes, AI answers) in `translate="no"` so it isn't "translated". `SKIP` tags (`script`, `style`, `textarea`, `code`, `noscript`) drop their **contents** from translation but their own `placeholder`/`title` are still translated — that is what `e !== node` in `blocked()` is for.
- Things the dictionary can't disambiguate are handled in code via `Core.EN`: `Core.WDS` (T2/Mon), `Core.monthShort`, `Core.MONTHS`, `Core.dec` (decimal `.` in English), `Core.LOCALE`, `fmtDuration`. Gemini gets `langNote()` in `vision.js` to answer in English. Strings outside the DOM go through `I18n.t()` (`alert`/`confirm`/`prompt` are wrapped; `notify.js` uses it).
- Plan content (session titles, descriptions, week notes in `templates.js`, generated plans included) is translated **clause by clause**: descriptions are built from fixed clauses joined by `, ` / `. `, and each clause has an entry. Adding or rewording a clause in `templates.js` needs a matching entry; check all plans by running every template + `generate()` variant through `I18n.t` in Node.
- Push notifications: the app sends `lang` with the subscription and session titles already translated (`notify.js`); `lib/text.js` holds the server's fixed strings and picks `rest-tips.json` / `rest-tips.en.json`; `lib/heat.js` `advice(wx, day, lang)`. The service worker's background reminder reads translated titles from the `msg` field of `state.json`. `quotes.js` is English in both languages.

## Data model

| Concept | Meaning | Storage |
| --- | --- | --- |
| Template | Shape of a training cycle (weeks, phases, easy/quality/long volume) — **no dates** | `localStorage['app-templates']` |
| Block | One application of a template to a race: start date, 3/4-session mode, custom day offsets, done ticks, notes, edits | `localStorage['app-blocks']` |
| Race | A milestone: name, date, distance, targets, pace zones; optionally linked to one block | `localStorage['app-races']` |
| Run | One run/walk, optionally with photo blob, optionally linked to a session | IndexedDB `bn-runs` |
| Goal | Personal target (km/week, sessions/week, km/month, bike km/week, time goal) | `localStorage['app-goals']` |
| Shoes | Pairs + retire threshold | `localStorage['app-shoes']`, `app-shoe-def` |

Other keys: `app-last-backup`, `app-backup-snooze` (home-page nudge), `app-backup-nudge` (next local push reminder), `app-start-done` (first-run guide dismissed), `app-lang`, `app-theme`, `app-gemini-key`, `app-gemini-model`, `app-ai-report`, `app-adapt-auto`, `app-stats-vol`, `app-stats-pace`, `app-stats-view`, `app-migrated-v2`. `bn27-*` keys are the **legacy** schema — read-only, consumed once by `js/migrate.js` and deliberately never deleted.

Rules that matter when touching this:

- **Templates are immutable from the UI.** Per-block changes go in `block.edits[sid]` (overrides `type`/`title`/`d`/`km`), `block.removed[sid]`, and `block.adj[sid]` (why an auto-adjustment happened). `Blocks.sessionsOf()` is what merges template + edits + removals; always read sessions through it rather than reconstructing them.
- **Session identity** is `Blocks.sessionId(wi, k)` → `'w' + wi + k` (week index + day key). It is the key for `done`, `notes`, `edits`, `removed`, `adj` and for linking a run to a session. Changing a template's day keys orphans saved data — the level-based templates use different keys from the legacy `periodized-12w` (`mon`/`wed`/`fri`/`sun`) precisely for that reason.
- **Derived values are never stored**: PRs, streak, shoe mileage, weekly km series, the year wrap-up and race predictions are all recomputed from `bn-runs` on each render (`RunLog.computePRs`, `computeStreak`, `Shoes.usage`, `Predict.compute`). So editing or deleting a run self-corrects everything. Don't add caches for these.
- **Run `kind`** is `run` / `walk` / `bike` / `other`. Decide what counts where through the `RunLog` predicates, not ad-hoc `kind` checks: `countsKm(r)` (km/week, goals, total km, week streak: excludes walk and bike), `countsDay(r)` / `activeDays()` (day streak: excludes walk only, so bike keeps the streak), `usesShoes(kind)` (run and walk only). Predict, PRs, pace trend, fitness and load filter on `kind === 'run'`. Bike still stores `pace` as min/km; the UI converts to km/h (`RunLog.speedOf` / `speedText`, and `secFrom`/`textFrom` in `log-page.js`), so the record and backup format are unchanged. The bike weekly goal (`bike_weekly_km`, at most one: `Goals.setBikeGoal` / `bikeGoal` / `bikeWeekStreak`) measures with `RunLog.isBike` through the optional `keep` filter of `weekTotals` / `kmBetween` / `computeWeekStreak`; it is deliberately not part of `Goals.weekRule`, so it never affects the running week streak.
- `migrate.js` runs once, guarded by `app-migrated-v2`, and only from pages that load it (`index.html`, `stats.html`). Opening `race.html` alone will not migrate legacy data.
- `Core.store` swallows all localStorage errors and returns fallbacks — never assume a write succeeded.

## Conventions

- **ES5 only**: `var`, `function`, no arrow functions / `let` / template literals / classes in `js/` and in the HTML inline scripts. (`api/` and `lib/` are Node and do use `const`/arrow/async.)
- DOM is built by string concatenation into `innerHTML`. **Every interpolated value goes through `Core.esc()`**; `Charts` tooltips use `textContent` for the same reason.
- `style.css` is one ~66 KB file, section-commented (`/* ===== Lịch tập: lịch tháng ===== */`). Colors, corner radii (`--r-xs`…`--r-pill`), font sizes (`--fs-xs`…`--fs-lg` for body text, `--ds-sm`…`--ds-xl` for display numbers) and shadows (`--shadow-1`…`--shadow-3`, `--bar-sheen`) are all CSS custom properties on `:root`. **Use the tokens, not raw px/rgba.**

  **One palette, one place.** Every colour literal lives in the `--x` / `--d-x` pair table at the top of `style.css` (`--x` = light, `--d-x` = dark). The two dark blocks — `@media (prefers-color-scheme: dark) :root:not([data-theme="light"])` and `:root[data-theme="dark"]` — only map `--x: var(--d-x)` and must stay identical to each other; they hold no colour literals, so edit colours in the table, never there. (CSS cannot OR a media condition with a selector, hence the two blocks.)

  **Three background tiers, two border weights, three elevations.** Backgrounds: `--bg` (page) < `--sunken` (wells inside a card: inputs, tables, nested cards) < `--surface` (raised card). Borders: `--hairline` divides *inside* a card, `--line` wraps a card and outlines form fields (keep `--line` on anything clickable — `--sunken` alone is too faint to mark a hit target). Shadows: flat is the default; `--shadow-1` content cards, `--shadow-2` the hero card, `--shadow-3` floating layers (menu, toast, tooltip). Structure should read from tonal steps, not from extra rules and shadows.

  **Colour is data, in three tiers per session type.** `--easy` / `--quality` / `--long` / `--rest` are *ink* (text, dots, strokes, badges); `--easy-fill` etc. are *solid* (anything whose filled area encodes a value: chart bars, heat cells, progress fills, legend swatches that must match them); `--easy-bg` etc. are *wash* (chip backgrounds, flash states). Pick the tier by role, not by what looks right. `--brand-grad` is identity only — logo, splash, wrap-up progress — never a button. Chip ink-on-wash is held at WCAG AA (4.5:1) in both modes, which is why `--quality` is a burnt `#AD4E0B` and not a candy orange: at 11px no lighter orange clears AA on a light tint.

  **Motion goes through tokens too**: `--dur-1` touch feedback, `--dur-2` state change, `--dur-3` card entrance, `--dur-4` counters and the progress ring; `--ease-out` (never overshoots), `--ease-soft`, `--stagger`. Two hard rules. **Only animate `opacity`, `transform`, `stroke-dashoffset` and `clip-path`** — anything else makes the browser recompute layout every frame, and this app runs on weak phones. **Every animation needs a `prefers-reduced-motion: reduce` branch**; there are already several in `style.css`, so match that discipline rather than adding the ninth unguarded one. Easings must not overshoot (`cubic-bezier(…, 1.3)` reads as a toy); the only two exceptions are the splash logo and the first-run language icon, where a 1.1 overshoot is a deliberate one-off flourish. Radii scale with padding: 12–15px padding takes `--r-sm`, 18px+ takes `--r-md`, and only `.next` and modals take `--r-lg`.

  **Celebrations go through `Core.FX.party(tier, anchor)`** (6 tiers in `core.js`, canvas `#fx`, on every page). It fires on marking a session done, and — from `log-page.js` `milestoneOf()` — on a new personal record or on crossing a 7/30/100/365-day streak. Only one burst per save, at the highest applicable tier, and a milestone toast replaces the plain "saved" toast. Any new celebration string needs a `lang-en.js` entry and must avoid ` · `, `; `, ` — ` and `, `, since `I18n.t` splits compound strings on those. Each page has a tiny inline script before the stylesheet that applies `app-theme` to avoid a flash.
- Charts are hand-rolled HTML/SVG in `js/charts.js` (columns, heatmap, hbars, spark, table, paceLine) — no chart library. They share one tooltip driven by `data-tip-h` / `data-tip` attributes.
- Portrait-only: `manifest.json` orientation, `Core.lockOrientation()` (fails silently outside installed PWAs — expected), plus a `.orient-lock` CSS overlay as the real backstop.
- Text selection/copy is deliberately blocked app-wide in `core.js`, with inputs/textareas exempted.
- Bottom nav is rendered by `js/nav.js` from one `ITEMS` array; pages only need an empty `<nav id="navbar">`. `race.html` counts as the "home" branch. It also emits `.nav-ind`, the active-tab bar: `nav.js` only passes the tab index and the item count as `--n` / `--c`, CSS computes the position. `nav.js` remembers the tab you left in `sessionStorage['nav-at']`, draws the bar there, then sets `--n` to the current tab two frames later so a `transform` transition slides it; `Nav.render()` must run once per page or the second call reads back its own write. **No cross-document View Transitions** — tried and removed: the browser snapshots the whole page first (input is blocked meanwhile), the navbar's `backdrop-filter` is re-resolved on the last frame (a visible jolt), and on weak phones it adds up to lag. For the same reason there is no `backdrop-filter` on `.navbar`, `.tabs` or `.sv-btn`. Entrance effects (`Core.stagger`, count-up from 0, `sweepRing`, `Charts.drawLine`) run only on the **first** visit of each page per session (`sessionStorage['fx-seen:<page>']`, `Core.calm()`, `html.fx-calm`): replaying them on every tab switch reads as lag. Values that change on the page itself still count.
 Charts do the same trick for lines — `Charts.drawLine()` measures `getTotalLength()` after insertion and adds `.ch-draw`, so the pace line draws itself.

## Serverless side (`api/`, `lib/`)

- `vapid.js` (public key), `subscribe.js` (save/delete subscription + today's sessions), `cron.js` (daily push, guarded by `Bearer CRON_SECRET`), `test-push.js`, `health.js` (config check — reports env-var **names** only, never values).
- `lib/store.js` wraps Upstash Redis over REST and **sniffs env-var names** (`KV_REST_API_*`, `UPSTASH_REDIS_REST_*`, prefixed variants, excluding `READ_ONLY` tokens) because Vercel names them differently depending on how the store was connected. Max 50 subscriptions.
- Cron is `30 23 * * *` UTC = 06:30 Vietnam. Vercel Hobby allows **one cron run per day**, so `cron.js` deliberately ignores the user's chosen hour — gating on it would mean never sending. Changing push time means editing `vercel.json`.
- `sw.js` must never cache `/api/` — it bypasses cache explicitly, and regressing that previously made `/api/health` report stale failures.
- Photos never leave the device. Only session dates/titles/done flags, timezone and the push endpoint go to Redis. The Gemini key lives in `localStorage`, is sent straight to Google, and is intentionally excluded from backup JSON.

## Gemini usage (`js/vision.js`)

Called directly from the browser to `generativelanguage.googleapis.com` (no proxy), default model `gemini-3.5-flash-lite`, `temperature: 0` with a forced 3-field JSON schema; images are downscaled to ~960px before upload. Used for Strava-screenshot OCR and for the AI report on the stats page. **The report prompt is fed numbers the app already computed** (`Predict`) so the model only narrates — keep it that way rather than letting it do arithmetic.

## README

`README.md` (Vietnamese, the main one) and `README.en.md` (English translation, UI labels quoted in Vietnamese with a translation) cover the same content section for section, with a language switcher at the top of each. When you change behavior they document, update **both**. Screenshots live in `docs/screenshots/` (780×1688, i.e. 390×844 at 2×). Trust the source over the README.
