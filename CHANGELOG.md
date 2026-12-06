# Changelog

## [1.1.0] - 2026-12-06

### Added
- **3-Chapter Illustrated Prologue (`#prologue-screen`):** Expanded the opening chronicle into a full-screen 3-chapter sequence (*The King's Pyre*, *Two Banners, One Kingdom*, and *The Road to Ironhold*) with custom 16-bit illustrations (`prologue_01.webp`–`prologue_03.webp`), smooth crossfades, roman-numeral chapter indicators (`I / III`), keyboard navigation (`Enter`/`Space`/`ArrowRight`/`ArrowLeft`/`Escape`), rival banner badges for Lord Vane and Black Crow, and motive-aware closing lines (`avenger`, `seeker`, `ambitious`, `wanderer`).
- **Custom Dungeon Ending Art (`end_chains.webp`):** Added a dedicated 16-bit dungeon cell illustration for *Chains of Ironhold*, bringing the strict asset budget suite to **22/22 PASS**.
- **Final-Choice Weighting (`preferEnding`):** Added real mechanical weight to the final `s8_03` (*Judgment of Valen*) decision so eligible standard endings respect the player's culminating choice while preserving secret ending priority.
- **Syntax & Balance Gates in CI:** Added `check:syntax` (`node --check` on `engine.js`, `story_data.js`, and `validate.js`) into `npm test` and added `npm run analyze` to `.github/workflows/ci.yml`.

### Fixed
- **Early-Ending Achievement Guard:** Restricted `unscathed` and `silver_tongue` unlocks in `evaluateEndingAchievements()` to eighth-act grand endings so early exits cannot shortcut high-tier completion achievements.
- **Metadata & Layout Cleanup:** Fixed `twitter:description` meta attribute in `index.html`, removed the unused `#centered-shell` container, and cleaned up legacy `.prologue-body` CSS rules.

## [1.0.0] - Initial Release
- 8-act, 40-scene, 13-ending branching narrative RPG engine with procedural Web Audio, particle effects, save migration (`SCHEMA_VERSION = 2`), Codex/achievements, validation, and 16-route E2E simulation.
