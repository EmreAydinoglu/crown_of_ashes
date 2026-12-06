# Credits & Attribution

*Crown of Ashes* was designed and engineered as a collaborative dark-fantasy interactive fiction project for the **Advanced Web Programming** course at **Universidad Camilo Jos? Cela (Madrid, Fall 2026)**.

## Development Team

- **Emre Ayd?no?lu (`dev-a`) ? Core Engine, UI/UX & Audio-Visual Systems**
  - Designed and implemented the `100dvh` cockpit interface, responsive mobile/desktop CSS architecture, and keyboard navigation (`1?6`, `Space`, `T`, `M`, `J`, `Esc`).
  - Engineered the runtime state machine, `SCHEMA_VERSION = 2` save migration, Paged/Full dialogue engine, conditional HUD stat/gear highlighting, Endings Codex (Prismatic cards), Achievements, Oath Compass, Lore Archive, and `?debug=1` QA drawer.
  - Built the procedural Web Audio API soundscape synthesizer, 16-bit chiptune SFX generator, and scene-reactive 2D particle weather canvas.

- **Sefa ?al?k (`dev-b`) ? Narrative Architecture, Automation & 16-Bit Art Direction**
  - Wrote and structured the 8-Act narrative (`40` scenes, `154` choices, `8` items, `39` flags, `13` endings, and `7` dynamic Realm Epilogues) in `js/story_data.js`.
  - Built the Node.js verification and tooling suite: `js/validate.js`, `tests/simulate_endings.js` (16 E2E routes), `tests/analyze_balance.js` (6,912 simulations), `scripts/generate_graph.js` (Mermaid diagram), and `scripts/check_assets.js`.
  - Created and optimized all 17 16-bit pixel-art `.webp` illustrations (cover, character creation, 8-stop realm map, 10 locations, and 4 grand/early ending illustrations).

## Tools & Technologies

- **Runtime:** HTML5, CSS3 (Custom Properties, Grid/Flexbox), Vanilla ES6+ JavaScript, Canvas 2D API, Web Audio API, Web Storage API (`localStorage`).
- **Tooling & CI:** Node.js, Git & GitHub Actions CI, Mermaid.js diagrams.
- **Typography:** System monospace and classic serif stacks (`Georgia`, `Consolas`) styled for retro 16-bit readability without external font blocking.
