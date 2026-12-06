# Architecture — Crown of Ashes

## Overview
*Crown of Ashes* is a zero-dependency client-side dark medieval RPG built with semantic HTML5, CSS3, and modular-structured vanilla JavaScript.

## Core Modules & Data
- **`index.html`:** Defines full-screen stage views (`start-screen`, `creation-screen`, `prologue-screen`, `map-screen`, `game-screen`, `ending-screen`) and accessible modal dialogs.
- **`css/style.css`:** Implements the 16-bit dark medieval frame system, responsive full-screen backdrops, subtle motion animations (`prefers-reduced-motion` aware), and mobile layouts.
- **`js/story_data.js`:** Holds `SCHEMA_VERSION`, `LABELS`, `CREATION` steps/stats/items, `prologueSlides` (3 illustrated chapters with motive personalization), `nodes` (40 scenes + 13 endings), and `ENDING_RULES`.
- **`js/engine.js`:** Manages game state, save/preference persistence (`localStorage`), procedural Web Audio ambience/SFX, canvas particles, paged/typewriter dialogue, character creation, 3-slide prologue navigation, ending evaluation (`preferEnding` + secret rules), Codex/achievements, and Chronicle/Codex modals.
- **`js/validate.js`:** Verifies node targets, BFS reachability from `STORY.start`, flag/item integrity, ending rule structure, and ending metadata.

## Verification & Tooling
- `npm test`: Runs `node --check` across core JS files, story data validation, and 16 end-to-end route simulations.
- `npm run analyze`: Runs 6,912 balance and reachability simulations across all 64 starting character builds.
- `node scripts/check_assets.js --strict`: Enforces presence, dimensions, and size budgets across all 22 referenced assets.
- `npm run graph`: Generates the Mermaid story graph into `docs/STORY_GRAPH.md`.
