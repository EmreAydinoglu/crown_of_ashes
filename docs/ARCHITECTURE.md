# System Architecture ? Crown of Ashes

## 1. Design Philosophy

*Crown of Ashes* separates **narrative data** (`js/story_data.js`) from **runtime presentation and mechanics** (`js/engine.js`) while maintaining zero third-party runtime dependencies. Every scene, check, item effect, epilogue condition, and ending priority rule is declarative JSON-like JavaScript, enabling static graph validation and automated headless route simulation in Node.js.

## 2. Runtime Modules

### Narrative Data Layer (`js/story_data.js`)
- **`SCHEMA_VERSION = 2`:** Defines `CREATION` (base attributes, stat caps, 3-step origin questions), `LABELS` (human-readable names for stats, items, and flags), `STORY` (prologue, start node, and 40 playable scene nodes and 13 ending nodes), and `ENDING_RULES` (ordered priority evaluation rules).
- **Node Contract:**
  - *Standard Scene Node:* `{ act, title, image, sound, text, choices[] }`
  - *Choice Object:* `{ label, requires?, consumeItem?, check? | combat?, setFlag?, reward?, resultText?, nextNode }`
  - *Ending Node:* `{ ending: true, secret?, badge, title, image, sound, text, extraText[], summaryReason, hint }`

### Core Game Engine (`js/engine.js`)
- **State Machine & Persistence:** Tracks `name`, `stats`, `items`, `flags`, `history`, `visitedNodes`, `lastAct`, `currentNode`, and `pendingNextNode` in `localStorage` (`crown_of_ashes_save_v1`). Automatically invalidates incompatible legacy saves when `schemaVersion !== 2`.
- **8-Act Realm March:** Detects transitions across Act boundaries (`getActGroup`) and renders an 8-stop visual progress map (`map_realm.webp`) with act-specific ambient audio and weather particles.
- **Procedural Audio & Particle Engine:**
  - `resolveSceneMood(node)` derives location cues from `node.sound` or `node.image` without overriding scene visuals when `sound === "ambient"`.
  - `updateAmbientSound()` synthesizes filtered brown noise, low-frequency drones, and LFO modulation via the **Web Audio API**.
  - `initParticleCanvas()` renders a 60fps 2D pixel particle overlay (`rain`, `blizzard`, `ash`, `mist`, `sparks`, `siege`, `hearth`, `ember`), respecting `prefers-reduced-motion`.

## 3. Ending Resolution Pipeline

1. **Early / Mid-Journey Endings (6):** Triggered directly by critical choices or failed high-stakes combat checks in Acts III?VI (`end_exile`, `end_chains`, `end_vow`, `end_warden`, `end_mercenary`, `end_martyr`).
2. **Grand Finale Evaluation (`__evaluate__`):** At the climax of Act VIII (`s8_03`), `evaluateEnding()` evaluates `ENDING_RULES` top-to-bottom using boolean combinators (`all`, `any`, `stat`, `flag`, `item`, `twoStats`):
   - **Priority 1?2 (Secret Prismatic):** `end_dawn` (*The Bloodless Dawn*), `end_usurper` (*The Architect of Ruin*)
   - **Priority 3?6 (Standard Grand):** `end_shadow`, `end_lord`, `end_blade`, `end_balance`
   - **Fallback Default:** `end_ashes` (*The Price of Doubt*)

## 4. Automated Verification Pipeline

- **Contract & Reachability (`js/validate.js`):** Verifies schema fields, ensures zero broken `nextNode` pointers, confirms all 40 scenes and 13 endings are reachable from `STORY.start`, and checks disk image paths.
- **End-to-End Route Simulation (`tests/simulate_endings.js`):** Executes 16 deterministic playthrough scripts verifying every ending, alternate stat branch, item consumption mechanic, and epilogue trigger.
- **Statistical Balance Analysis (`tests/analyze_balance.js`):** Simulates 6,912 runs across all 64 character creation permutations to ensure no dominant strategy or unreachable threshold exists.
- **Asset Budget Enforcement (`scripts/check_assets.js`):** Parses binary WebP and PNG headers directly in Node.js to validate exact pixel resolutions, 16:9 aspect ratios, and KB size caps (`< 150 KB` per WebP, `< 350 KB` for `og_preview.png`).
