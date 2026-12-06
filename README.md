# Crown of Ashes

A zero-dependency, dark medieval low-fantasy interactive narrative RPG built with **HTML5**, **CSS3**, and **Vanilla ES6+ JavaScript**. Set in the fractured Kingdom of Valen following King Aldric's death, *Crown of Ashes* spans **8 Acts**, **40 playable scenes**, **154 branching choices**, **8 relics**, and **13 distinct endings**.

![Crown of Ashes Preview](assets/images/og_preview.png)

## Key Features

- **8-Act Branching Narrative (`SCHEMA_VERSION = 2`):** Travel from the muddy border roads of Oakhaven through Saltport's smuggler docks, the Sunken Abbey, and Black Pass to the Siege and Throne of Ironhold.
- **13 Distinct Endings & Dynamic Epilogues:**
  - **6 Early / Alternative Endings:** *The Saltbound Exile*, *Chains of Ironhold*, *The Silent Vow*, *Warden of the Border*, *Captain of the Gilded Banner*, and *The Pyre of Parley*.
  - **5 Standard Grand Endings:** *Justice from the Shadows*, *The New Lord of Ironhold*, *The Legendary Blade*, *The Frontier Arbiter*, and *The Price of Doubt*.
  - **2 Secret Prismatic Endings:** *The Bloodless Dawn* and *The Architect of Ruin*, plus conditional **Realm Epilogues (`extraText`)** reflecting surviving allies and relics.
- **Attribute Checks, Combat & Relics:** Build your character across **Might (`STR`)**, **Lore (`INT`)**, **Silver Tongue (`CHA`)**, and **Shadowstep (`AGI`)** via custom creation or 4 archetypes (including the unlockable *Ashwalker*). Passive gear grants `+1 Gear` bonuses while consumables open alternate routes.
- **Scene-Reactive Atmosphere:** Real-time 2D particle weather (`rain`, `blizzard`, `ash`, `mist`, `sparks`, `siege`) paired with a **procedural Web Audio API synthesizer** that generates location-aware soundscapes and 16-bit chiptune cues with zero external audio files.
- **Cockpit HUD & Persistence:** Responsive `100dvh` layout, Paged vs. Full Scene reading modes, conditional stat/gear hover highlights, `localStorage` auto-save with schema migration protection, Endings Codex, 12 Achievements, Oath Compass, and Lore Archive.

## Keyboard Shortcuts

| Key | Action |
| :--- | :--- |
| `1` ? `6` | Select available choice (or skip typewriter to choices) |
| `Space` / `Enter` / `?` | Advance dialogue paragraph or continue from outcome |
| `?` | Rewind to previous dialogue paragraph |
| `T` | Toggle Paged (typewriter) vs. Full Scene text display |
| `M` | Toggle procedural Web Audio sound & ambience |
| `J` | Open Journey Chronicle (Decision Log, Lore & Achievements) |
| `Esc` | Open/close Pause Menu or active modal |

## Quick Start & Quality Assurance

Open `index.html` via any local static server (e.g., `npx serve .` or VS Code Live Server), or run the Node.js verification suite:

```bash
# Validate story schema, graph reachability, and image references
npm run validate

# Run all 16 automated end-to-end route tests covering all 13 endings
npm run test:routes

# Run full validation + E2E test suite
npm test

# Run 6,912 build balance simulations across all 64 starting archetypes
node tests/analyze_balance.js

# Verify image dimensions, aspect ratios, and size budgets (18/18 strict)
node scripts/check_assets.js --strict

# Regenerate the Mermaid story flowchart in docs/STORY_GRAPH.md
npm run graph
```

Append `?debug=1` to the URL in the browser to open the hidden **QA Debug Drawer** for scene jumping, stat/item testing, and instant ending evaluation.

## Project Structure

```text
crown-of-ashes/
??? index.html                 # Single-page cockpit layout, modals & OpenGraph metadata
??? css/style.css              # 16-bit dark-fantasy theme, responsive 100dvh grid & animations
??? js/
?   ??? story_data.js          # 8-Act narrative graph, creation steps, items, flags & ending rules
?   ??? engine.js              # State machine, typewriter, Web Audio synth, particles & persistence
?   ??? validate.js            # Data contract & static integrity validator
??? scripts/
?   ??? check_assets.js        # Image format, aspect ratio & KB budget auditor
?   ??? generate_graph.js      # Automated Mermaid diagram generator
??? tests/
?   ??? simulate_endings.js    # 16 deterministic E2E route assertions
?   ??? analyze_balance.js     # 6,912-run statistical balance analyzer
??? docs/
?   ??? ARCHITECTURE.md        # System design, state lifecycle & rule evaluation architecture
?   ??? STORY_GRAPH.md         # Auto-generated Mermaid flow diagram of all 40 scenes & 13 endings
?   ??? PROJECT_STATUS.md      # Release milestone checklist
??? assets/images/             # 17 optimized 16-bit .webp illustrations + og_preview.png
??? CREDITS.md                 # Team roles, tools & asset attribution
??? CHANGELOG.md               # Version history from prototype to v1.0.0
```

## v1.1.0 Highlights
- 3-chapter full-screen illustrated Prologue (`prologue_01.webp`–`prologue_03.webp`) with motive-aware closing lines.
- Dedicated dungeon ending illustration (`end_chains.webp`) verified under `--strict` asset budget (22/22).
- Final-decision weighting (`preferEnding`) on `s8_03`, early-ending achievement guards, and `node --check` syntax verification in CI.
