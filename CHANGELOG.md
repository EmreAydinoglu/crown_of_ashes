# Changelog

All notable changes to *Crown of Ashes* are documented in this file.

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
