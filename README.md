# SEN-sandbox — UI redesign fork

UI-only fork of the SEN Ballistic Calculator (Main, SprukK/SEN-Balistic-Calculator).

- Current: **V2.18.1-r7-redesign** — Skin 10 "Ultimate" + first-run setup, BC tags, truing snapshots, built-in air, Plan at a glance, sun mode, Skin 10 on every page, Weather now on Shoot (see `SANDBOX-LOG.md`). Live: https://sprukk.github.io/SEN-sandbox/
- Base: Main **V2.18.1** (commit 764bd3c, 2026-11-18), copied as `RTI-SEN-Ballistic-Calculator-V2.18.1-redesign.html` with the sandbox storage names. (Earlier base V2.10.0: builds r1–r11 in `archive/`; that work was merged into Main V2.11.0.)
- Scope: layout, styling and interaction only. Physics, formulas, drag tables, solvers and device drivers are not touched.
- Guard: every suite in `tests/README.md` must stay green against the redesign file, e.g. `node tests/runtests.js RTI-SEN-Ballistic-Calculator-V2.18.1-r7-redesign.html`.
- Installable separately from Main on the same origin (sprukk.github.io): own IndexedDB `sen_sandbox`, localStorage `sen_sandbox_v1`, caches `sen-sandbox-*`, manifest id `/sen-sandbox-sprukk/`, header "SEN sandbox". Main's data is never read or written.
- To work with real profiles: Main → Export, then Sandbox → Import (one-way).
- Tests: the storage-name constants in 12 suites were renamed to the sandbox names; migration suites read old Main releases under Main's key (`OLD_SK`). Previous-release builds are taken from the Main repo, e.g. `node storagetest.js ../index.html <main-repo>/RTI-SEN-Ballistic-Calculator-V1.17.2.html`.
