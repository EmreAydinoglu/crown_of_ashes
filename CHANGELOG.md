# Changelog

All notable changes to *Crown of Ashes* are documented in this file.

## [1.0.1] — 2026-12-06

### Fixed
- Removed the broad `/ashes/i` badge regex in `js/engine.js` so `end_vow` (*Ashes of Peace*) renders with its dedicated `mist` particles, calm ending tone, and `ruins` ambience.
- Compacted and moved the `?debug=1` QA Debug Drawer toggle to the bottom-left in `css/style.css` to prevent HUD overlap.
- Clarified node counts in `docs/ARCHITECTURE.md` (`40 playable scene nodes and 13 ending nodes`).

### Chore & CI
- Added `node scripts/check_assets.js --strict` (`18/18` asset verification) to `.github/workflows/ci.yml`.
- Removed legacy prototype files (`js/story_data.stub.js`, `assets/images/.gitkeep`, `assets/audio/.gitkeep`) and updated `docs/PROJECT_STATUS.md`.

## [1.0.0] ? 2026-12-06

### Added
- **Complete 8-Act Campaign (`SCHEMA_VERSION = 2`):** Expanded the narrative to 40 playable scenes, 154 choices, 8 items, 39 flags, and 13 endings (6 early/alternative, 5 standard grand, and 2 secret prismatic endings).
- **Dynamic Realm Epilogues (`extraText`):** Added conditional epilogue paragraphs to all 7 grand endings reacting to surviving NPCs, faction oaths, and relics.
- **16-Bit Pixel Art Suite:** Integrated 17 optimized `< 150 KB` `.webp` illustrations across cover, character creation, the 8-stop realm map, 10 locations, and 4 ending screens, plus `assets/images/og_preview.png` (`1200x630`).
- **Procedural Audio & Weather:** Added location-aware Web Audio ambient soundscapes, 16-bit SFX, and 8 scene-reactive particle weather modes.
- **Codex, Achievements & Chronicle:** Added Endings Codex with Prismatic secret cards, 12 unlockable achievements, Oath Compass alignment bars, Lore Archive, Gear Lore modal, and one-click shareable Journey Summary.
- **Automated QA & CI Suite:** Added `validate.js`, `simulate_endings.js` (16/16 E2E routes), `analyze_balance.js` (6,912 simulations), `generate_graph.js`, and `check_assets.js`.

### Fixed
- Resolved `node.sound === "ambient"` fallback priority in `js/engine.js` so location-specific weather particles (`rain`, `siege`, `blizzard`, `mist`, `sparks`) and ambient audio derive accurately from scene artwork.
- Added dedicated atmospheric audio and particle profiles for `end_vow` and `end_chains` in `renderEnding`.
- Varied late-game visual pacing by mapping `s7_01` (*Eve of the Siege*) to `loc_camp.webp` and `end_shadow` to `loc_council.webp`.
