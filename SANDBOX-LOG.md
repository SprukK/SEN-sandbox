# SEN Sandbox — Change Log

UI-only fork of SEN Ballistics Main (SprukK/SEN-Balistic-Calculator). Physics, formulas, drag tables, solvers, device protocols and the storage schema are never changed here; `tests/runtests.js` runs unchanged as the guard.
Versions: `V{Main base}-r{n}`. Deploy set per release: `RTI-SEN-Ballistic-Calculator-V{x}-redesign.html` + `index.html` (byte-identical) + `sw.js` (CACHE bumped) + this file. Newest entry on top.

---

## V2.18.1-r8-redesign — swipe down closes sheets; no pull-to-refresh on an open sheet

**Owner request (2026-12-08).** Sheets show a handle, which in every other app means "swipe down to close" — here the swipe reloaded the page instead.

**Change (UI only).**
- **Swipe to close:** drag the handle down, or drag the sheet down when it is scrolled to the top. Past a quarter of the sheet (at least 80 px, at most 200 px) or a quick flick, it slides away and closes the same way as ✕ / Back; a shorter drag springs back. Inputs, the range tape and the clock keep their own gestures; with reduced motion it closes without the slide.
- **No reload:** while a sheet is open, `html`/`body` get `overscroll-behavior-y: contain`, so the browser's pull-to-refresh can't fire. Scrolling inside a long sheet works as before.

**Tests.** New `swipetest.js` (real Chromium, real touch events, 412 and 780 px): 18 / 18. `skin10test.js` 83 → 85.

**Verify.** Every suite in `tests/README.md` green except `bcmigtest.js` 10/1 (pre-existing on Main V2.18.1).

## V2.18.1-r7-redesign — Weather chip: "Weather now" (Manual · Live · copy from external sensor · copy from zero)

**Owner request (2026-12-08).** The Shoot chip "Air" becomes "Weather" and opens a page to type the current weather, with the options Manual · Live · Copy from external sensor · Copy from zero. Owner ruling (decision card): Live follows a connected weather sensor, as Live wind follows the Calypso.

**Change (UI + one weather profile; no physics change).**
- **Chip:** Rifle · Ammo · **Weather**; a tap opens *Weather now*.
- **Weather now:** Manual | Live switch; temperature, humidity, pressure with **Station / Sea level (QNH)** and the altitude that QNH needs (fields in the Settings units, stored canonical, decimal comma accepted). *Copy from external sensor* fills the fields from one reading; *Copy from zero* fills them from the rifle's zero conditions (station pressure). *Use this weather* saves it as the weather profile "Weather now · hh:mm" (`wx-sen-now`) and makes it the session's current weather, so Shoot, Plan, dope cards and exports use it like any profile. QNH is converted to station pressure by the ICAO atmosphere as everywhere (1022 hPa at 298 m → 986.40 hPa). Out-of-range values and a QNH without an altitude are refused with the reason.
- **Live:** follows a connected weather sensor; each reading updates the session. None of the supported devices reports air yet (the Calypso gives wind only; the FX chrono's environment sensors are not decoded — LAB-03), so Live and Copy from external sensor say so and stay on Manual. A future driver only adds itself to `U_WX_SENSORS` and calls `uWxLive()`.
- Saved weather profiles, Same as zero and the built-in presets (worst case, local average) are still under Gear → Weather now.

**Tests.** `skin10test.js` 71 → 83 (sheet and options, Live / copy without a sensor, a simulated sensor for copy and Live, copy from zero, QNH without altitude refused, typed QNH → ICAO station pressure in the session, chip text, imperial units).

**Verify.** Every suite in `tests/README.md` green except `bcmigtest.js` 10/1 (pre-existing on Main V2.18.1). Chromium 412 / 780 px, XL text and sun mode: no sideways scroll, no console errors.

**Files.** `index.html`, `RTI-SEN-Ballistic-Calculator-V2.18.1-r7-redesign.html`, `sw.js` (CACHE `sen-sandbox-v2.18.1-r7-redesign`), `tests/skin10test.js`, this file, `README.md`.

---

## V2.18.1-r6-redesign — Skin 10 on the setup pages (Profiles, Layouts, Settings) + two skin candidates

**Owner request (2026-12-08).** Last of the three restyle releases; with it every page is on Skin 10. Owner ruling 2026-12-06: keep the two Gemini designs as skin candidates.

**Change (UI only; no physics, data or wiring change).**
- The page layer (`.u-pg`) now also covers Profiles, Layouts and Settings. Profile and layout rows are tiles (name in the text face, details in mono, the one in use outlined); Settings' switches are segmented controls; the colour rows fit the card at every text size.
- **Skins page:** Reticle Vector and Topo Field are listed as coming candidates next to the other five (not selectable yet). Their elevation / wind colours are too close in lightness for colour-blind use and get fixed before either is built.

**Tests.** `skin10test.js` 70 → 71 (every tool page on the layer — only Shoot, Plan, Gear, Reticle and Skins keep their own Skin 10 markup; the two candidates listed and disabled).

**Verify.** Every suite in `tests/README.md` green except `bcmigtest.js` 10/1 (pre-existing on Main V2.18.1). `rendertest.js` caught a 2 px overflow of the colour rows at XL text — fixed before release. Chromium 412 / 780 px at normal and XL text on all 18 pages: no sideways scroll, no console errors; sun mode checked.

**Files.** `index.html`, `RTI-SEN-Ballistic-Calculator-V2.18.1-r6-redesign.html`, `sw.js` (CACHE `sen-sandbox-v2.18.1-r6-redesign`), `tests/skin10test.js`, this file, `README.md`.

---

## V2.18.1-r5-redesign — Skin 10 on the advanced pages (Trajectory, Shot solver, Stability, Bench, Formulas)

**Owner request (2026-12-08).** Second of the three restyle releases (plan agreed with r4).

**Change (UI only; no physics, data or wiring change).**
- The r4 page layer (`.u-pg`) now also covers Trajectory, Shot solver, Stability, Design Bench and Formulas; the Bench and Stability results in the inner screen's right pane keep the look.
- **Result tiles:** two columns on a phone; the first main answer (clicks on Trajectory, elevation on the Solver, drift on Wind) gets a double tile. Numbers scale to their tile, so long values such as a 1:20.0″ twist or a four-decimal BC are never cut.
- **Trajectory drop table on a phone:** one block per range — clicks (big) and mrad, then drop · Mach · velocity, then MOA · energy · time of flight. Every column stays visible with no sideways swipe; the current range is outlined, the zero row says "zero". Wider screens keep the table.

**Tests.** `skin10test.js` 68 → 70 (layer on the five pages, Profiles / Layouts untouched, drop-table rows keep all nine cells).

**Verify.** Every suite in `tests/README.md` green except `bcmigtest.js` 10/1 (pre-existing on Main V2.18.1). Chromium 412 / 780 px (dark and sun): no sideways scroll, no console errors.

**Files.** `index.html`, `RTI-SEN-Ballistic-Calculator-V2.18.1-r5-redesign.html`, `sw.js` (CACHE `sen-sandbox-v2.18.1-r5-redesign`), `tests/skin10test.js`, this file, `README.md`.

---

## V2.18.1-r4-redesign — Skin 10 on the field pages (Wind, Truing, Sensors, Holds)

**Owner request (2026-12-08).** Restyle the rest of the app in Skin 10; plan agreed as three releases (r4 field pages, r5 advanced pages, r6 setup pages).

**Change (UI only; no physics, data or wiring change).**
- **One page layer** (`.u-pg`, CSS) on the shared building blocks, so every page that carries it looks like Shoot / Plan / Gear: results on a card as big condensed numbers (elevation / hold in amber, wind in blue), each stat on its own tile; input groups as rounded cards with 16 px fields; switches and the Truing tool tabs as segmented controls; primary buttons full-height amber. Pages: Wind, Truing (all four tools), Sensors, Holds.
- **Holds on a phone:** each range is one large row — range · hold (big) · wind hold, with the click equivalent and reticle mark under them; no sideways swipe. Wider screens keep the table.
- **Sensors:** each device's status line sits on its own strip with the Connect button.
- **Inner screen:** the results that move to the right pane (Truing) keep the same look there; Home's rail is unchanged.

**Tests.** `skin10test.js` 63 → 68 (layer on the four pages and only them, Holds rows keep all five cells, Truing results in the pane keep the look, no errors at 840 px).

**Verify.** Every suite in `tests/README.md` green except `bcmigtest.js` 10/1 (pre-existing on Main V2.18.1). Chromium 412 / 780 px (dark and sun): no sideways scroll, no console errors.

**Files.** `index.html`, `RTI-SEN-Ballistic-Calculator-V2.18.1-r4-redesign.html`, `sw.js` (CACHE `sen-sandbox-v2.18.1-r4-redesign`), `tests/skin10test.js`, this file, `README.md`.

---

## V2.18.1-r3-redesign — Plan at a glance, sun mode, wind bend exaggerated

**Owner request (2026-12-04).** Items 6–8 of the layout review: Skin 10 Plan tab, exaggerated bend in the wind-from-above view (labelled), quick light/dark switch for bright sun.

**Change (UI only; no physics change).**
- **Plan:** the dope for the current session at a glance, above the multi-stage cards — big rows: range · dial (elevation, scope unit) · clicks · wind (R/L) · impact speed (⚠ when transonic). Step 5 / 10 / 25 / 50 / 100 and "to …" (defaults from the current range); the current range is highlighted (its own row when it is off the grid), the zero row is marked "z" and reads 0. Tap a row → that range on Shoot. Each row is the same `solveShot` call Shoot makes (same zero, wind / stations, angle, cant, click). The dope cards (stages, print, export, Drive) are unchanged below.
- **Sun mode:** ☀ in the header on every page — paper background, near-black text, dark amber elevation, dark blue wind; remembered (`APP.sun`, part of the Display settings group). The reticle view keeps its dark glass. Works on top of custom colours and high contrast.
- **Wind from above:** the bullet's bend is exaggerated on purpose so a small hold still shows which way it goes, labelled "bend not to scale".

**Tests.** `skin10test.js` 55 → 63 (Plan rows, 85 m row = the Shoot answer, zero row 0, tap → Shoot, step change, sun mode on + kept after restart, lane label).

**Verify.** Every suite in `tests/README.md` green except `bcmigtest.js` 10/1 (pre-existing on Main V2.18.1). Chromium 412 / 780 / 1440 px (dark and sun): no sideways scroll, no console errors.

**Files.** `index.html`, `RTI-SEN-Ballistic-Calculator-V2.18.1-r3-redesign.html`, `sw.js` (CACHE `sen-sandbox-v2.18.1-r3-redesign`), `tests/skin10test.js`, this file, `README.md`.

---

## V2.18.1-r2-redesign — first-run setup, No BC / BC confirmed, truing snapshots, built-in air, offline fonts

**Owner request (2026-12-04).** Wizard: zero distance also typed by hand; ammo usable without a BC but tagged "No BC"; a BC trued in the app is tagged "BC confirmed" and keeps a snapshot of the truing session; no weather step (weather changes — only a global worst case and a true local average are useful presets). Plus the r2 items from the layout review (1–5).

**Change.**
- **Wizard (2 steps):** zero distance 25 / 50 / 100 / 200 m or any other (typed, range unit, 1–2000 m). Own ammo: BC optional — without one it is saved tagged **No BC**. The weather step is gone; Done uses the rifle's zero air until Air is picked on Shoot.
- **No BC:** tag everywhere (Shoot chip, Gear, pickers, wizard). Shoot says "No BC — add it to get dope" with *Add the BC* and *True it*; the trajectory stays blocked as before (§10A unchanged). The picker's BC row has *Use without BC*.
- **BC confirmed + truing snapshot:** applying a truing result (True my BC: downrange velocity, velocity bands; impacts) tags the ammo **BC confirmed** and stores `trueSnaps` on the projectile (newest first, ≤ 20): method, drag, BC before → after, uncertainty, MV, the chrono shot string (kept shots), measured points / dial rows / bands, air (temperature, station pressure, RH, altitude, source), wind (speed, direction, source, every station), rifle cant, target distance(s), rifle (name, calibre, MV, zero, sight height, twist, scope). Gear → *BC history* lists them; a tap opens the whole session. A typed BC ends "confirmed" (as before) but keeps the history. Export / import: `trueSnaps` passes the whitelist only as already-clean records (unknown keys, wrong types, > 20 → refused).
- **Built-in air** (weather picker → *Built in · for testing*): **Worst case** −5 °C · 1013 hPa sea level · 80 % RH (reuses the library's "Global Worst-Case" when it matches). **Local average · <month>**: GPS (or a typed place) → Open-Meteo archive (ERA5) daily means for the same calendar month over the last 10 complete years → temperature, RH, sea-level pressure stored as QNH with the terrain altitude, so the app converts it to station pressure (ICAO) like any QNH. The phone's GPS altitude is not used (height above the ellipsoid, ~45 m off here ≈ 5 hPa). Needs internet once; saved as a weather profile.
- **Fonts ship with the app** (`fonts/`, 6 WOFF2, ~365 kB, OFL-1.1, precached by `sw.js`) — no Google Fonts; the big numbers keep their width offline.
- **Shoot top line:** three chips Rifle · Ammo · Air replace the long session bar on Shoot (the bar stays on the other pages). r1 Ultimate layouts are switched once (`ultR2`). The layout switcher shows only in Advanced mode.
- **Fixes:** the floating pane button no longer covers the Reticle steps (inner screen); the empty Shoot screen no longer says "Trajectory tab"; simpler logo mark in the header (curve + dot), full logo stays the app icon.

**Data rules.** Snapshot values are canonical SI as the solver used them; BC lb/in² (§9H). No physics change.

**Tests.** `skin10test.js` 40 → 55 (zero "other", No-BC ammo, 2-step wizard, chips, snapshot through `tdApply` / `tuApply` with shot string · wind · air · cant · distances, history kept after a typed BC, whitelist, worst case, local average with a simulated GPS + archive). `homelayouttest` 25 modules, `swtest` 11 core files, `truedstatetest` MV-limit case 999 → 1999 (the r1 MV limit; this case also failed in r1 and was missed).

**Verify.** Every suite in `tests/README.md` green except `bcmigtest.js` 10/1 (pre-existing on Main V2.18.1). Chromium 412 / 780 / 1440 px: no sideways scroll, no console errors. The Open-Meteo call itself could not be reached from the build machine — tested with a simulated response; first real use on the phone is the live check.

**Files.** `index.html`, `RTI-SEN-Ballistic-Calculator-V2.18.1-r2-redesign.html`, `sw.js` (CACHE `sen-sandbox-v2.18.1-r2-redesign`, + fonts), `fonts/*`, `THIRD-PARTY-NOTICES.md`, `tests/*`, this file, `README.md`.

---

## V2.18.1-r1-redesign — Skin 10 "Ultimate" as the default look

**Owner request (2026-12-03).** Copy current Main into the sandbox, build the proposed changes with Skin 10 as the new default skin (no other skins yet), remake the logo in the Skin 10 style, publish.

**Change (UI only — solver, formulas, drag tables, device protocols untouched; every number shown comes from `renderQuick → solveShot`).**
- **Look:** graphite background, one amber for elevation, one cyan for wind (they differ in lightness as well as hue); condensed Archivo numerals, Inter text, JetBrains Mono figures. Colour defaults (Settings → Colours) and the reticle / chart colours follow. New logo (trajectory into a crosshair + wind strokes) in the header and as app icons.
- **Bottom bar fixed:** Shoot · Plan (dope) · Gear · More. The "Bottom bar" settings panel is gone; a stored bar from Main is ignored. Profiles and devices light Gear.
- **Shoot (new default layout "Ultimate", seeded once, first and in use; old layouts kept):** big dial answer (direction, value in the scope's unit, clicks + turns) next to the wind hold (R/L); chips for warnings (transonic etc.), time of flight, impact velocity, angle, reticle. Range card: drag tape, tap the number for a keypad sheet (± steps, recent ranges, rangefinder). Wind button opens a clock-face sheet (hours, ± speed, presets, live/manual). **Wind seen from above:** shooter at the bottom, target at the top, animated streaks blowing the way each station's wind blows, bullet path, station grid beside it (inner screen / PC: in the right pane).
- **Reticle page:** Dial + hold wind / Hold all / Dial all, with numbered steps. Hold marks use **target placement** (hold right → put the target on the mark left of centre), as agreed.
- **Gear page:** what's in use (rifle, scope, ammo with BC badge, zero, weather), other rifles one tap to use, devices, all profiles.
- **More:** tools by what they do; **Advanced mode** switch reveals Design Bench, Formulas, Shoot layouts. **Skins** page (Ultimate active, five candidates shown as coming).
- **Settings:** Basic (Display, Units, Field, Data storage) / Advanced (the rest).
- **First-run wizard** "your rifle in 60 seconds": calibre (air + firearm), MV, sight height, zero, click → makes a scope (no reticle: dial only) + rifle; ammo search or add your own (maker BC, labelled not trued); weather. Opened from the setup card, never forced.
- **Missing BC typed in the ammo picker** (G7/G1, comma or point), labelled "maker BC, not trued" — trajectory stays blocked until a BC exists, as before.
- **Long-range firearms:** distance limit 1500 → **3500 m**; MV limit 600 → **1500 m/s** (rifle form, MV–temp, chrono, import ranges); firearm calibres (.224, 6 mm, 6.5 mm, 7 mm, .308, .338, .375, .408, .416, .50) in the rifle and projectile forms. No physics change: G7/G1 tables already cover supersonic; transonic warnings unchanged.
- New stored settings (whitelisted): `ultDefault`, `advMode`, `setTab`, `retMode`, `uRecent`, `wizDone`.

**Flag (not changed).** The *Classic* Home reticle draws the wind hold dot on the aim side while elevation uses target placement. The new Reticle page uses target placement for both. Main should decide which convention its Home reticle uses.

**Tests.** New `skin10test.js` (40). Updated for the intended UI changes: `domtest` (fixed bar, More 10 items / 13 in Advanced mode, Advanced via More), `customtest` (fixed bar replaces choosable bar), `layouttest`, `splittest`, `windmodtest`, `devicetest`, `fieldtest`, `homelayouttest` (set Ultimate aside and test the Field / Classic layouts as before; 24 modules; distance clamp 3500 m; header "Shoot"), `formulatest` / `benchtest` (Advanced mode), `helptest` (Bottom bar panel gone), `themetest` (new default colours), `rendertest` (new text colour; Settings scroll check on Advanced), `typetest` (+ Gear, Reticle, Skins pages), `labradartest` (MV limit 1500). `runtests.js` unchanged and green.

**Verify.** Every suite in `tests/README.md` green except `bcmigtest.js` 10/1 (pre-existing on Main V2.18.1, unchanged). Chromium 412 / 780 / 1440 px: no sideways scroll, no console errors.

**Files.** `index.html`, `RTI-SEN-Ballistic-Calculator-V2.18.1-r1-redesign.html` (identical), `sw.js` (CACHE `sen-sandbox-v2.18.1-r1-redesign`), `manifest.json` (colours), `icon-192.png`, `icon-512.png`, `tests/*`, this file, `README.md`.

---

## V2.18.1-redesign — fresh base: Main V2.18.1

**Owner request (2026-12-03).** Start the redesign (Skin 10) from the current Main.

**Change.**
- `index.html` = Main V2.18.1 (764bd3c) with only the sandbox names changed: IndexedDB `sen_sandbox`, localStorage `sen_sandbox_v1` / `sen_sandbox_migrated` / `sen_sandbox_unreadable`, BroadcastChannel `sen_sandbox`, header "SEN·Sandbox", live version strings `SEN Sandbox V2.18.1-redesign`. Physics, data schema and device code byte-identical to Main.
- `sw.js` = Main's worker with the cache `sen-sandbox-v2.18.1-redesign`; it deletes only `sen-sandbox-*` caches (never Main's or the Lab's).
- `tests/` = Main's suites with the sandbox storage names; migration suites read old Main builds under Main's key (`OLD_SK`); `swtest.js` checks the sandbox cache rules; `drivetest.js` accepts the sandbox version string.
- Old V2.10.0-r* builds moved to `archive/`.

**Verify.** Every suite in `tests/README.md` green, as on Main — except `bcmigtest.js` 10/1, which fails identically on Main V2.18.1 (pre-existing, King G1 true-back; not touched here).

---

## V2.10.0-r11 — Colours: eight user colours, the rest derived

**Owner request (2026-11-04).** Let the user change the colours. Owner rulings: eight colours (not all ~15), no Night-red / Daylight presets, the reticle follows the colours.

**Change.**
- **Settings → Colours:** Background · Panels · Text · Accent (elevation) · Windage · Warning · Danger · OK, each a native colour picker with its hex value; live preview while picking, saved on release; **Reset to default colours** (fixed, always-readable colours, so a bad pick can always be undone).
- **Derived from the eight:** panel shades, borders, tints, highlight backgrounds, the high-contrast variant; **quiet text** is moved toward the text colour until it reads at ≥ 4.5 : 1; **text on accent buttons** picks black or white by contrast. The browser bar colour follows the background.
- **Checks under the pickers:** text under 4.5 : 1, a signal colour (accent, windage, warning, danger, OK) under 3 : 1 — the built-in red is 3.5 — and warning / danger / accent / OK pairs that look alike are listed and their rows marked.
- **Reticle and trajectory chart** draw in the theme's colours (glass, lines, numbers, hold dot, off-glass marker).
- **Default unchanged:** with no custom colours nothing is applied; the stylesheet's tints now use `color-mix` of the same tokens, so they are identical by default (pixel check against r10: no pixel differs by more than 8 levels).
- Stored as `APP.theme` (sanitised: bad hex → that colour's default), exported with the settings.

**Files.** `index.html`, `RTI-SEN-Ballistic-Calculator-V2.10.0-r11-redesign.html` (identical), `sw.js` (CACHE `sen-sandbox-v2.10.0-r11`), `tests/themetest.js` (new, 24), `tests/helptest.js` (21 help notes, 5 Settings panels), `tests/README.md`. Main code touched: reticle and chart colour literals → `tc()`; `setApp('contrast')` re-applies the theme.

**Verify.** All 31 Main suites + 9 sandbox suites green (40 runs); `runtests.js` 143/143; Home clicks identical with any colours. Chromium: custom theme reaches answer card, tabs, pills, flags, reticle; warnings fire on unreadable text and on look-alike warning / danger.

---

## V2.10.0-r10 — Polish: flatter panels, profile ⋯ menu, wide-table hint, Truing sub-tabs, empty-pane hint

**Problem.** The open polish items: card-inside-card look; five buttons on every profile row; wide tables (drop table, Holds, twist recommender) cut at the edge with no sign they scroll; Truing stacked four tools into one ~2,100 px column with only one tool's results beside it on the inner screen; Bench with no design left the right pane blank.

**Change.**
- **Flatter look:** panels are sections — a rule above, no box. Results cards, Field cards, the shot strip, tables and callouts stay cards.
- **Profile rows:** ☆ stays; tapping the name opens Edit; **⋯** opens a sheet with Edit · Clone · Share · Delete (the original buttons stay hidden and do the work, so every existing path is unchanged).
- **Wide tables:** a table wider than its box fades at the right edge and shows "Swipe the table sideways →" (inside the box, sticky at its left); both go once it is scrolled to the end or the table fits.
- **Truing sub-tabs:** **Velocity · Impacts · BC / SD · MV–temp**, one tool at a time on both screens, remembered. On the inner screen each tool's results sit in the right pane (impacts result, MV–temp table and fit added to the pane).
- **Empty right pane** says what will appear there (Bench without a design, a Truing tool not run yet, Stability without a session).

**Files.** `index.html`, `RTI-SEN-Ballistic-Calculator-V2.10.0-r10-redesign.html` (identical), `sw.js` (CACHE `sen-sandbox-v2.10.0-r10`), `tests/polishtest.js` (new, 23), `tests/layouttest.js` (Truing pane now lists every tool's results — intended UI change), `tests/README.md`. Main code touched: `PANE_PAGE.truing`; Truing page enter opens the remembered tool.

**Verify.** All 31 Main suites + 8 sandbox suites green (39 runs); `runtests.js` 143/143. Size sweep: all text ≥ 12 px, controls ≥ 48 px except the source chips, no sideways scroll, no errors at 412 / 780 px.

---

## V2.10.0-r9 — Animated module drag

**Owner request (2026-11-04).** r8's drag reordered the list in jumps; make it animated.

**Change.**
- The held row **lifts** (slight scale, shadow, accent outline) and **follows the finger** smoothly, kept inside the list.
- When it passes another row's centre, the rows it passes **slide** into their new places (FLIP: measure, reorder, invert, play; 0.18 s), with a short vibration per swap on Android.
- On release the row **settles** into its slot, then the order is saved (as before).
- **Auto-scroll**: near the top or bottom of the screen the page scrolls while the finger is held, so a module can travel the whole 18-row list; positions are page coordinates, so the row stays under the finger while scrolling.
- Reduced-motion setting on the phone: no slides or settle, just the reorder.
- Fix: editor module names now really in the sans font (r8's rule lost to an older one).

**Files.** `index.html`, `RTI-SEN-Ballistic-Calculator-V2.10.0-r9-redesign.html` (identical), `sw.js` (CACHE `sen-sandbox-v2.10.0-r9`), `tests/customtest.js` (26: + lift / slide / settle states; waits for the settle).

**Verify.** All suites green; `runtests.js` 143/143. Chromium touch 412 px: a row from position 9 dragged up with auto-scroll (page 1198 → 873 px) to the top, list reorders with slides, order saved, no transforms left behind, no sideways scroll, no errors.

---

## V2.10.0-r8 — Customisation: bottom bar, drag to reorder, inner-screen order

**Problem.** UI review item 10 and CORE-16's open points ("not yet: separate outer/inner module orders, drag-and-drop"): only ▲▼ to order Home, one order for both screens, and a fixed bottom bar.

**Change.**
- **Bottom bar** — Settings → Bottom bar: Home always first, More always last, three slots for any page (Advanced, Wind, Dope, Stability, Bench, Truing, Holds, Profiles, Sensors, Layouts, Formulas, Settings). Choosing a page already on the bar swaps the two; "—" empties a slot; **Default bar** restores Home · Advanced · Wind · Dope. Pages off the bar move into the More sheet and light More (Advanced from the sheet reopens its last sub-tab). Stored as `APP.navTabs`, normalised on load.
- **Drag to reorder** — each module row in the layout editor has a ⠿ grip: drag it, the list reorders live, the order is saved on release (▲▼ kept for keyboard use). The finger is followed on the document, since moving the row drops pointer capture.
- **Inner-screen order** — the editor has *Outer screen | Inner screen*. The inner screen follows the outer order (rows read-only) until **Give the inner screen its own order** copies it; then its order and on/off are its own, used only while two-pane, and the app switches between the two on fold / unfold. **Same as outer screen** drops it. Stored as an optional `modsInner` on the layout, sanitised like `mods`.
- Editor module names in sans, 14 px; "Reticle + elevation / windage …" shortened to "Reticle (+ clicks when Answer is off)".

**Files.** `index.html`, `RTI-SEN-Ballistic-Calculator-V2.10.0-r8-redesign.html` (identical), `sw.js` (CACHE `sen-sandbox-v2.10.0-r8`), `tests/customtest.js` (new, 25), `tests/helptest.js` (20 help notes, 4 Settings panels — the bar panel's help), `tests/README.md`. Main code touched: `normLayout` (inner order), `applyHomeLayout` / `renderHomeMods` / `courseOn` use the active screen's list, `applyLayout` re-applies Home on fold change when a layout has an inner order, `openMore` lists the pages off the bar.

**Verify.** All 31 Main suites unchanged + `fieldtest` 43 + `devicetest` 41 + `typetest` 18 + `helptest` 22 + `striptest` 22 + `customtest` 25 green; `runtests.js` 143/143. Chromium touch 412 px: grip drag moves Devices to the top and saves; bar picker → Home · Advanced · Wind · Holds · More, 76 px each; no sideways scroll, no errors.

---

## V2.10.0-r7 — Shot strip on the Advanced and Wind pages; review leftovers

**Problem.** UI review item 3 (same shot inputs on four pages) and the leftovers of items 7, 8 and the bugs table: Solve / Recompute / Compute buttons on live pages, Holds not following the session, the chip bar hiding Weather / Wind / Distance off-screen, pressure shown as 974.8223757801871.

**Change.**
- **Shot strip** after the output card on **Trajectory** (distance · angle · wind), **Shot solver** (distance · angle · wind · cant) and **Wind** (distance · angle; the page keeps its own wind panel). The distance is the Field control (tap → sheet with the Settings unit switch, hold + drag ±1 / ±10). Angle and cant sheets write Home's fields; a new **wind sheet** sets a manual session wind and pauses live wind first (as the Weather pill). Home's Field *Wind* button now opens that sheet instead of jumping to the Wind page.
- The solver's own distance / angle / wind / cant fields and Trajectory's target distance are hidden but kept, mirrored from the session before each solve. **Behaviour change:** entering the Shot solver takes the whole shot from the session — its angle and cant are Home's (before, the solver kept its own angle / cant and a what-if wind; that what-if is now a session change). The "Wind from" choice reads "Session wind | Live wind stations".
- **Solve, Recompute and Compute** hidden; **Holds** re-renders on every session change. Print stays.
- **Session bar** on every page (Home only when the Field summary is off): line 1 rifle · projectile, line 2 MV · temperature · wind · distance; tap → the six session pickers. The chips are hidden.
- **Pressure** on Trajectory shown to 0.1 hPa; the session keeps the exact station pressure (the field is only read back when typed in).

**Files.** `index.html`, `RTI-SEN-Ballistic-Calculator-V2.10.0-r7-redesign.html` (identical), `sw.js` (CACHE `sen-sandbox-v2.10.0-r7`), `tests/striptest.js` (new, 22), `tests/README.md`. Main code touched: solver page-enter seeds via `stripMirror()`; r1's distance drag generalised to any distance control; `openAngleSheet` takes angle / cant.

**Verify.** All 31 Main suites unchanged + `fieldtest` 43 + `devicetest` 41 + `typetest` 18 + `helptest` 22 + `striptest` 22 green; `runtests.js` 143/143. Chromium touch 412 / 780: drag on the solver strip 100 → 120 m, solver = Home ↑52; wind sheet 3 m/s @ 270° mirrored; pressure 974.8 shown, S.cp exact; all text ≥ 12 px, no sideways scroll, no errors.

---

## V2.10.0-r6 — Advanced tab: Trajectory + Shot solver as sub-tabs

**Problem.** UI review item 3 / owner request 2026-11-04: Trajectory and Solver took two of six bottom-bar slots. Owner rule: join them into one "Advanced" tab, as sub-tabs if they are separate tools.

**Ruling (Claude, per the owner's rule): sub-tabs, not one page.** They answer different questions — Trajectory is the setup plus the whole-range chart and drop table; the Solver is one shot in detail (turret travel used, cant, wind source / stations, Coriolis, spin drift, aerodynamic jump). Merged they would be ~3,600 px on the outer screen, each burying the other's top.

**Change.**
- Bottom bar: **Home · Advanced · Wind · Dope · More** (five tabs, 76 px each on the outer screen, was six).
- **Advanced** opens the sub-tab used last (remembered), stays lit on both; a sticky two-button bar at the top of both pages: **Trajectory | Shot solver**. Header "Advanced · Trajectory" / "Advanced · Shot solver". Back walks between them like pages.
- The two pages are unchanged inside; every `gotoPage('traj' | 'solver')` and the two-pane rail still work.

**Files.** `index.html`, `RTI-SEN-Ballistic-Calculator-V2.10.0-r6-redesign.html` (identical), `sw.js` (CACHE `sen-sandbox-v2.10.0-r6`), `tests/domtest.js` (bar = Home · Wind · Dope with pages + Advanced check — intended UI change), `tests/fieldtest.js`, `tests/devicetest.js` (header names).

**Verify.** All 31 Main suites + `fieldtest` 43 + `devicetest` 41 + `typetest` 18 + `helptest` 22 green; `runtests.js` unchanged 143/143. Chromium touch at 412 / 780 px: Advanced → Trajectory, sub-tab → Shot solver, back → Trajectory, sub-tab bar sticky while scrolling, no sideways scroll, no errors.

---

## V2.10.0-r5 — Help text behind ⓘ; unit presets

**Problem.** UI review items 6 and 9: every panel explained itself in full, always (Sensors 444 words of notes, Solver 133, Stability 157), and Settings spent ~2,600 px on primary + secondary toggle rows for 15 quantities.

**Change.**
- **Help behind ⓘ.** 19 static explanations are marked as help (chosen one by one, not by length: live results, status lines, warnings, empty states and the shot-string format hint stay visible). Each panel holding help gets a round *i* button in its title (a "How this works" button where the help sits outside a panel). Closed by default; each panel remembers its own state; **Settings → Display → Help text: Behind i / Always show**.
- **Units.** **Metric / Imperial / Custom** buttons with a one-line summary ("Metric · angular MRAD", or "Custom · imperial except range Meters"). The per-unit table (quantity · primary · secondary, as selects) folds away and opens by itself when the set is custom. Presets change every quantity except angular (it follows the scope) and the locked twist unit, with setUnit's rule (a secondary equal to the new primary turns off). Disclosure rows (e.g. "Turret dialed") now in sentence case like the other labels.

**Measured** (outer screen, visible note words, Main V2.10.0 → r5): Sensors 444 → 61 · Solver 133 → 32 · Stability 157 → 41 · Truing 200 → 58 · Holds 50 → 9 · Settings 154 → 87; Settings height 3,299 → 1,631 px despite r4's larger type.

**Files.** `index.html`, `RTI-SEN-Ballistic-Calculator-V2.10.0-r5-redesign.html` (identical), `sw.js` (CACHE `sen-sandbox-v2.10.0-r5`), `tests/helptest.js` (new, 22), `tests/README.md`. Main code touched: `renderSettings` units block replaced; `helpSync()` after it.

**Verify.** All 31 Main suites + `fieldtest` 43 + `devicetest` 41 + `typetest` 18 + `helptest` 22 green; `runtests.js` unchanged 143/143. **On the Honor (owner):** which explanations you still want visible without the *i*.

---

## V2.10.0-r4 — Type scale and 48 px tap targets

**Problem.** UI review items 4 and 5: on the outer screen 1,218 of 1,323 visible texts were under 12 px (smallest 8 px, median 10 px, mostly spaced-out monospace capitals) and 281 of 296 controls were under 48 px tall (profile row actions 23 px, Settings toggles 36 px). Hard to read in sun and to hit with a cold thumb.

**Change.** One CSS layer at the end of the stylesheet (sizes only), plus five inline styles that were out of its reach:
- **Type.** Labels and small titles in sans, sentence case, 12.5–14 px; notes and flags 13 px with 1.5 line height; values 13 px mono; tables 12 px; inputs 16 px (stops a phone zooming into a field); bottom-nav labels 12 px. Monospace kept for numbers, inputs and tables. `--text3` (quiet text) lifted from #7a776e to #948f84 for ≥ 4.5 : 1 on the panels. Large / XL text still scale everything.
- **Taps.** Buttons, inputs, selects, segment toggles and disclosure rows ≥ 48 px; More-sheet tiles 56 px. The small "from profile" source chips keep their look with an invisible ≥ 44 px hit area.
- **Knock-on fixes.** Profile rows: actions drop under the name when narrow (no sideways scroll). Panel headers with "+ Add": flex row instead of a float the taller button pushed into the list. Inner screen: rail and divider end 68 px up, above the bottom nav that grew with its labels.
- **Removed** the temporary back-button diagnostic in Settings (back confirmed on the Honor, 2026-11-04).

**Measured** (all pages, session set; outer / inner): text under 12 px 1,218 → 0 / 1,313 → 0; controls under 48 px 281 → 8 / 317 → 8, the 8 being the source chips (hit area 51 px); inputs under 48 px 69 → 0; no sideways scroll; no errors.

**Files.** `index.html`, `RTI-SEN-Ballistic-Calculator-V2.10.0-r4-redesign.html` (identical), `sw.js` (CACHE `sen-sandbox-v2.10.0-r4`), `tests/typetest.js` (new, 18 — real Chromium, every page at 412 / 780 px and with Large text; fails on Main V2.10.0 with 9 of 18), `tests/devicetest.js` (diagnostic gone), `tests/README.md`.

**Verify.** All 31 Main suites + `fieldtest.js` 43 + `devicetest.js` 41 + `typetest.js` 18 green; `runtests.js` unchanged 143/143. **On the Honor (owner):** readability in daylight, whether anything now feels too big on the outer screen.

---

## V2.10.0-r3 — Back button that works on Android; draggable pane divider; no pull-to-refresh with devices connected

**Owner feedback on r2 (2026-11-03).** On the Honor the back button never showed the "press back again" toast; the inner-screen divider should be draggable; pull-to-refresh reloads the app and drops every Bluetooth link.

**Cause (back).** Chrome's history-manipulation intervention: an entry added without a user gesture makes the entry it was added from "skippable", and back then jumps straight past it — out of the app. r2 added its guard at boot and again inside the back handler, both without a gesture. Desktop Chromium in the tests did not show it.

**Change.**
- **Back button.** Guards are added only from a real gesture (`pointerup`, `keydown`, `click` capture listeners — where Chrome grants the gesture) and topped up to three; a back press never adds one. Back: close the sheet → previous page → Home → "Press back again to close". If guards are left at the toast they are dropped with one `history.go(−n)` (its popstate ignored), so the next press exits. No timers.
- **Diagnostic** in Settings (temporary): "Back button: guards · history length · gesture · last action" — a screenshot shows what happened on the device.
- **Pane divider** (inner screen, any two-pane page): a handle on the pane edge; drag left / right resizes both panes live (right pane 30–70 % of the screen), double-tap resets to the page's default width. One value for all pages, stored as a share of the width (survives rotation). The reticle grows with its pane.
- **Pull-to-refresh** is blocked (`overscroll-behavior-y: contain`) while any Calypso, rangefinder or LabRadar is connected; allowed again when none is. **Settings → Reload app** reloads on purpose, asking first when devices are connected.

**Files.** `index.html`, `RTI-SEN-Ballistic-Calculator-V2.10.0-r3-redesign.html` (identical), `sw.js` (CACHE `sen-sandbox-v2.10.0-r3`), `tests/devicetest.js` (41: back guards only from a gesture, top-up, drain, pull-to-refresh), `tests/fieldtest.js` (43: divider drag, clamp, restart, double-tap reset). Main code touched: `applyPane` / `applyLayout` / `setPaneMode` call `divPos()`; `openSheet` arms guards.

**Verify.** All 31 Main suites + `fieldtest.js` 43/43 + `devicetest.js` 41/41 green; `runtests.js` unchanged 143/143. Chromium 780 × 720 with CDP touch: divider drag 452 → 392 px and double-tap back to 452, no sideways scroll; tap → sheet → real `history.back()` closes it → back on Home shows the toast and drops the spare guards; no errors. **On the Honor (owner):** back walks sheets / pages, toast on Home, second press closes; divider with the thumb; pull-down does nothing with a Calypso connected.

---

## V2.10.0-r2 — Device row; Field is the default; Android back button; r1 fixes

**Owner feedback on r1 (2026-11-03).** Field should be the default; the distance number sat low in its box; the on-screen keyboard covered the Set / Cancel buttons of the distance sheet; Android's back button closed the app.

**Change.**
- **Device row** (new Home module *Devices*, on in Field under Distance): **Weather · Range · Chrono** pills. Tap pauses / resumes that kind of sensor; with nothing connected the tap opens its popup. Hold (350 ms, a bar fills under the pill) → on release, a popup listing the connected devices, each with its own Pause / Resume, plus Connect / Station setup / Shot string · Xero import.
  - *Weather* — pause all = Main's Home live-wind switch off and the last wind kept as manual; resume = live on again (per-unit pauses cleared). A paused Calypso drops out of the wind stations exactly like a stale one ("paused"); a paused session unit holds the session wind as manual.
  - *Range* — pause all = Main's "each ranging fills" switch off; a paused unit still shows its ranging but fills nothing.
  - *Chrono* (LabRadar LX) — paused: a shot is shown, not added to the string. The popup shows the string (shots, MV, ES, SD) and **Use MV → session** (Main's own `chUse`); MV never changes otherwise.
  - Pill states, readable without colour: outline "connect" · filled with a live dot and the last value · dashed gold "MAN" · "1/2" when some units are paused.
- **Field is the default layout**: first and in use; the pre-r1 Home is kept as **Classic**. Runs once per store, so r1 installs move over (their Field gets the device row) and data imported from Main gets it too.
- **Android back**: one guard history entry; back closes an open sheet → returns to the previous page → goes Home → on Home shows "Press back again to close" and the next press closes the app.
- **Distance value centred** vertically (number + unit as one baseline block).
- **Keyboard**: sheets sit above the on-screen keyboard (`--kb` from the visual viewport).
- **Gestures**: the click Chrome sends after a long press is swallowed (300 ms), so a popup opened by a hold no longer closes under the finger.

**Files.** `index.html`, `RTI-SEN-Ballistic-Calculator-V2.10.0-r2-redesign.html` (identical), `sw.js` (CACHE `sen-sandbox-v2.10.0-r2`), `tests/devicetest.js` (new, 33), `tests/fieldtest.js` (37: + Field default, r1 → r2 upgrade, keyboard offset), `tests/homelayouttest.js` and `tests/rendertest.js` (switch to Classic first — they measure the pre-r1 Home; 18 modules), `tests/README.md`. Device hooks in Main code are one-line holds: `stnState` (paused reason), `updateBleDisplay` (paused session unit), `rfFrame` (paused unit), `lrShot` (paused LabRadar), plus `devSync()` after `calRender` / `rfRender` / `lrRender`.

**Verify.** All 31 Main suites + `fieldtest.js` 37/37 + `devicetest.js` 33/33 green; `runtests.js` unchanged 143/143. Chromium with CDP touch at 412 and 780 px: tap and hold on the pills (popup stays open), real `history.back()` closes sheets and walks pages, toast on Home, no sideways scroll, no errors. **On the Honor (owner):** keyboard no longer covers Set / Cancel; back button behaviour; pills with the real Calypsos, Titan and LabRadar.

---

## V2.10.0-r1 — Field screen: summary, answer, drag-or-type distance

**Problem.** On the outer screen the distance input sat at 1291 px, below the nav bar (852 px), and the clicks sat under a ~420 px reticle. Changing distance meant scrolling or swiping the chip bar. (UX review, 2026-11-03.)

**Change.**
- **New "Field" Home layout**, offered once at the end of the layout list (fresh installs and data imported from Main): Session summary · Answer · Distance · Reticle · Turret. Default and every other layout look exactly as before.
- **Three new Home modules.** *Session summary* — one line (rifle · projectile · MV · temperature); tap opens the six session pickers; the chip bar hides on Home while it is shown. *Answer* — large elevation / windage clicks with mrad and the status / warning line (Sg, cant, out of range), copied from the same solve as the reticle. *Distance* — tap opens the number sheet; hold 350 ms then drag: ← → ±1, ↑ ↓ ±10 per step (12 px / 16 px), dominant axis since the last step, ×2 / ×5 only on quick drags, clamped 1 unit to 1500 m, vibration on Android, one-time hint. Angle and wind buttons under it.
- **Reticle module** shows only the reticle while Answer is on (its clicks would repeat the Answer).
- **Distance sheet** (also from the chip): unit switch m / yd / ft that *is* Settings → Range — no second copy; Enter sets. Storage stays metres.
- **§20E:** after a rangefinder fill, a dragged or typed distance shows "✎ manual"; a matching one shows "⊙ <rangefinder>".
- **Slim header:** brand + page name. Version and solver info moved to the Settings note.
- **Fix:** the layout sheet's active layout was invisible (text and background both the accent colour) — also present in Main V2.10.0.
- Gestures: one Pointer Events helper (tap acts on the following click so a sheet never closes under the finger; `touch-action:none`, pointer capture, context menu and text selection suppressed on the control only).

**Files.** `index.html`, `RTI-SEN-Ballistic-Calculator-V2.10.0-r1-redesign.html` (identical), `sw.js` (CACHE `sen-sandbox-v2.10.0-r1`), `tests/fieldtest.js` (new), `tests/homelayouttest.js` (expects six layouts and 17 modules — intended UI change), `tests/README.md`.

**Verify.** All 31 Main suites + `fieldtest.js` (34/34) green; `runtests.js` unchanged (143/143). Real Chromium with CDP touch at 412 × 915 and 780 × 720: long press, drag ±1 / ±10, quick swipe ignored, tap → sheet → yd, no page scroll during drag, no console errors. **On the Honor (owner):** thumb hold-drag on both screens, no Chrome long-press menu, vibration felt.
