(function () {
  const FULLSCREEN_SCREENS = ["start-screen", "creation-screen", "prologue-screen", "map-screen", "game-screen", "ending-screen"];
  const CENTERED_SCREENS = [];

  const SCHEMA_VERSION = 2;
  const STORAGE_KEY = "crown_of_ashes_save_v1";
  const ENDINGS_CODEX_KEY = "crown_of_ashes_endings_v1";
  const ACHIEVEMENTS_KEY = "crown_of_ashes_achievements_v1";
  const PREFS_KEY = "crown_of_ashes_prefs_v1";

  let audioCtx = null;
  let audioEnabled = false;
  let ambientNodes = null;
  let activeScreen = "start-screen";
  let typewriterTimer = null;
  let typewriterFinishFn = null;
  let particleMode = "ember";
  let textDisplayMode = "paged"; // "paged" | "full"
  let migratedOldSave = false;

  // Character creation accordion & archetype state
  let openCreationStepId = null;
  let selectedArchetypeId = null;
  let prologueSlideIndex = 0;

  // Paragraph-by-paragraph dialogue state
  let dialogueChunks = [];
  let currentChunkIndex = 0;
  let isCurrentChunkTyping = false;

  // Abandon & Restart two-click confirmation state
  let restartConfirmTimer = null;

  const ITEM_ICONS = {
    master_dagger: `<svg viewBox="0 0 16 16" width="20" height="20" shape-rendering="crispEdges"><path fill="#d8e2ec" d="M11 2h3v3l-5 5-2-2z"/><path fill="#9fb3c8" d="M12 3h1v2l-4 4-1-1z"/><path fill="#f2b63d" d="M5 7l4 4-1 1-4-4z"/><path fill="#6e4226" d="M3 11l2 2-2 2-2-2z"/></svg>`,
    hunter_cloak: `<svg viewBox="0 0 16 16" width="20" height="20" shape-rendering="crispEdges"><path fill="#3a5a40" d="M6 2h4l2 3 2 8H2l2-8z"/><path fill="#588157" d="M6 3h4l1 3 1 6H4l1-6z"/><rect x="7" y="5" width="2" height="2" fill="#f2b63d"/></svg>`,
    gold_pouch: `<svg viewBox="0 0 16 16" width="20" height="20" shape-rendering="crispEdges"><path fill="#9c6238" d="M6 2h4v2H6zm-1 3h6l2 3v5l-2 2H5l-2-2V8z"/><rect x="7" y="8" width="2" height="3" fill="#f2b63d"/></svg>`,
    family_seal: `<svg viewBox="0 0 16 16" width="20" height="20" shape-rendering="crispEdges"><path fill="#f2b63d" d="M5 3h6v3h2v6h-2v2H5v-2H3V6h2z"/><rect x="6" y="6" width="4" height="5" fill="#2c190e"/><rect x="7" y="7" width="2" height="3" fill="#ffd166"/></svg>`,
    treason_proof: `<svg viewBox="0 0 16 16" width="20" height="20" shape-rendering="crispEdges"><path fill="#e6d5b8" d="M3 2h8l2 2v10H3z"/><path fill="#6e4226" d="M5 5h6v1H5zm0 3h5v1H5z"/><path fill="#b84a4a" d="M8 10h3v3H8z"/></svg>`,
    secret_letter: `<svg viewBox="0 0 16 16" width="20" height="20" shape-rendering="crispEdges"><path fill="#f4e8d1" d="M2 4h12v8H2z"/><path fill="#c2b092" d="M3 5l5 4 5-4v1l-5 4-5-4z"/><rect x="7" y="7" width="2" height="2" fill="#b84a4a"/></svg>`,
    smuggler_pass: `<svg viewBox="0 0 16 16" width="20" height="20" shape-rendering="crispEdges"><path fill="#d9cbb3" d="M2 4h12v8H2z"/><path fill="#7a6855" d="M4 6h5v1H4zm0 2h4v1H4z"/><path fill="#a33333" d="M10 7h3v3h-3z"/><rect x="11" y="8" width="1" height="1" fill="#f2b63d"/></svg>`,
    abbey_charter: `<svg viewBox="0 0 16 16" width="20" height="20" shape-rendering="crispEdges"><path fill="#efe3c8" d="M4 2h8v12H4z"/><path fill="#c9b58e" d="M3 2h1v12H3zm9 0h1v12h-1z"/><path fill="#7c5832" d="M6 4h4v1H6zm0 2h4v1H6zm0 2h3v1H6z"/><path fill="#d49b27" d="M7 10h2v3H7z"/></svg>`,
    gilded_token: `<svg viewBox="0 0 16 16" width="20" height="20" shape-rendering="crispEdges"><path fill="#f2b63d" d="M5 2h6v2h2v8h-2v2H5v-2H3V4h2z"/><path fill="#b87d14" d="M5 4h6v8H5z"/><path fill="#ffe082" d="M7 5h2v2h2v2H9v2H7V9H5V7h2z"/></svg>`,
    default: `<svg viewBox="0 0 16 16" width="20" height="20" shape-rendering="crispEdges"><path fill="#f2b63d" d="M7 2h2v3h3v2H9v7H7V7H4V5h3z"/></svg>`
  };

  const ITEM_LORE = {
    master_dagger: {
      title: "Oathbreaker's Edge (Masterwork Dagger)",
      category: "PASSIVE +1 GEAR",
      lore: "Forged at the border from twice-folded river steel, balanced for silent draws in narrow alleys. Iron never lies, even when lords do.",
      effect: "Permanently adds +1 to close-quarters Combat checks without being consumed."
    },
    hunter_cloak: {
      title: "Whisperweave Mantle (Scout's Cloak)",
      category: "PASSIVE +1 GEAR",
      lore: "Stitched from oil-treated wolf pelts and moss-dyed wool by royal foresters. Rain beads off its shoulders while its hem swallows footsteps in brush and stone.",
      effect: "Permanently adds +1 to stealth, pursuit, and Agility checks."
    },
    gold_pouch: {
      title: "Sovereign's Purse (Heavy Gold Pouch)",
      category: "CONSUMABLE",
      lore: "Heavy minted crowns stamped before King Aldric's death fractured the treasury. Coin still buys loose tongues and dry wagons faster than steel.",
      effect: "Spent once on Bribe or Aid choices to bypass resistance or win allies."
    },
    family_seal: {
      title: "Exiled House Signet (Family Seal)",
      category: "STORY RELIC",
      lore: "A tarnished silver ring engraved with the ancient crest of your fallen house. Even in Ironhold's vaulted hall, elders still recognize its wax impression.",
      effect: "Preserved noble relic required to claim ancient council rights and the Lord ending."
    },
    treason_proof: {
      title: "Blood-Stained Ledger (Treason Proof)",
      category: "STORY RELIC",
      lore: "Coded supply manifests and signed writs tying Lord Vane to foreign mercenaries. In the right hands, ink cuts deeper than a broadsword.",
      effect: "Critical evidence required to expose Lord Vane and claim the Shadow ending."
    },
    secret_letter: {
      title: "Ciphered Dispatch (Treason Letter)",
      category: "STORY RELIC",
      lore: "A black-wax dispatch intercepted from northern couriers, written in military shorthand. Every line proves a conspiracy reaching the siege of Ironhold.",
      effect: "Unlocks hidden intelligence dialogue and secret paths."
    },
    smuggler_pass: {
      title: "Saltport Wax Pass",
      category: "CONSUMABLE / PASS",
      lore: "A brine-stained dockmaster's writ stamped in crimson harbor wax. Every tide-gate captain from Saltport to the river locks knows who issued it—and what happens to those who refuse it.",
      effect: "Grants safe passage through harbor blockades, postern gates, or smuggler routes."
    },
    abbey_charter: {
      title: "Aldric's Last Charter",
      category: "STORY RELIC",
      lore: "Recovered from the flood-darkened vaults of the Sunken Abbey, bearing King Aldric's final royal seal and succession codicil witnessed by the Abbot.",
      effect: "Irrefutable legal legitimacy before the Council of Ironhold and key to the Lord ending."
    },
    gilded_token: {
      title: "Gilded Company Token",
      category: "STORY RELIC",
      lore: "A heavy octagonal coin struck in tarnished gold by Captain Varro's free-company captains. Where iron banners falter, the Gilded Banner marches for whoever holds their mark.",
      effect: "Commands the loyalty of the Gilded Company mercenaries at critical turning points."
    }
  };

  const LORE_ARCHIVE = [
    {
      id: "lore_road",
      title: "The Ironhold Trade Road",
      unlockWhen: () => true,
      text: "Since King Aldric died without naming an undisputed heir, tax collectors vanished and deserters claimed the crossroads. Every mile toward Ironhold is weighed in steel or silver."
    },
    {
      id: "lore_crown",
      title: "The Fractured Realm of Valen",
      unlockWhen: (st) => (st.visitedNodes || []).length >= 2,
      text: "King Aldric ruled Valen for thirty winters through uneasy pacts between border lords and the Council. When his fever turned fatal, rival banners tore the realm apart."
    },
    {
      id: "lore_crow",
      title: "Black Crow & The Thornwood Revolt",
      unlockWhen: (st) =>
        Boolean(st.flags.faction_crow || st.flags.convoy_burned) || (st.visitedNodes || []).length >= 3,
      text: "Born from starving villagers and deserters in the Thornwood, Black Crow's banners demand an end to noble levies—though some warn their torches burn grain and tyrant alike."
    },
    {
      id: "lore_vane",
      title: "Lord Vane & The Northern March",
      unlockWhen: (st) =>
        Boolean(st.flags.faction_vane || st.flags.treason_proof) || (st.visitedNodes || []).length >= 4,
      text: "Lord Vane commands the iron-disciplined northern garrisons under the banner of order, yet dark whispers link his coin to the mercenaries who broke the border passes."
    },
    {
      id: "lore_saltport",
      title: "Saltport & The Sunken Abbey",
      unlockWhen: (st) =>
        Boolean(st.items.includes("smuggler_pass") || st.items.includes("abbey_charter")) ||
        (st.visitedNodes || []).length >= 6,
      text: "Along the salt-choked western coast, smugglers ferry contraband beneath storm lanterns while the half-submerged cloisters of the Sunken Abbey guard King Aldric's forgotten writs."
    },
    {
      id: "lore_throne",
      title: "Black Pass & The Throne of Ashes",
      unlockWhen: (st) => (st.visitedNodes || []).length >= 8 || loadUnlockedEndings().length > 0,
      text: "Beyond the blizzard-swept stone bridge of Black Pass stands Ironhold—the last granite fortress that can crown a ruler for Valen or bury the kingdom in ash."
    }
  ];

  const ACHIEVEMENTS = [
    { id: "first_steps", title: "Roadbound", desc: "Set foot onto Valen's fractured roads for the first time." },
    { id: "armed_ready", title: "Quartermaster", desc: "Carry 2 or more relics or items in your pack at once." },
    { id: "secret_keeper", title: "Whispers in Ink", desc: "Uncover treasonous evidence or ciphered royal correspondence." },
    { id: "double_agent", title: "Double Agent", desc: "Play both Lord Vane and Black Crow against one another from the shadows." },
    { id: "border_oath", title: "Shield of Ashwood", desc: "Swear the Warden's Oath to hold Ashwood Keep against the storm." },
    { id: "end_mercenary", title: "Gilded Captain", desc: "Claim command of the Gilded Banner and forge your own mercenary rule." },
    { id: "end_usurper", title: "Architect of Ruin", desc: "Unlock the secret Usurper ending through ruthless intrigue." },
    { id: "unscathed", title: "Unscathed", desc: "Complete a full journey without failing a single attribute or combat check." },
    { id: "scarred_survivor", title: "Scarred Survivor", desc: "Endure 3 or more setbacks in a single run and still reach the end." },
    { id: "silver_tongue", title: "Silver Tongue", desc: "Reach a victory ending without entering a single combat duel." },
    { id: "ashes_to_ashes", title: "From the Pyre", desc: "Witness the realm fall to cinders in the Ashes ending." },
    { id: "chronicler", title: "Keeper of Fates", desc: "Unlock all standard endings in the Endings Codex." }
  ];

  function createDefaultState() {
    return {
      schemaVersion: SCHEMA_VERSION,
      name: "",
      creationAnswers: {},
      stats: { str: 2, int: 2, cha: 2, agi: 2 },
      items: [],
      flags: {},
      history: [],
      visitedNodes: [],
      lastAct: null,
      currentNode: STORY.start,
      pendingNextNode: null
    };
  }

  const state = createDefaultState();

  /* ---------------- STORAGE & PREFS HELPERS ---------------- */
  function isStorageAvailable() {
    try {
      const testKey = "__coa_test__";
      localStorage.setItem(testKey, "1");
      localStorage.removeItem(testKey);
      return true;
    } catch (e) {
      return false;
    }
  }

  const hasStorage = isStorageAvailable();

  function loadPrefs() {
    if (!hasStorage) return;
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed.textDisplayMode === "full" || parsed.textDisplayMode === "paged") {
        textDisplayMode = parsed.textDisplayMode;
      }
    } catch (e) {}
  }

  function savePrefs() {
    if (!hasStorage) return;
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify({ textDisplayMode }));
    } catch (e) {}
  }

  function saveGame() {
    if (!hasStorage) return;
    try {
      state.schemaVersion = SCHEMA_VERSION;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function clearSave() {
    if (!hasStorage) return;
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {}
  }

  function loadSavedGame() {
    if (!hasStorage) return null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return null;

      // Save Migration Protection: invalidate legacy 3-Act saves or orphaned node IDs
      const hasValidSchema = parsed.schemaVersion === SCHEMA_VERSION;
      const hasValidCurrent = Boolean(parsed.currentNode && STORY.nodes[parsed.currentNode]);
      const hasValidPending =
        !parsed.pendingNextNode ||
        parsed.pendingNextNode === "__evaluate__" ||
        Boolean(STORY.nodes[parsed.pendingNextNode]);
      const hasValidVisited =
        !Array.isArray(parsed.visitedNodes) ||
        parsed.visitedNodes.every((id) => Boolean(STORY.nodes[id]));

      if (!hasValidSchema || !hasValidCurrent || !hasValidPending || !hasValidVisited) {
        clearSave();
        migratedOldSave = true;
        return null;
      }

      const defaults = createDefaultState();
      return {
        ...defaults,
        ...parsed,
        schemaVersion: SCHEMA_VERSION,
        creationAnswers:
          parsed.creationAnswers && typeof parsed.creationAnswers === "object" ? parsed.creationAnswers : {},
        stats: { ...defaults.stats, ...(parsed.stats || {}) },
        items: Array.isArray(parsed.items) ? parsed.items : [],
        flags: parsed.flags && typeof parsed.flags === "object" ? parsed.flags : {},
        history: Array.isArray(parsed.history) ? parsed.history : [],
        visitedNodes: Array.isArray(parsed.visitedNodes) ? parsed.visitedNodes : []
      };
    } catch (e) {
      clearSave();
      return null;
    }
  }

  function getEndingEntries() {
    return Object.entries(STORY.nodes || {}).filter(([, node]) => Boolean(node.ending));
  }

  function getStandardEndingIds() {
    return getEndingEntries()
      .filter(([, node]) => !node.secret)
      .map(([id]) => id);
  }

  function loadUnlockedEndings() {
    if (!hasStorage) return [];
    try {
      const raw = localStorage.getItem(ENDINGS_CODEX_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter((id) => Boolean(STORY.nodes[id]?.ending));
    } catch (e) {
      return [];
    }
  }

  function recordUnlockedEnding(endingId) {
    if (!hasStorage || !endingId || !STORY.nodes[endingId]?.ending) return;
    try {
      const unlocked = loadUnlockedEndings();
      if (!unlocked.includes(endingId)) {
        unlocked.push(endingId);
        localStorage.setItem(ENDINGS_CODEX_KEY, JSON.stringify(unlocked));
      }
    } catch (e) {}
    refreshCodexButtons();
  }

  function loadUnlockedAchievements() {
    if (!hasStorage) return [];
    try {
      const raw = localStorage.getItem(ACHIEVEMENTS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function unlockAchievement(achId) {
    const def = ACHIEVEMENTS.find((a) => a.id === achId);
    if (!def) return;
    const unlocked = loadUnlockedAchievements();
    if (unlocked.includes(achId)) return;

    unlocked.push(achId);
    if (hasStorage) {
      try {
        localStorage.setItem(ACHIEVEMENTS_KEY, JSON.stringify(unlocked));
      } catch (e) {}
    }

    showToast("Achievement Unlocked", def.title, def.desc);
    playTone("item");
  }

  function evaluateMidGameAchievements() {
    if ((state.visitedNodes || []).length >= 1) unlockAchievement("first_steps");
    if ((state.items || []).length >= 2) unlockAchievement("armed_ready");
    if (
      Boolean(state.flags.treason_proof) ||
      state.items.includes("treason_proof") ||
      state.items.includes("secret_letter")
    ) {
      unlockAchievement("secret_keeper");
    }
    if (Boolean(state.flags.double_agent)) {
      unlockAchievement("double_agent");
    }
    if (Boolean(state.flags.border_oath)) {
      unlockAchievement("border_oath");
    }
  }

  function evaluateEndingAchievements(endingId) {
    evaluateMidGameAchievements();
    const history = state.history || [];
    const failCount = history.filter((h) => h.outcome === "fail").length;
    const combatCount = history.filter((h) => h.isCombat).length;
    const GRAND_ENDINGS = new Set([
      "end_shadow",
      "end_lord",
      "end_blade",
      "end_balance",
      "end_ashes",
      "end_dawn",
      "end_usurper"
    ]);
    const isGrandEnding = GRAND_ENDINGS.has(endingId);
    const isAshes = endingId === "end_ashes";
    const isDefeatOrPyre = isAshes || endingId === "end_chains" || endingId === "end_martyr";

    if (isGrandEnding && !isAshes && history.length > 0 && failCount === 0) unlockAchievement("unscathed");
    if (failCount >= 3) unlockAchievement("scarred_survivor");
    if (isGrandEnding && !isDefeatOrPyre && combatCount === 0) unlockAchievement("silver_tongue");
    if (isAshes) unlockAchievement("ashes_to_ashes");
    if (endingId === "end_warden" || Boolean(state.flags.border_oath)) unlockAchievement("border_oath");
    if (endingId === "end_mercenary") unlockAchievement("end_mercenary");
    if (endingId === "end_usurper") unlockAchievement("end_usurper");

    const standardIds = getStandardEndingIds();
    const unlocked = loadUnlockedEndings();
    if (standardIds.length > 0 && standardIds.every((id) => unlocked.includes(id))) {
      unlockAchievement("chronicler");
    }
  }

  function showToast(eyebrow, title, desc) {
    const container = document.getElementById("toast-container");
    if (!container) return;

    const card = document.createElement("div");
    card.className = "toast-card";

    const eyebrowEl = document.createElement("div");
    eyebrowEl.className = "toast-eyebrow";
    eyebrowEl.textContent = eyebrow;

    const titleEl = document.createElement("div");
    titleEl.className = "toast-title";
    titleEl.textContent = title;

    const descEl = document.createElement("div");
    descEl.className = "toast-desc";
    descEl.textContent = desc;

    card.appendChild(eyebrowEl);
    card.appendChild(titleEl);
    card.appendChild(descEl);
    container.appendChild(card);

    setTimeout(() => {
      card.style.opacity = "0";
      card.style.transition = "opacity 0.25s ease";
      setTimeout(() => card.remove(), 260);
    }, 3600);
  }

  function refreshCodexButtons() {
    const total = getEndingEntries().length || 13;
    const count = loadUnlockedEndings().length;
    const label = `Endings Codex (${count} / ${total})`;
    const startBtn = document.getElementById("btn-open-codex-start");
    const endBtn = document.getElementById("btn-open-codex-ending");
    const pauseBtn = document.getElementById("btn-pause-codex");
    if (startBtn) startBtn.textContent = label;
    if (endBtn) endBtn.textContent = label;
    if (pauseBtn) pauseBtn.textContent = label;
  }

  function refreshContinueButton() {
    const btn = document.getElementById("btn-continue-game");
    const saved = loadSavedGame();
    if (saved && !STORY.nodes[saved.currentNode]?.ending) {
      btn.classList.remove("hidden");
      btn.textContent = `Continue Journey (${saved.name || "Wanderer"})`;
    } else {
      btn.classList.add("hidden");
    }
  }

  /* ---------------- SCENE-REACTIVE WEATHER & PARTICLE CANVAS ---------------- */
  function resolveSceneMood(node) {
    if (!node) return "";
    const explicitSound = typeof node.sound === "string" ? node.sound.trim() : "";
    if (explicitSound && explicitSound.toLowerCase() !== "ambient") {
      return explicitSound;
    }
    return node.image || node.act || explicitSound;
  }

  function detectParticleMode(sourceHint) {
    const key = (sourceHint || "").toLowerCase();
    if (key.includes("ashes") || key.includes("pyre")) return "ash";
    if (key.includes("pass") || key.includes("blizzard")) return "blizzard";
    if (key.includes("road") || key.includes("harbor") || key.includes("rain")) return "rain";
    if (key.includes("tavern")) return "hearth";
    if (key.includes("forest") || key.includes("ruins")) return "mist";
    if (key.includes("camp")) return "sparks";
    if (key.includes("castle") || key.includes("throne") || key.includes("siege")) return "siege";
    return "ember";
  }

  function initParticleCanvas() {
    const canvas = document.getElementById("ambient-canvas");
    if (!canvas) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    window.addEventListener("resize", () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    const particles = Array.from({ length: 42 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() < 0.6 ? 2 : 3,
      speedY: 0.3 + Math.random() * 0.65,
      driftX: (Math.random() - 0.5) * 0.45,
      alpha: 0.25 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2
    }));

    function tick() {
      ctx.clearRect(0, 0, width, height);

      particles.forEach((p) => {
        p.phase += 0.02;

        if (particleMode === "rain") {
          p.y += p.speedY * 7.5;
          p.x -= 1.35;
          if (p.y > height + 12) {
            p.y = -12;
            p.x = Math.random() * (width + 120);
          }
          if (p.x < -20) p.x = width + 10;
          ctx.fillStyle = `rgba(168, 198, 232, ${p.alpha * 0.42})`;
          ctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 7);
          return;
        }

        if (particleMode === "blizzard") {
          p.y += p.speedY * 3.2;
          p.x -= 3.6 + Math.sin(p.phase) * 0.9;
          if (p.y > height + 10) {
            p.y = -10;
            p.x = Math.random() * (width + 140);
          }
          if (p.x < -20) p.x = width + 10;
          ctx.fillStyle = `rgba(220, 235, 250, ${p.alpha * 0.65})`;
          ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
          return;
        }

        if (particleMode === "ash") {
          p.y += p.speedY * 1.15;
          p.x += Math.sin(p.phase) * 0.45 + p.driftX;
          if (p.y > height + 10) {
            p.y = -10;
            p.x = Math.random() * width;
          }
          ctx.fillStyle =
            p.size === 3 ? `rgba(195, 95, 95, ${p.alpha * 0.65})` : `rgba(185, 178, 172, ${p.alpha * 0.7})`;
        } else if (particleMode === "mist") {
          p.y -= p.speedY * 0.35;
          p.x += Math.sin(p.phase) * 0.6 + 0.25;
          if (p.y < -10) p.y = height + 10;
          if (p.x > width + 10) p.x = -10;
          ctx.fillStyle = `rgba(148, 206, 166, ${p.alpha * 0.48})`;
        } else if (particleMode === "sparks" || particleMode === "siege") {
          p.y -= p.speedY * 1.65;
          p.x += Math.sin(p.phase) * 0.8 + 0.55;
          if (p.y < -10) {
            p.y = height + 10;
            p.x = Math.random() * width;
          }
          if (p.x > width + 10) p.x = -10;
          ctx.fillStyle =
            p.size === 3 ? `rgba(240, 110, 62, ${p.alpha * 0.75})` : `rgba(242, 182, 61, ${p.alpha * 0.7})`;
        } else {
          p.y -= p.speedY;
          p.x += Math.sin(p.phase) * 0.35 + p.driftX;
          if (p.y < -10) {
            p.y = height + 10;
            p.x = Math.random() * width;
          }
          ctx.fillStyle = `rgba(242, 182, 61, ${p.alpha * 0.65})`;
        }

        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      });

      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  /* ---------------- 16-BIT WEB AUDIO & PROCEDURAL AMBIENCE ---------------- */
  function ensureAudioContext() {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContext();
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  }

  function stopAmbientSound() {
    if (!ambientNodes) return;
    const oldNodes = ambientNodes;
    ambientNodes = null;
    try {
      if (audioCtx) {
        const now = audioCtx.currentTime;
        oldNodes.masterGain.gain.cancelScheduledValues(now);
        oldNodes.masterGain.gain.setValueAtTime(Math.max(oldNodes.masterGain.gain.value, 0.0001), now);
        oldNodes.masterGain.gain.setTargetAtTime(0.0001, now, 0.04);
      }
      setTimeout(() => {
        try { oldNodes.noiseSource?.stop(); } catch (e) {}
        try { oldNodes.droneOsc?.stop(); } catch (e) {}
        try { oldNodes.lfoOsc?.stop(); } catch (e) {}
        try { oldNodes.noiseSource?.disconnect(); } catch (e) {}
        try { oldNodes.droneOsc?.disconnect(); } catch (e) {}
        try { oldNodes.lfoOsc?.disconnect(); } catch (e) {}
        try { oldNodes.masterGain?.disconnect(); } catch (e) {}
      }, 180);
    } catch (e) {}
  }

  function updateAmbientSound(moodKey) {
    if (!audioEnabled) {
      stopAmbientSound();
      return;
    }
    if (activeScreen !== "game-screen" && activeScreen !== "ending-screen" && activeScreen !== "map-screen" && activeScreen !== "prologue-screen") {
      stopAmbientSound();
      return;
    }

    try {
      const ctx = ensureAudioContext();
      stopAmbientSound();

      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.04 * white) / 1.04;
        lastOut = output[i];
      }

      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = noiseBuffer;
      noiseSource.loop = true;

      const filter = ctx.createBiquadFilter();
      const droneOsc = ctx.createOscillator();
      const droneGain = ctx.createGain();
      const masterGain = ctx.createGain();
      let lfoOsc = null;

      const key = (moodKey || "").toLowerCase();
      if (key.includes("tavern")) {
        filter.type = "bandpass";
        filter.frequency.value = 340;
        filter.Q.value = 1.2;
        droneOsc.type = "triangle";
        droneOsc.frequency.value = 110;
        droneGain.gain.value = 0.012;
        masterGain.gain.value = 0.022;
      } else if (key.includes("harbor")) {
        filter.type = "lowpass";
        filter.frequency.value = 280;
        filter.Q.value = 1.4;
        droneOsc.type = "sine";
        droneOsc.frequency.value = 73.42;
        droneGain.gain.value = 0.014;
        masterGain.gain.value = 0.024;

        lfoOsc = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfoOsc.type = "sine";
        lfoOsc.frequency.value = 0.14;
        lfoGain.gain.value = 110;
        lfoOsc.connect(lfoGain);
        lfoGain.connect(filter.frequency);
        lfoOsc.start();
      } else if (key.includes("blizzard") || key.includes("pass")) {
        filter.type = "bandpass";
        filter.frequency.value = 620;
        filter.Q.value = 3.2;
        droneOsc.type = "sine";
        droneOsc.frequency.value = 92.5;
        droneGain.gain.value = 0.011;
        masterGain.gain.value = 0.022;

        lfoOsc = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfoOsc.type = "sine";
        lfoOsc.frequency.value = 0.22;
        lfoGain.gain.value = 180;
        lfoOsc.connect(lfoGain);
        lfoGain.connect(filter.frequency);
        lfoOsc.start();
      } else if (key.includes("siege") || key.includes("castle") || key.includes("camp") || key.includes("throne") || key.includes("council")) {
        filter.type = "lowpass";
        filter.frequency.value = 210;
        droneOsc.type = "sawtooth";
        droneOsc.frequency.value = 65.41;
        droneGain.gain.value = 0.014;
        masterGain.gain.value = 0.024;
      } else if (key.includes("ashes")) {
        filter.type = "bandpass";
        filter.frequency.value = 520;
        filter.Q.value = 2.4;
        droneOsc.type = "sine";
        droneOsc.frequency.value = 73.42;
        droneGain.gain.value = 0.015;
        masterGain.gain.value = 0.024;
      } else if (key.includes("rain") || key.includes("road")) {
        filter.type = "bandpass";
        filter.frequency.value = 460;
        filter.Q.value = 1.5;
        droneOsc.type = "triangle";
        droneOsc.frequency.value = 82.41;
        droneGain.gain.value = 0.01;
        masterGain.gain.value = 0.021;
      } else {
        filter.type = "bandpass";
        filter.frequency.value = 420;
        filter.Q.value = 1.8;
        droneOsc.type = "triangle";
        droneOsc.frequency.value = 82.41;
        droneGain.gain.value = 0.01;
        masterGain.gain.value = 0.02;
      }

      noiseSource.connect(filter);
      filter.connect(masterGain);

      const targetGain = masterGain.gain.value;
      masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      masterGain.gain.linearRampToValueAtTime(targetGain, ctx.currentTime + 0.18);

      droneOsc.connect(droneGain);
      droneGain.connect(masterGain);
      masterGain.connect(ctx.destination);

      noiseSource.start();
      droneOsc.start();
      ambientNodes = { noiseSource, droneOsc, lfoOsc, masterGain };
    } catch (e) {}
  }

  function playTone(type) {
    if (!audioEnabled) return;
    try {
      const ctx = ensureAudioContext();

      const sequences = {
        click: {
          wave: "square",
          vol: 0.045,
          notes: [
            { freq: 523.25, dur: 0.045 },
            { freq: 659.25, dur: 0.055 }
          ]
        },
        item: {
          wave: "triangle",
          vol: 0.08,
          notes: [
            { freq: 587.33, dur: 0.07 },
            { freq: 880.0, dur: 0.07 },
            { freq: 1174.66, dur: 0.14 }
          ]
        },
        success: {
          wave: "triangle",
          vol: 0.085,
          notes: [
            { freq: 440.0, dur: 0.075 },
            { freq: 554.37, dur: 0.075 },
            { freq: 659.25, dur: 0.16 }
          ]
        },
        fail: {
          wave: "sawtooth",
          vol: 0.055,
          notes: [
            { freq: 220.0, dur: 0.1 },
            { freq: 185.0, dur: 0.1 },
            { freq: 146.83, dur: 0.18 }
          ]
        },
        ending: {
          wave: "triangle",
          vol: 0.085,
          notes: [
            { freq: 392.0, dur: 0.09 },
            { freq: 493.88, dur: 0.09 },
            { freq: 587.33, dur: 0.09 },
            { freq: 783.99, dur: 0.12 },
            { freq: 987.77, dur: 0.24 }
          ]
        },
        ending_ashes: {
          wave: "sawtooth",
          vol: 0.05,
          notes: [
            { freq: 293.66, dur: 0.14 },
            { freq: 261.63, dur: 0.14 },
            { freq: 220.0, dur: 0.16 },
            { freq: 164.81, dur: 0.3 }
          ]
        }
      };

      const seq = sequences[type] || sequences.click;
      let cursor = ctx.currentTime;

      seq.notes.forEach((step) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = seq.wave;
        osc.frequency.setValueAtTime(step.freq, cursor);

        gain.gain.setValueAtTime(seq.vol, cursor);
        gain.gain.exponentialRampToValueAtTime(0.001, cursor + step.dur);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(cursor);
        osc.stop(cursor + step.dur + 0.01);
        cursor += step.dur * 0.92;
      });
    } catch (e) {}
  }

  /* ---------------- DIALOGUE ENGINE (PAGED / FULL MODES) ---------------- */
  function cancelTypewriter() {
    if (typewriterTimer) {
      clearInterval(typewriterTimer);
      typewriterTimer = null;
    }
    typewriterFinishFn = null;
    isCurrentChunkTyping = false;
  }

  function finishCurrentChunkTyping() {
    if (typeof typewriterFinishFn === "function") {
      const fn = typewriterFinishFn;
      cancelTypewriter();
      fn();
    }
  }

  function splitIntoDialogueChunks(rawText, extraEntries) {
    const formatted = interpolateText(rawText);
    const rawParas = formatted
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean);

    const chunks = [];
    rawParas.forEach((p) => {
      if (p.length > 220) {
        const sentences = p.match(/[^.!?]+[.!?]+(?:\s+|$)/g) || [p];
        let buf = "";
        sentences.forEach((s) => {
          if ((buf + s).length > 205 && buf.trim()) {
            chunks.push({ text: buf.trim(), isExtra: false });
            buf = s;
          } else {
            buf += s;
          }
        });
        if (buf.trim()) chunks.push({ text: buf.trim(), isExtra: false });
      } else {
        chunks.push({ text: p, isExtra: false });
      }
    });

    (extraEntries || []).forEach((entry) => {
      const matched =
        (entry.when?.flag && state.flags[entry.when.flag]) ||
        (entry.when?.item && state.items.includes(entry.when.item));
      if (matched) {
        chunks.push({ text: interpolateText(entry.text), isExtra: true });
      }
    });

    if (chunks.length === 0) {
      chunks.push({ text: "", isExtra: false });
    }
    return chunks;
  }

  function isDialogueComplete() {
    if (textDisplayMode === "full") return true;
    return currentChunkIndex >= dialogueChunks.length - 1 && !isCurrentChunkTyping;
  }

  function updateChoicesReadiness() {
    const choicesContainer = document.getElementById("choices-container");
    const lockHint = document.getElementById("choices-lock-hint");
    const prevBtn = document.getElementById("btn-prev-para");
    const nextBtn = document.getElementById("btn-next-para");
    const skipBtn = document.getElementById("btn-skip-para");
    const counterEl = document.getElementById("para-counter");
    const promptEl = document.getElementById("dialogue-prompt-hint");

    if (textDisplayMode === "full") {
      counterEl.textContent = "Full";
      prevBtn.classList.add("hidden");
      nextBtn.classList.add("hidden");
      skipBtn.classList.add("hidden");
      choicesContainer.classList.remove("reading-hold");
      lockHint.textContent = "Keys [1-6]";
      promptEl.textContent = "Choose your action →";
      promptEl.classList.add("done");
      return;
    }

    const isLast = currentChunkIndex >= dialogueChunks.length - 1;
    counterEl.textContent = `${currentChunkIndex + 1} / ${dialogueChunks.length}`;
    prevBtn.classList.toggle("hidden", currentChunkIndex <= 0);
    nextBtn.classList.toggle("hidden", isLast && !isCurrentChunkTyping);
    skipBtn.classList.toggle("hidden", isLast && !isCurrentChunkTyping);

    if (isLast && !isCurrentChunkTyping) {
      choicesContainer.classList.remove("reading-hold");
      lockHint.textContent = "Keys [1-6]";
      promptEl.textContent = "Choose your action →";
      promptEl.classList.add("done");
    } else {
      choicesContainer.classList.add("reading-hold");
      lockHint.textContent = "Read scene first";
      promptEl.textContent = isCurrentChunkTyping
        ? "Click, [Space], or [↓] to complete ▼"
        : "Click, [Space], or [↓] for next ▼";
      promptEl.classList.remove("done");
    }
  }

  function renderFullDialogue() {
    cancelTypewriter();
    currentChunkIndex = dialogueChunks.length - 1;
    const bodyEl = document.getElementById("scene-text");
    bodyEl.className = "dialogue-body";
    bodyEl.innerHTML = "";

    dialogueChunks.forEach((chunk) => {
      const p = document.createElement("p");
      if (chunk.isExtra) p.className = "dialogue-extra-para";
      p.textContent = chunk.text;
      bodyEl.appendChild(p);
    });

    const echoEl = document.getElementById("scene-echo-whisper");
    if (echoEl && echoEl.dataset.whisper) {
      echoEl.classList.remove("hidden");
    }
    updateChoicesReadiness();
  }

  function renderDialogueChunk(index, instant = false) {
    if (textDisplayMode === "full") {
      renderFullDialogue();
      return;
    }

    cancelTypewriter();
    currentChunkIndex = Math.max(0, Math.min(dialogueChunks.length - 1, index));
    const chunk = dialogueChunks[currentChunkIndex];

    const bodyEl = document.getElementById("scene-text");
    bodyEl.className = `dialogue-body${chunk.isExtra ? " is-consequence" : ""}`;
    bodyEl.innerHTML = "";

    const echoEl = document.getElementById("scene-echo-whisper");
    const isLast = currentChunkIndex >= dialogueChunks.length - 1;
    if (echoEl && echoEl.dataset.whisper) {
      echoEl.classList.toggle("hidden", !isLast);
    }

    const reducedMotion =
      instant || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    if (reducedMotion) {
      bodyEl.textContent = chunk.text;
      isCurrentChunkTyping = false;
      updateChoicesReadiness();
      return;
    }

    isCurrentChunkTyping = true;
    const textNode = document.createTextNode("");
    const cursorSpan = document.createElement("span");
    cursorSpan.className = "typewriter-cursor";
    cursorSpan.textContent = "▌";

    bodyEl.appendChild(textNode);
    bodyEl.appendChild(cursorSpan);

    let charIdx = 0;
    const completeNow = () => {
      textNode.nodeValue = chunk.text;
      cursorSpan.remove();
      isCurrentChunkTyping = false;
      updateChoicesReadiness();
    };

    typewriterFinishFn = completeNow;
    updateChoicesReadiness();

    typewriterTimer = setInterval(() => {
      charIdx = Math.min(chunk.text.length, charIdx + 2);
      textNode.nodeValue = chunk.text.slice(0, charIdx);
      if (charIdx >= chunk.text.length) {
        cancelTypewriter();
        completeNow();
      }
    }, 15);
  }

  function advanceDialogue() {
    if (textDisplayMode === "full") return false;
    if (isCurrentChunkTyping) {
      finishCurrentChunkTyping();
      return true;
    }
    if (currentChunkIndex < dialogueChunks.length - 1) {
      playTone("click");
      renderDialogueChunk(currentChunkIndex + 1);
      return true;
    }
    return false;
  }

  function rewindDialogue() {
    if (textDisplayMode === "full") return false;
    if (currentChunkIndex > 0) {
      playTone("click");
      renderDialogueChunk(currentChunkIndex - 1, true);
      return true;
    }
    return false;
  }

  function skipToFinalDialogue() {
    cancelTypewriter();
    if (textDisplayMode === "full") {
      renderFullDialogue();
    } else {
      renderDialogueChunk(dialogueChunks.length - 1, true);
    }
  }

  /* ---------------- UI & NAVIGATION ---------------- */
  function showScreen(screenId) {
    cancelTypewriter();
    activeScreen = screenId;
    const centeredShell = document.getElementById("centered-shell");
    const isFullscreen = FULLSCREEN_SCREENS.includes(screenId);

    document.body.classList.toggle("in-fullscreen", isFullscreen);

    FULLSCREEN_SCREENS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.toggle("hidden", id !== screenId);
    });

    if (centeredShell) {
      if (isFullscreen) {
        centeredShell.classList.add("hidden");
      } else {
        centeredShell.classList.remove("hidden");
        CENTERED_SCREENS.forEach((id) => {
          const el = document.getElementById(id);
          if (el) el.classList.toggle("hidden", id !== screenId);
        });
      }
    }

    if (screenId !== "ending-screen" && screenId !== "game-screen") {
      particleMode = "ember";
    }
    if (screenId === "start-screen" || screenId === "creation-screen") {
      stopAmbientSound();
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function setFrameImage(imgId, src, customContainer = null) {
    const img = document.getElementById(imgId);
    if (!img) return;
    const frame = customContainer || img.parentElement;
    if (!src) {
      img.removeAttribute("src");
      frame.classList.add("no-image");
      return;
    }
    frame.classList.remove("no-image");
    img.onerror = () => frame.classList.add("no-image");
    img.src = src;
  }

  /* ---------------- GEAR LORE MODAL ---------------- */
  function getItemLoreData(itemId) {
    const baseName = LABELS.items?.[itemId] || itemId;
    if (ITEM_LORE[itemId]) return ITEM_LORE[itemId];
    return {
      title: baseName,
      category: "STORY RELIC",
      lore: "A weathered relic carried along the fractured roads of Valen. Its true worth reveals itself when oaths are tested.",
      effect: "Key item or situational advantage during your journey."
    };
  }

  function openItemLoreModal(itemId) {
    const data = getItemLoreData(itemId);
    document.getElementById("item-lore-tag").textContent = data.category;
    document.getElementById("item-lore-icon").innerHTML = ITEM_ICONS[itemId] || ITEM_ICONS.default;
    document.getElementById("item-lore-title").textContent = data.title;
    document.getElementById("item-lore-story").textContent = data.lore;
    document.getElementById("item-lore-effect").textContent = `Effect: ${data.effect}`;
    document.getElementById("item-lore-modal").classList.remove("hidden");
  }

  /* ---------------- CHARACTER CREATION & ACCORDION ---------------- */
  function buildQuickArchetypes() {
    const unlockedCount = loadUnlockedEndings().length;
    return [
      { id: "ironforged", label: "Torin · Ironforged", name: "Torin", targetStat: "str", unlocked: true },
      { id: "scholar", label: "Lyra · Exile Scholar", name: "Lyra", targetStat: "int", unlocked: true },
      { id: "envoy", label: "Cassian · Velvet Envoy", name: "Cassian", targetStat: "cha", unlocked: true },
      {
        id: "ashwalker",
        label: unlockedCount > 0 ? "★ Vesper · Ashwalker" : "🔒 Ashwalker (Win 1 Ending)",
        name: "Vesper",
        targetStat: "agi",
        unlocked: unlockedCount > 0
      }
    ];
  }

  function setOpenCreationStep(stepId) {
    openCreationStepId = stepId;
    document.querySelectorAll(".creation-accordion-item").forEach((item) => {
      const isOpen = item.dataset.stepId === stepId;
      item.classList.toggle("is-open", isOpen);
      const trigger = item.querySelector(".accordion-trigger");
      const panel = item.querySelector(".accordion-panel");
      if (trigger) trigger.setAttribute("aria-expanded", String(isOpen));
      if (panel) panel.classList.toggle("hidden", !isOpen);
    });
  }

  function syncCreationAccordionHeaders() {
    (CREATION.steps || []).forEach((step) => {
      const item = document.querySelector(`.creation-accordion-item[data-step-id="${step.id}"]`);
      if (!item) return;

      const chosenId = state.creationAnswers[step.id];
      const chosenOpt = (step.options || []).find((o) => o.id === chosenId);
      const badge = item.querySelector(".accordion-selected-badge");

      item.classList.toggle("is-completed", Boolean(chosenOpt));
      if (badge) {
        if (chosenOpt) {
          badge.textContent = `✓ ${chosenOpt.label}`;
          badge.classList.add("has-value");
        } else {
          badge.textContent = "Choose...";
          badge.classList.remove("has-value");
        }
      }
    });
  }

  function syncArchetypeButtonSelection() {
    document.querySelectorAll("#archetypes-grid .archetype-btn").forEach((btn) => {
      btn.classList.toggle("selected", btn.dataset.archetypeId === selectedArchetypeId);
    });
  }

  function applyArchetypePreset(preset) {
    if (!preset || !preset.unlocked) return;
    playTone("click");

    selectedArchetypeId = preset.id;
    syncArchetypeButtonSelection();

    const nameInput = document.getElementById("player-name-input");
    nameInput.value = preset.name;
    state.name = preset.name;
    state.creationAnswers = {};

    (CREATION.steps || []).forEach((step, stepIdx) => {
      const opts = step.options || [];
      if (opts.length === 0) return;

      let bestOpt = null;
      let bestScore = 0;
      opts.forEach((o) => {
        const val = o.stats?.[preset.targetStat] || 0;
        if (val > bestScore) {
          bestScore = val;
          bestOpt = o;
        }
      });

      const chosen = bestOpt || opts[stepIdx % opts.length];
      state.creationAnswers[step.id] = chosen.id;

      const stepCards = document.querySelectorAll(`.option-card[data-step-id="${step.id}"]`);
      stepCards.forEach((card) => {
        card.classList.toggle("selected", card.dataset.optId === chosen.id);
      });
    });

    syncCreationAccordionHeaders();
    setOpenCreationStep(null);
    updateCreationPreview();
  }

  function renderArchetypeButtons() {
    const grid = document.getElementById("archetypes-grid");
    if (!grid) return;
    grid.innerHTML = "";

    buildQuickArchetypes().forEach((preset) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `btn archetype-btn${preset.id === "ashwalker" && preset.unlocked ? " unlocked-secret" : ""}`;
      btn.dataset.archetypeId = preset.id;
      btn.disabled = !preset.unlocked;
      btn.textContent = preset.label;
      btn.addEventListener("click", () => applyArchetypePreset(preset));
      grid.appendChild(btn);
    });
  }

  function recalculateCreationState() {
    const base = CREATION.baseStat || 2;
    const cap = CREATION.maxStartStat || 6;
    const stats = { str: base, int: base, cha: base, agi: base };
    const items = [];
    const flags = {};

    (CREATION.steps || []).forEach((step) => {
      const chosenId = state.creationAnswers[step.id];
      const opt = (step.options || []).find((o) => o.id === chosenId);
      if (!opt) return;

      if (opt.stats) {
        Object.entries(opt.stats).forEach(([k, val]) => {
          stats[k] = Math.min(cap, (stats[k] || base) + val);
        });
      }
      if (opt.items) {
        opt.items.forEach((item) => {
          if (!items.includes(item)) items.push(item);
        });
      }
      if (opt.setFlag) {
        Object.assign(flags, opt.setFlag);
      }
    });

    state.stats = stats;
    state.items = items;
    state.flags = flags;
  }

  function updateCreationPreview() {
    recalculateCreationState();

    const nameInput = document.getElementById("player-name-input");
    const trimmed = nameInput.value.trim();
    state.name = trimmed;

    document.getElementById("preview-name").textContent = trimmed || "Unnamed Wanderer";

    const roleTagEl = document.getElementById("preview-archetype-tag");
    if (roleTagEl) {
      const activePreset = buildQuickArchetypes().find((p) => p.id === selectedArchetypeId);
      if (activePreset) {
        roleTagEl.textContent = activePreset.label.replace(/^★\s*/, "");
      } else {
        const fatherStep = (CREATION.steps || [])[0];
        const fatherOpt = fatherStep?.options?.find((o) => o.id === state.creationAnswers[fatherStep.id]);
        roleTagEl.textContent = fatherOpt ? fatherOpt.label : "Custom Origin";
      }
    }

    const previewStatsEl = document.getElementById("preview-stats");
    previewStatsEl.innerHTML = "";
    Object.entries(LABELS.stats).forEach(([k, label]) => {
      const li = document.createElement("li");
      const nameSpan = document.createElement("span");
      nameSpan.textContent = label;
      const valStrong = document.createElement("strong");
      valStrong.textContent = String(state.stats[k]);
      li.appendChild(nameSpan);
      li.appendChild(valStrong);
      previewStatsEl.appendChild(li);
    });

    document.getElementById("preview-items").textContent = state.items.length
      ? state.items.map((id) => LABELS.items[id] || id).join(", ")
      : "None";

    const allStepsAnswered = (CREATION.steps || []).every((s) => Boolean(state.creationAnswers[s.id]));
    const beginBtn = document.getElementById("btn-begin-journey");
    beginBtn.disabled = !(trimmed.length >= 2 && allStepsAnswered);
  }

  function renderCreationScreen() {
    Object.assign(state, createDefaultState());
    selectedArchetypeId = null;

    const nameInput = document.getElementById("player-name-input");
    nameInput.value = "";

    renderArchetypeButtons();

    const container = document.getElementById("creation-steps-container");
    container.innerHTML = "";

    const steps = CREATION.steps || [];

    steps.forEach((step, idx) => {
      const block = document.createElement("div");
      block.className = "creation-accordion-item";
      block.dataset.stepId = step.id;

      const trigger = document.createElement("button");
      trigger.type = "button";
      trigger.className = "accordion-trigger";
      trigger.setAttribute("aria-expanded", "false");

      const title = document.createElement("span");
      title.className = "accordion-step-title";
      title.textContent = `${idx + 1}. ${step.prompt}`;

      const rightWrap = document.createElement("span");
      rightWrap.className = "accordion-trigger-right";

      const selectedBadge = document.createElement("span");
      selectedBadge.className = "accordion-selected-badge";
      selectedBadge.textContent = "Choose...";

      const chevron = document.createElement("span");
      chevron.className = "accordion-chevron";
      chevron.setAttribute("aria-hidden", "true");
      chevron.textContent = "▾";

      rightWrap.appendChild(selectedBadge);
      rightWrap.appendChild(chevron);

      trigger.appendChild(title);
      trigger.appendChild(rightWrap);

      trigger.addEventListener("click", () => {
        playTone("click");
        const nextOpen = openCreationStepId === step.id ? null : step.id;
        setOpenCreationStep(nextOpen);
      });

      const panel = document.createElement("div");
      panel.className = "accordion-panel hidden";

      const grid = document.createElement("div");
      grid.className = "option-grid";

      (step.options || []).forEach((opt) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "option-card";
        btn.dataset.stepId = step.id;
        btn.dataset.optId = opt.id;

        const bonusParts = [];
        if (opt.stats) {
          Object.entries(opt.stats).forEach(([k, v]) => {
            bonusParts.push(`+${v} ${LABELS.stats[k]}`);
          });
        }
        if (opt.items) {
          opt.items.forEach((itemId) => {
            bonusParts.push(LABELS.items[itemId] || itemId);
          });
        }

        const header = document.createElement("div");
        header.className = "option-header";

        const optLabel = document.createElement("span");
        optLabel.textContent = opt.label;
        header.appendChild(optLabel);

        const optBonus = document.createElement("span");
        optBonus.className = "option-bonus";
        optBonus.textContent = bonusParts.join(" · ");
        header.appendChild(optBonus);

        const optDesc = document.createElement("p");
        optDesc.className = "option-desc";
        optDesc.textContent = opt.description || "";

        btn.appendChild(header);
        btn.appendChild(optDesc);

        btn.addEventListener("click", () => {
          playTone("click");
          selectedArchetypeId = null;
          syncArchetypeButtonSelection();

          state.creationAnswers[step.id] = opt.id;
          grid.querySelectorAll(".option-card").forEach((c) => c.classList.remove("selected"));
          btn.classList.add("selected");

          syncCreationAccordionHeaders();
          updateCreationPreview();

          const nextUnanswered =
            steps.slice(idx + 1).find((s) => !state.creationAnswers[s.id]) ||
            steps.find((s) => !state.creationAnswers[s.id]);

          if (nextUnanswered) {
            setOpenCreationStep(nextUnanswered.id);
          } else {
            setOpenCreationStep(null);
          }
        });

        grid.appendChild(btn);
      });

      panel.appendChild(grid);
      block.appendChild(trigger);
      block.appendChild(panel);
      container.appendChild(block);
    });

    setOpenCreationStep(steps[0]?.id || null);
    updateCreationPreview();
    showScreen("creation-screen");
  }

  /* ---------------- PROLOGUE & 8-ACT MAP TRANSITION ---------------- */
  function getActGroup(actLabel) {
    if (!actLabel || typeof actLabel !== "string") return "";
    return actLabel.split("·")[0].trim();
  }

  function parseActStageIndex(actLabel) {
    const group = getActGroup(actLabel).toLowerCase();
    const romanMap = {
      viii: 7,
      vii: 6,
      vi: 5,
      iv: 3,
      v: 4,
      iii: 2,
      ii: 1,
      i: 0,
      "8": 7,
      "7": 6,
      "6": 5,
      "5": 4,
      "4": 3,
      "3": 2,
      "2": 1,
      "1": 0
    };
    const match = group.match(/\b(?:act\s+)?(viii|vii|vi|iv|v|iii|ii|i|[1-8])\b/);
    if (match && Object.prototype.hasOwnProperty.call(romanMap, match[1])) {
      return romanMap[match[1]];
    }
    return 1;
  }

  function getPrologueSlides() {
    if (Array.isArray(STORY.prologueSlides) && STORY.prologueSlides.length > 0) {
      return STORY.prologueSlides;
    }
    return [
      {
        id: "p1",
        eyebrow: "Prologue",
        title: STORY.prologueTitle || "The Broken Realm",
        image: "assets/images/loc_ruins.webp",
        fallbackImage: "assets/images/loc_road.webp",
        sound: "road",
        particles: "ash",
        text: STORY.prologue || ""
      }
    ];
  }

  function preloadPrologueAssets() {
    getPrologueSlides().forEach((slide) => {
      if (slide && slide.image) {
        const pre = new Image();
        pre.src = slide.image;
      }
    });
  }

  function finishPrologue() {
    playTone("click");
    showScreen("game-screen");
    goToNode(STORY.start, { skipMap: true });
  }

  function renderPrologueSlide(index) {
    const slides = getPrologueSlides();
    const safeIdx = Math.max(0, Math.min(index, slides.length - 1));
    prologueSlideIndex = safeIdx;
    const slide = slides[safeIdx];
    const numerals = ["I", "II", "III", "IV", "V"];
    const totalRoman = numerals[slides.length - 1] || String(slides.length);
    const curRoman = numerals[safeIdx] || String(safeIdx + 1);

    const counterEl = document.getElementById("prologue-counter");
    if (counterEl) counterEl.textContent = `PROLOGUE · ${curRoman} / ${totalRoman}`;

    const eyebrowEl = document.getElementById("prologue-eyebrow");
    if (eyebrowEl) eyebrowEl.textContent = slide.eyebrow || "Prologue";

    const originTagEl = document.getElementById("prologue-origin-tag");
    if (originTagEl) {
      const traveler = (state.name || "").trim();
      if (traveler) {
        originTagEl.textContent = `Chronicle of ${traveler}`;
        originTagEl.classList.remove("hidden");
      } else {
        originTagEl.classList.add("hidden");
      }
    }

    const titleEl = document.getElementById("prologue-title");
    if (titleEl) titleEl.textContent = interpolateText(slide.title || STORY.prologueTitle || "The Broken Realm");

    const textEl = document.getElementById("prologue-text");
    if (textEl) {
      textEl.innerHTML = "";
      const rawText = interpolateText(slide.text || "");
      const paragraphs = rawText.split(/\n\n+/).map((p) => p.trim()).filter(Boolean);
      paragraphs.forEach((para, idx) => {
        const pEl = document.createElement("p");
        pEl.className = idx === 0 ? "prologue-lead" : "prologue-body-p";
        pEl.textContent = para;
        textEl.appendChild(pEl);
      });

      if (slide.motiveLines && state.flags) {
        const matchedKey = Object.keys(slide.motiveLines).find((flagKey) => Boolean(state.flags[flagKey]));
        if (matchedKey) {
          const personalP = document.createElement("p");
          personalP.className = "prologue-personal-line";
          personalP.textContent = interpolateText(slide.motiveLines[matchedKey]);
          textEl.appendChild(personalP);
        }
      }

      textEl.classList.remove("prologue-anim-in");
      void textEl.offsetWidth;
      textEl.classList.add("prologue-anim-in");
    }

    const factionsEl = document.getElementById("prologue-factions");
    if (factionsEl) {
      factionsEl.innerHTML = "";
      if (Array.isArray(slide.factions) && slide.factions.length > 0) {
        slide.factions.forEach((f) => {
          const chip = document.createElement("div");
          chip.className = `prologue-faction-chip tone-${f.tone || "neutral"}`;
          const strong = document.createElement("strong");
          strong.textContent = f.name;
          const span = document.createElement("span");
          span.textContent = f.motto;
          chip.appendChild(strong);
          chip.appendChild(span);
          factionsEl.appendChild(chip);
        });
        factionsEl.classList.remove("hidden");
      } else {
        factionsEl.classList.add("hidden");
      }
    }

    const dotsEl = document.getElementById("prologue-dots");
    if (dotsEl) {
      dotsEl.innerHTML = "";
      slides.forEach((s, i) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = `prologue-dot${i === safeIdx ? " is-active" : ""}${i < safeIdx ? " is-done" : ""}`;
        dot.setAttribute("role", "tab");
        dot.setAttribute("aria-selected", String(i === safeIdx));
        dot.setAttribute("aria-label", `Chapter ${i + 1}: ${s.title || ""}`);
        dot.addEventListener("click", () => {
          if (i === prologueSlideIndex) return;
          playTone("click");
          renderPrologueSlide(i);
        });
        dotsEl.appendChild(dot);
      });
    }

    const prevBtn = document.getElementById("btn-prologue-prev");
    if (prevBtn) prevBtn.classList.toggle("hidden", safeIdx === 0);

    const nextBtn = document.getElementById("btn-take-road");
    if (nextBtn) {
      const isLast = safeIdx >= slides.length - 1;
      nextBtn.innerHTML = isLast
        ? 'Take the Road <span class="key-hint">[Enter]</span>'
        : 'Next Chapter <span class="key-hint">[Enter]</span>';
    }

    const bgImg = document.getElementById("prologue-bg-image");
    const backdrop = document.getElementById("prologue-backdrop");
    if (bgImg && backdrop) {
      backdrop.classList.remove("no-image");
      bgImg.classList.add("is-fading");
      const targetSrc = slide.image || slide.fallbackImage || "assets/images/loc_ruins.webp";
      bgImg.onload = () => bgImg.classList.remove("is-fading");
      bgImg.onerror = () => {
        if (slide.fallbackImage && !bgImg.src.endsWith(slide.fallbackImage)) {
          bgImg.onerror = () => backdrop.classList.add("no-image");
          bgImg.src = slide.fallbackImage;
        } else {
          backdrop.classList.add("no-image");
        }
        bgImg.classList.remove("is-fading");
      };
      bgImg.src = targetSrc;
      if (bgImg.complete && bgImg.naturalWidth > 0) {
        bgImg.classList.remove("is-fading");
      }
    }

    particleMode = slide.particles || "ash";
    updateAmbientSound(slide.sound || "road");
  }

  function showPrologueScreen() {
    preloadPrologueAssets();
    prologueSlideIndex = 0;
    showScreen("prologue-screen");
    renderPrologueSlide(0);
  }

  function showMapTransitionScreen(nextActLabel, onContinue) {
    const stageIndex = parseActStageIndex(nextActLabel);
    const traveler = state.name || "Wanderer";

    document.getElementById("map-act-eyebrow").textContent = "Realm March";
    document.getElementById("map-title").textContent = nextActLabel || getActGroup(nextActLabel) || "Onward Into Valen";

    const stops = [
      { marker: "I", name: "Oakhaven Road" },
      { marker: "II", name: "War Camps" },
      { marker: "III", name: "Saltport" },
      { marker: "IV", name: "Ashwood Reach" },
      { marker: "V", name: "Black Pass" },
      { marker: "VI", name: "Council Hall" },
      { marker: "VII", name: "Siege of Ironhold" },
      { marker: "VIII", name: "Throne of Ashes" }
    ];

    const visual = document.getElementById("map-route-visual");
    visual.innerHTML = "";
    stops.forEach((s, i) => {
      const box = document.createElement("div");
      box.className = `map-stop${i < stageIndex ? " visited" : i === stageIndex ? " current" : ""}`;

      const markerSpan = document.createElement("span");
      markerSpan.className = "map-stop-marker";
      markerSpan.textContent = i < stageIndex ? "✔" : i === stageIndex ? "⚔" : s.marker;

      const nameSpan = document.createElement("span");
      nameSpan.textContent = s.name;

      box.appendChild(markerSpan);
      box.appendChild(nameSpan);
      visual.appendChild(box);
    });

    const dispatches = {
      1: `Smoke rises along the borderlands as ${traveler} leaves Oakhaven behind. Ahead lie armed war camps, wary scouts, and oaths that can no longer be unspoken.`,
      2: `Salt-laden gales sweep off the western sea as ${traveler} nears Saltport's foggy piers—where smugglers, mercenaries, and drowned abbey secrets converge.`,
      3: `Beyond the coastal mists, the ancient border keep of Ashwood Reach watches over scarred timberlands and uneasy truces.`,
      4: `Frost bites through cloak and mail as ${traveler} climbs into Black Pass, where narrow stone bridges and winter squalls guard the road east.`,
      5: `Within Ironhold's vaulted Council Hall, parchment writs and whispered alliances weigh heavier than drawn steel.`,
      6: `Warhorns echo across the granite valley as rival hosts close upon Ironhold—the siege has begun, and every ally or betrayal now takes the field.`,
      7: `Smoke and ember drift through the shattered arches of the Throne of Ashes. One final verdict will decide who rules Valen—or what remains of it.`
    };
    document.getElementById("map-text").textContent = dispatches[stageIndex] || dispatches[1];

    const continueBtn = document.getElementById("btn-map-continue");
    continueBtn.onclick = () => {
      playTone("click");
      onContinue();
    };

    showScreen("map-screen");
    if (stageIndex === 2) {
      particleMode = "rain";
      updateAmbientSound("harbor");
    } else if (stageIndex === 4) {
      particleMode = "blizzard";
      updateAmbientSound("blizzard");
    } else if (stageIndex >= 6) {
      particleMode = "siege";
      updateAmbientSound("siege");
    } else {
      particleMode = "rain";
      updateAmbientSound("road");
    }
  }

  /* ---------------- GAMEPLAY ENGINE & CONDITIONAL STAT HIGHLIGHT ---------------- */
  function interpolateText(rawText) {
    if (!rawText) return "";
    return rawText.replace(/\{name\}/g, state.name || "Wanderer");
  }

  function clearHudHighlights() {
    document
      .querySelectorAll(".hud-stat-pass, .hud-stat-fail")
      .forEach((el) => el.classList.remove("hud-stat-pass", "hud-stat-fail"));
    document.querySelectorAll(".hud-item-active").forEach((el) => el.classList.remove("hud-item-active"));
  }

  function highlightChoiceTargets(choice) {
    clearHudHighlights();
    if (!choice) return;

    const activeCheck = choice.check || choice.combat;
    if (activeCheck) {
      const statPill = document.querySelector(`.stat-pill[data-stat="${activeCheck.stat}"]`);
      const hasGear = activeCheck.bonusItem && state.items.includes(activeCheck.bonusItem);
      const effectiveVal = (state.stats[activeCheck.stat] || 0) + (hasGear ? 1 : 0);
      const willPass = effectiveVal >= activeCheck.threshold;

      if (statPill) {
        statPill.classList.add(willPass ? "hud-stat-pass" : "hud-stat-fail");
      }
      if (hasGear) {
        const itemSlot = document.querySelector(`.gear-slot[data-item="${activeCheck.bonusItem}"]`);
        if (itemSlot) itemSlot.classList.add("hud-item-active");
      }
    }

    if (choice.requires?.stat) {
      const reqStat = document.querySelector(`.stat-pill[data-stat="${choice.requires.stat}"]`);
      const meetsReq = (state.stats[choice.requires.stat] || 0) >= choice.requires.min;
      if (reqStat) reqStat.classList.add(meetsReq ? "hud-stat-pass" : "hud-stat-fail");
    }

    if (choice.requires?.item && state.items.includes(choice.requires.item)) {
      const reqItem = document.querySelector(`.gear-slot[data-item="${choice.requires.item}"]`);
      if (reqItem) reqItem.classList.add("hud-item-active");
    }

    const spendId = getChoiceSpendItem(choice);
    if (spendId && state.items.includes(spendId)) {
      const spendItem = document.querySelector(`.gear-slot[data-item="${spendId}"]`);
      if (spendItem) spendItem.classList.add("hud-item-active");
    }
  }

  function renderHud(highlights = {}) {
    const changedStats = new Set(highlights.stats || []);
    const addedItems = new Set(highlights.items || []);

    const charNameEl = document.getElementById("hud-char-name");
    if (charNameEl) charNameEl.textContent = state.name || "Wanderer";

    const statsEl = document.getElementById("hud-stats");
    statsEl.innerHTML = "";
    Object.entries(LABELS.stats).forEach(([key, label]) => {
      const pill = document.createElement("span");
      pill.className = `stat-pill${changedStats.has(key) ? " hud-flash" : ""}`;
      pill.dataset.stat = key;
      pill.textContent = `${label.slice(0, 3).toUpperCase()}: `;
      const val = document.createElement("strong");
      val.textContent = String(state.stats[key]);
      pill.appendChild(val);
      statsEl.appendChild(pill);
    });

    const itemsEl = document.getElementById("hud-items");
    itemsEl.innerHTML = "";
    const TOTAL_SLOTS = Math.max(6, state.items.length);

    for (let i = 0; i < TOTAL_SLOTS; i++) {
      const itemId = state.items[i];
      if (itemId) {
        const slot = document.createElement("button");
        slot.type = "button";
        slot.className = `gear-slot${addedItems.has(itemId) ? " hud-flash" : ""}`;
        slot.dataset.item = itemId;
        slot.title = `Inspect ${LABELS.items[itemId] || itemId}`;

        const iconWrap = document.createElement("span");
        iconWrap.className = "gear-slot-icon";
        iconWrap.innerHTML = ITEM_ICONS[itemId] || ITEM_ICONS.default;

        const nameWrap = document.createElement("span");
        nameWrap.className = "gear-slot-name";
        nameWrap.textContent = LABELS.items[itemId] || itemId;

        slot.appendChild(iconWrap);
        slot.appendChild(nameWrap);
        slot.addEventListener("click", () => {
          playTone("click");
          openItemLoreModal(itemId);
        });
        itemsEl.appendChild(slot);
      } else {
        const emptySlot = document.createElement("div");
        emptySlot.className = "gear-slot empty";
        const dot = document.createElement("span");
        dot.className = "gear-empty-dot";
        dot.textContent = "·";
        emptySlot.appendChild(dot);
        itemsEl.appendChild(emptySlot);
      }
    }
  }

  function checkRequirements(req) {
    if (!req) return { met: true, reason: "" };
    if (req.item && !state.items.includes(req.item)) {
      return { met: false, reason: `Requires ${LABELS.items[req.item] || req.item}` };
    }
    if (req.flag && !state.flags[req.flag]) {
      return { met: false, reason: "Locked by past choices" };
    }
    if (req.stat && (state.stats[req.stat] || 0) < req.min) {
      return { met: false, reason: `Requires ${LABELS.stats[req.stat]} ${req.min}` };
    }
    return { met: true, reason: "" };
  }

  function applyOutcome(outcome, rootChoice) {
    if (rootChoice && rootChoice.preferEnding) {
      state.preferredEnding = rootChoice.preferEnding;
    }
    const changes = { stats: [], items: [], spent: [] };
    const sources = [];
    if (rootChoice && rootChoice !== outcome) sources.push(rootChoice);
    if (outcome) sources.push(outcome);

    sources.forEach((src) => {
      if (src.reward && src.reward.stats) {
        Object.entries(src.reward.stats).forEach(([k, v]) => {
          if (v !== 0) {
            state.stats[k] = Math.max(0, (state.stats[k] || 0) + v);
            if (!changes.stats.includes(k)) changes.stats.push(k);
          }
        });
      }
      if (src.reward && src.reward.items) {
        src.reward.items.forEach((item) => {
          if (!state.items.includes(item)) {
            state.items.push(item);
            if (!changes.items.includes(item)) changes.items.push(item);
          }
        });
      }
      if (src.consumeItem && state.items.includes(src.consumeItem)) {
        state.items = state.items.filter((i) => i !== src.consumeItem);
        if (!changes.spent.includes(src.consumeItem)) changes.spent.push(src.consumeItem);
      }
      if (src.setFlag) {
        Object.assign(state.flags, src.setFlag);
      }
    });

    return changes;
  }

  function matchesCondition(cond) {
    if (!cond) return false;
    if (cond.stat) return (state.stats[cond.stat] || 0) >= cond.min;
    if (cond.flag) return Boolean(state.flags[cond.flag]);
    if (cond.item) return state.items.includes(cond.item);
    if (cond.any) return cond.any.some((sub) => matchesCondition(sub));
    if (cond.all) return cond.all.every((sub) => matchesCondition(sub));
    if (cond.twoStats) {
      const count = Object.values(state.stats).filter((v) => v >= cond.twoStats.min).length;
      return count >= 2;
    }
    return false;
  }

  function evaluateEnding() {
    // 1. Secret prismatic endings always take priority when their full conditions are met
    for (const rule of ENDING_RULES) {
      if (!rule.default && STORY.nodes[rule.id]?.secret && matchesCondition(rule)) {
        return rule.id;
      }
    }
    // 2. Respect the player's final s8_03 choice (preferEnding) if its ending rule is satisfied
    if (state.preferredEnding) {
      const prefRule = ENDING_RULES.find((r) => r.id === state.preferredEnding && !r.default);
      if (prefRule && matchesCondition(prefRule)) {
        return prefRule.id;
      }
    }
    // 3. Standard priority fallback
    for (const rule of ENDING_RULES) {
      if (rule.default) return rule.id;
      if (matchesCondition(rule)) return rule.id;
    }
    return "end_ashes";
  }

  function getChoiceSpendItem(choice) {
    if (choice.consumeItem) return choice.consumeItem;
    const activeCheck = choice.check || choice.combat;
    if (activeCheck?.success?.consumeItem) return activeCheck.success.consumeItem;
    if (activeCheck?.fail?.consumeItem) return activeCheck.fail.consumeItem;
    return null;
  }

  function computeEchoWhisper(node) {
    const unlocked = loadUnlockedEndings();
    if (unlocked.length === 0) return "";

    const visitCount = (state.visitedNodes || []).length;
    if (visitCount === 1) {
      return "Echo of Past Fates: A strange déjà vu prickles at your neck—you have walked this muddy road before.";
    }
    if ((node.image || "").includes("castle") && unlocked.includes("end_ashes")) {
      return "Echo of Past Fates: The scent of cold ash lingers between Ironhold's stones, as if another traveler once knelt here in ruin.";
    }
    if ((node.image || "").includes("tavern") && unlocked.includes("end_shadow")) {
      return "Echo of Past Fates: Every candlelit corner reminds you that crowns are often won in whispers rather than steel.";
    }
    return "";
  }

  function resetCenterBoxToNarrativeMode() {
    const dialogueBox = document.getElementById("scene-content");
    const narrativeView = document.getElementById("dialogue-narrative-view");
    const resultBox = document.getElementById("result-box");
    const controlsEl = document.getElementById("dialogue-controls");
    const choicesPanel = document.getElementById("cockpit-choices-panel");

    dialogueBox.classList.remove("outcome-mode", "is-success", "is-fail", "is-neutral");
    resultBox.classList.add("hidden");
    narrativeView.classList.remove("hidden");
    controlsEl.classList.remove("hidden");
    choicesPanel.classList.remove("is-hidden-for-outcome");
  }

  function renderNodeContent(targetId, node) {
    if (activeScreen !== "game-screen") {
      showScreen("game-screen");
    }

    if (!state.visitedNodes.includes(targetId)) {
      state.visitedNodes.push(targetId);
    }

    evaluateMidGameAchievements();
    saveGame();

    renderHud();
    clearHudHighlights();
    resetCenterBoxToNarrativeMode();

    setFrameImage("scene-image", node.image, document.getElementById("scene-backdrop"));
    const moodHint = resolveSceneMood(node);
    particleMode = detectParticleMode(moodHint);
    updateAmbientSound(moodHint);

    const actEl = document.getElementById("scene-act");
    actEl.textContent = node.act || "ACT I · THE BROKEN REALM";

    document.getElementById("scene-title").textContent = interpolateText(node.title);

    const echoEl = document.getElementById("scene-echo-whisper");
    const whisper = computeEchoWhisper(node);
    echoEl.dataset.whisper = whisper;
    echoEl.textContent = whisper;
    echoEl.classList.add("hidden");

    dialogueChunks = splitIntoDialogueChunks(node.text, node.extraText);
    renderDialogueChunk(0);

    const choicesContainer = document.getElementById("choices-container");
    document.getElementById("choices-dock-label").textContent = "Your Decision";
    choicesContainer.classList.remove("hidden");
    choicesContainer.innerHTML = "";

    let openShortcutIndex = 0;

    (node.choices || []).forEach((choice) => {
      const reqCheck = checkRequirements(choice.requires);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `btn choice-btn${reqCheck.met ? "" : " locked"}`;
      btn.disabled = !reqCheck.met;

      const mainSpan = document.createElement("span");
      mainSpan.className = "choice-main";

      if (reqCheck.met && openShortcutIndex < 6) {
        openShortcutIndex += 1;
        btn.dataset.shortcutKey = String(openShortcutIndex);
        const keySpan = document.createElement("span");
        keySpan.className = "key-badge";
        keySpan.textContent = `[${openShortcutIndex}]`;
        mainSpan.appendChild(keySpan);
      }

      const labelSpan = document.createElement("span");
      labelSpan.textContent = interpolateText(choice.label);
      mainSpan.appendChild(labelSpan);
      btn.appendChild(mainSpan);

      const tagsWrap = document.createElement("span");
      tagsWrap.className = "choice-tags";

      if (!reqCheck.met) {
        const lockTag = document.createElement("span");
        lockTag.className = "choice-tag locked-tag";
        lockTag.textContent = `[${reqCheck.reason}]`;
        tagsWrap.appendChild(lockTag);
      } else {
        const spendId = getChoiceSpendItem(choice);
        if (spendId) {
          const spendTag = document.createElement("span");
          spendTag.className = "choice-tag spend-tag";
          spendTag.textContent = `[Spends: ${LABELS.items[spendId] || spendId}]`;
          tagsWrap.appendChild(spendTag);
        }

        if (choice.check) {
          const hasBonus = choice.check.bonusItem && state.items.includes(choice.check.bonusItem);
          const bonusText = hasBonus ? " (+1 Gear)" : "";
          const tag = document.createElement("span");
          tag.className = "choice-tag";
          tag.textContent = `[${LABELS.stats[choice.check.stat].slice(0, 3).toUpperCase()} ${choice.check.threshold}${bonusText}]`;
          tagsWrap.appendChild(tag);
        } else if (choice.combat) {
          const hasBonus = choice.combat.bonusItem && state.items.includes(choice.combat.bonusItem);
          const bonusText = hasBonus ? " (+1 Gear)" : "";
          const tag = document.createElement("span");
          tag.className = "choice-tag combat-tag";
          tag.textContent = `[Combat · ${LABELS.stats[choice.combat.stat].slice(0, 3).toUpperCase()} ${choice.combat.threshold}${bonusText}]`;
          tagsWrap.appendChild(tag);
        }
      }

      if (tagsWrap.childNodes.length > 0) {
        btn.appendChild(tagsWrap);
      }

      btn.addEventListener("mouseenter", () => highlightChoiceTargets(choice));
      btn.addEventListener("mouseleave", clearHudHighlights);
      btn.addEventListener("focus", () => highlightChoiceTargets(choice));
      btn.addEventListener("blur", clearHudHighlights);

      btn.addEventListener("click", () => {
        if (!isDialogueComplete()) {
          skipToFinalDialogue();
          return;
        }
        handleChoice(choice);
      });
      choicesContainer.appendChild(btn);
    });
  }

  function goToNode(nodeId, options = {}) {
    const targetId = nodeId === "__evaluate__" ? evaluateEnding() : nodeId;
    const node = STORY.nodes[targetId];
    if (!node) return;

    state.currentNode = targetId;
    state.pendingNextNode = null;
    saveGame();

    if (node.ending) {
      const effectiveEndingId = node.endingId || targetId;
      recordUnlockedEnding(effectiveEndingId);
      evaluateEndingAchievements(effectiveEndingId);
      clearSave();
      renderEnding(node, effectiveEndingId);
      return;
    }

    const previousActGroup = getActGroup(state.lastAct);
    const nextActLabel = node.act || null;
    const nextActGroup = getActGroup(nextActLabel);

    if (!options.skipMap && previousActGroup && nextActGroup && previousActGroup !== nextActGroup) {
      state.lastAct = nextActLabel;
      saveGame();
      showMapTransitionScreen(nextActLabel, () => renderNodeContent(targetId, node));
      return;
    }

    if (nextActLabel) {
      state.lastAct = nextActLabel;
    }
    renderNodeContent(targetId, node);
  }

  function showResultCard({ variant, badgeText, bodyText, outcomeBranch, changes, nextNode }) {
    cancelTypewriter();
    clearHudHighlights();

    const dialogueBox = document.getElementById("scene-content");
    const narrativeView = document.getElementById("dialogue-narrative-view");
    const controlsEl = document.getElementById("dialogue-controls");
    const choicesPanel = document.getElementById("cockpit-choices-panel");
    const resultBox = document.getElementById("result-box");
    const badge = document.getElementById("result-badge");
    const text = document.getElementById("result-text");
    const rewardEl = document.getElementById("result-reward");
    const spentEl = document.getElementById("result-spent");
    const continueBtn = document.getElementById("btn-result-continue");

    narrativeView.classList.add("hidden");
    controlsEl.classList.add("hidden");
    choicesPanel.classList.add("is-hidden-for-outcome");

    dialogueBox.classList.remove("is-success", "is-fail", "is-neutral");
    dialogueBox.classList.add("outcome-mode", variant);
    resultBox.classList.remove("hidden");

    badge.textContent = badgeText;
    text.textContent = interpolateText(bodyText);

    const rewards = [];
    if (outcomeBranch?.reward?.stats) {
      Object.entries(outcomeBranch.reward.stats).forEach(([k, v]) => {
        rewards.push(`${v >= 0 ? "+" : ""}${v} ${LABELS.stats[k]}`);
      });
    }
    if (outcomeBranch?.reward?.items) {
      outcomeBranch.reward.items.forEach((itemId) => {
        rewards.push(`Acquired: ${LABELS.items[itemId] || itemId}`);
      });
    }
    if (rewards.length) {
      rewardEl.textContent = rewards.join("  |  ");
      rewardEl.classList.remove("hidden");
    } else {
      rewardEl.textContent = "";
      rewardEl.classList.add("hidden");
    }

    if (changes?.spent?.length) {
      spentEl.textContent = `Spent: ${changes.spent.map((id) => LABELS.items[id] || id).join(", ")}`;
      spentEl.classList.remove("hidden");
    } else {
      spentEl.textContent = "";
      spentEl.classList.add("hidden");
    }

    continueBtn.onclick = () => {
      playTone("click");
      goToNode(nextNode);
    };
  }

  function recordHistoryEntry(choice, outcomeType, isCombat) {
    const currentNodeObj = STORY.nodes[state.currentNode];
    state.history.push({
      nodeId: state.currentNode,
      sceneTitle: interpolateText(currentNodeObj?.title || state.currentNode),
      choiceLabel: interpolateText(choice.label),
      outcome: outcomeType,
      isCombat: Boolean(isCombat)
    });
  }

  function handleChoice(choice) {
    const activeCheck = choice.check || choice.combat;

    if (!activeCheck) {
      recordHistoryEntry(choice, "neutral", false);
      const changes = applyOutcome(choice, null);
      renderHud(changes);
      evaluateMidGameAchievements();

      if (changes.items.length > 0) {
        playTone("item");
      } else {
        playTone("click");
      }

      if (choice.resultText) {
        state.pendingNextNode = choice.nextNode;
        saveGame();
        showResultCard({
          variant: "is-neutral",
          badgeText: "OUTCOME",
          bodyText: choice.resultText,
          outcomeBranch: choice,
          changes,
          nextNode: choice.nextNode
        });
        return;
      }

      goToNode(choice.nextNode);
      return;
    }

    const statVal = state.stats[activeCheck.stat] || 0;
    const bonus = activeCheck.bonusItem && state.items.includes(activeCheck.bonusItem) ? 1 : 0;
    const totalPower = statVal + bonus;
    const passed = totalPower >= activeCheck.threshold;
    const branch = passed ? activeCheck.success : activeCheck.fail;

    recordHistoryEntry(choice, passed ? "success" : "fail", Boolean(choice.combat));
    const changes = applyOutcome(branch, choice);
    renderHud(changes);
    evaluateMidGameAchievements();

    if (passed && changes.items.length > 0) {
      playTone("item");
    } else {
      playTone(passed ? "success" : "fail");
    }

    state.pendingNextNode = branch.nextNode;
    saveGame();

    const statName = LABELS.stats[activeCheck.stat];
    const powerLabel = bonus > 0 ? `${statVal}+1 (Gear)` : `${statVal}`;
    const prefix = choice.combat ? "Combat " : "";
    const badgeText = passed
      ? `${prefix}Success: ${statName} ${powerLabel} >= ${activeCheck.threshold}`
      : `${prefix}Failed: ${statName} ${powerLabel} < ${activeCheck.threshold}`;

    showResultCard({
      variant: passed ? "is-success" : "is-fail",
      badgeText,
      bodyText: branch.text,
      outcomeBranch: branch,
      changes,
      nextNode: branch.nextNode
    });
  }

  /* ---------------- ENDING & PATHS UNTAKEN ---------------- */
  function getPathUntakenHint(achievedId) {
    const candidates = (ENDING_RULES || []).filter((r) => !r.default && r.id !== achievedId);
    for (const rule of candidates) {
      const targetNode = STORY.nodes[rule.id];
      if (targetNode && !targetNode.secret && targetNode.hint) {
        return `Another fate lingered within reach (${targetNode.badge || targetNode.title}): ${targetNode.hint}`;
      }
    }
    return "";
  }

  function buildShareableSummaryText(node) {
    const statLine = Object.entries(LABELS.stats)
      .map(([k, label]) => `${label.slice(0, 3).toUpperCase()} ${state.stats[k]}`)
      .join(" | ");
    const gearLine = state.items.length
      ? state.items.map((id) => LABELS.items[id] || id).join(", ")
      : "None";
    return [
      `CROWN OF ASHES — ${node.badge || "Ending"}`,
      `Traveler: ${state.name || "Wanderer"}`,
      `Fate: ${interpolateText(node.title)}`,
      `Attributes: ${statLine}`,
      `Relics: ${gearLine}`,
      `Verdict: ${interpolateText(node.summaryReason || "")}`
    ].join("\n");
  }

  function renderEnding(node, effectiveEndingId) {
    const isAshes =
      effectiveEndingId === "end_ashes" ||
      effectiveEndingId === "end_martyr";
    const isChains = effectiveEndingId === "end_chains";
    const isVow = effectiveEndingId === "end_vow";

    const endingScreen = document.getElementById("ending-screen");
    endingScreen.classList.toggle("ending-ashes", isAshes || isChains);

    showScreen("ending-screen");
    if (isAshes) {
      particleMode = "ash";
    } else if (isChains) {
      particleMode = "siege";
    } else if (isVow) {
      particleMode = "mist";
    } else {
      particleMode = "ember";
    }

    const explicitSound =
      typeof node.sound === "string" && node.sound.trim().toLowerCase() !== "ambient"
        ? node.sound.trim()
        : "";
    const fallbackEndingSound = isAshes
      ? "ashes"
      : isChains
        ? "castle"
        : isVow
          ? "ruins"
          : node.image || "castle";
    updateAmbientSound(explicitSound || fallbackEndingSound);
    playTone(isAshes || isChains ? "ending_ashes" : "ending");

    setFrameImage("ending-image", node.image, document.getElementById("ending-backdrop"));
    document.getElementById("ending-badge").textContent = node.badge || "Ending";
    document.getElementById("ending-title").textContent = interpolateText(node.title);

    // Render base ending text + dynamic Realm Epilogue (extraText)
    const endingTextEl = document.getElementById("ending-text");
    endingTextEl.innerHTML = "";
    const basePara = document.createElement("p");
    basePara.textContent = interpolateText(node.text);
    endingTextEl.appendChild(basePara);

    (node.extraText || []).forEach((entry) => {
      const matched =
        (entry.when?.flag && state.flags[entry.when.flag]) ||
        (entry.when?.item && state.items.includes(entry.when.item));
      if (matched) {
        const epiloguePara = document.createElement("p");
        epiloguePara.className = "ending-epilogue-line";
        epiloguePara.textContent = interpolateText(entry.text);
        endingTextEl.appendChild(epiloguePara);
      }
    });

    document.getElementById("summary-reason").textContent = interpolateText(node.summaryReason || "");

    const summaryStatsEl = document.getElementById("summary-stats");
    summaryStatsEl.innerHTML = "";
    Object.entries(LABELS.stats).forEach(([k, label]) => {
      const li = document.createElement("li");
      li.textContent = `${label.slice(0, 3).toUpperCase()}: `;
      const strong = document.createElement("strong");
      strong.textContent = String(state.stats[k]);
      li.appendChild(strong);
      summaryStatsEl.appendChild(li);
    });

    const summaryItemsEl = document.getElementById("summary-items");
    summaryItemsEl.innerHTML = "";
    if (state.items.length) {
      state.items.forEach((id) => {
        const li = document.createElement("li");
        li.textContent = LABELS.items[id] || id;
        summaryItemsEl.appendChild(li);
      });
    } else {
      const li = document.createElement("li");
      li.textContent = "None";
      summaryItemsEl.appendChild(li);
    }

    const summaryFlagsEl = document.getElementById("summary-flags");
    summaryFlagsEl.innerHTML = "";
    const activeFlags = Object.keys(state.flags).filter((k) => state.flags[k]);
    if (activeFlags.length) {
      activeFlags.forEach((f) => {
        const li = document.createElement("li");
        li.textContent = LABELS.flags?.[f] || f;
        summaryFlagsEl.appendChild(li);
      });
    } else {
      const li = document.createElement("li");
      li.textContent = "No major oaths recorded.";
      summaryFlagsEl.appendChild(li);
    }

    const untakenBox = document.getElementById("summary-untaken-box");
    const untakenText = document.getElementById("summary-untaken");
    const hintStr = getPathUntakenHint(effectiveEndingId);
    if (hintStr) {
      untakenText.textContent = hintStr;
      untakenBox.classList.remove("hidden");
    } else {
      untakenBox.classList.add("hidden");
    }

    const copyBtn = document.getElementById("btn-copy-summary");
    if (copyBtn) {
      copyBtn.onclick = async () => {
        playTone("click");
        const summaryText = buildShareableSummaryText(node);
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(summaryText);
            showToast("Chronicle Copied", "Journey Summary", "Copied to clipboard for sharing.");
          }
        } catch (e) {}
      };
    }

    refreshCodexButtons();
  }

  /* ---------------- CHRONICLE, LORE, ACHIEVEMENTS & CODEX ---------------- */
  function renderOathCompass() {
    const box = document.getElementById("oath-compass-box");
    if (!box) return;
    box.innerHTML = "";

    let orderVsRevolt = 50;
    if (state.flags.faction_crow) orderVsRevolt += 25;
    if (state.flags.people_support) orderVsRevolt += 15;
    if (state.flags.convoy_burned) orderVsRevolt += 10;
    if (state.flags.faction_vane) orderVsRevolt -= 25;
    if (state.items.includes("family_seal")) orderVsRevolt -= 12;
    if (state.items.includes("abbey_charter")) orderVsRevolt -= 12;
    orderVsRevolt = Math.max(8, Math.min(92, orderVsRevolt));

    let mercyVsSteel = 50;
    const combatCount = (state.history || []).filter((h) => h.isCombat).length;
    mercyVsSteel += combatCount * 14;
    if (state.flags.raid_succeeded) mercyVsSteel += 12;
    if (state.flags.convoy_burned) mercyVsSteel += 10;
    if (state.flags.truce_brokered) mercyVsSteel -= 18;
    if (state.flags.council_swayed) mercyVsSteel -= 14;
    if (state.flags.kael_alive) mercyVsSteel -= 12;
    mercyVsSteel = Math.max(8, Math.min(92, mercyVsSteel));

    const axes = [
      { left: "Crown & Lineage", right: "People & Revolt", pct: orderVsRevolt },
      { left: "Diplomacy & Mercy", right: "Steel & Force", pct: mercyVsSteel }
    ];

    axes.forEach((axis) => {
      const row = document.createElement("div");
      row.className = "compass-row";

      const labels = document.createElement("div");
      labels.className = "compass-labels";
      const leftSpan = document.createElement("span");
      leftSpan.textContent = axis.left;
      const rightSpan = document.createElement("span");
      rightSpan.textContent = axis.right;
      labels.appendChild(leftSpan);
      labels.appendChild(rightSpan);

      const track = document.createElement("div");
      track.className = "compass-track";
      const marker = document.createElement("div");
      marker.className = "compass-marker";
      marker.style.left = `${axis.pct}%`;
      track.appendChild(marker);

      row.appendChild(labels);
      row.appendChild(track);
      box.appendChild(row);
    });
  }

  function switchChronicleTab(tabName) {
    document.querySelectorAll(".chronicle-tabs .tab-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === tabName);
    });
    ["log", "lore", "achievements"].forEach((key) => {
      const panel = document.getElementById(`chronicle-panel-${key}`);
      if (panel) panel.classList.toggle("hidden", key !== tabName);
    });
  }

  function openChronicleModal(initialTab = "log") {
    renderOathCompass();

    const listEl = document.getElementById("chronicle-list");
    listEl.innerHTML = "";
    if (!state.history || state.history.length === 0) {
      const empty = document.createElement("p");
      empty.className = "muted";
      empty.textContent = "No decisions recorded yet. Your deeds will be chronicled here as you travel.";
      listEl.appendChild(empty);
    } else {
      state.history.forEach((entry, idx) => {
        const item = document.createElement("div");
        const outcomeClass =
          entry.outcome === "success"
            ? "outcome-success"
            : entry.outcome === "fail"
              ? "outcome-fail"
              : "outcome-neutral";
        item.className = `chronicle-entry ${outcomeClass}`;

        const meta = document.createElement("div");
        meta.className = "chronicle-meta";

        const sceneSpan = document.createElement("span");
        sceneSpan.textContent = `${idx + 1}. ${entry.sceneTitle || entry.nodeId}`;

        const outcomeSpan = document.createElement("span");
        outcomeSpan.className = "chronicle-outcome";
        outcomeSpan.textContent = entry.outcome || "neutral";

        meta.appendChild(sceneSpan);
        meta.appendChild(outcomeSpan);

        const choiceP = document.createElement("p");
        choiceP.className = "chronicle-choice";
        choiceP.textContent = entry.choiceLabel;

        item.appendChild(meta);
        item.appendChild(choiceP);
        listEl.appendChild(item);
      });
    }

    const loreEl = document.getElementById("lore-list");
    loreEl.innerHTML = "";
    LORE_ARCHIVE.forEach((entry) => {
      const unlocked = entry.unlockWhen(state);
      const card = document.createElement("div");
      card.className = `codex-card ${unlocked ? "unlocked" : "locked"}`;

      const header = document.createElement("div");
      header.className = "codex-card-header";
      const badge = document.createElement("span");
      badge.className = "codex-badge";
      badge.textContent = unlocked ? "Chronicle Entry" : "Undiscovered";
      header.appendChild(badge);

      const title = document.createElement("h4");
      title.className = "codex-title";
      title.textContent = unlocked ? entry.title : "Locked Lore Fragment";

      const desc = document.createElement("p");
      desc.className = "codex-desc";
      desc.textContent = unlocked ? entry.text : "Explore further across Valen to uncover this history.";

      card.appendChild(header);
      card.appendChild(title);
      card.appendChild(desc);
      loreEl.appendChild(card);
    });

    const achEl = document.getElementById("achievements-list");
    achEl.innerHTML = "";
    const unlockedAchs = loadUnlockedAchievements();
    ACHIEVEMENTS.forEach((ach) => {
      const isUnlocked = unlockedAchs.includes(ach.id);
      const card = document.createElement("div");
      card.className = `codex-card ${isUnlocked ? "unlocked" : "locked"}`;

      const header = document.createElement("div");
      header.className = "codex-card-header";
      const badge = document.createElement("span");
      badge.className = "codex-badge";
      badge.textContent = isUnlocked ? "★ Unlocked" : "Locked";
      header.appendChild(badge);

      const title = document.createElement("h4");
      title.className = "codex-title";
      title.textContent = ach.title;

      const desc = document.createElement("p");
      desc.className = "codex-desc";
      desc.textContent = ach.desc;

      card.appendChild(header);
      card.appendChild(title);
      card.appendChild(desc);
      achEl.appendChild(card);
    });

    switchChronicleTab(initialTab);
    document.getElementById("chronicle-modal").classList.remove("hidden");
  }

  function openCodexModal() {
    const endingEntries = getEndingEntries();
    const unlocked = loadUnlockedEndings();
    const titleEl = document.getElementById("codex-modal-title");
    titleEl.textContent = `Endings Codex (${unlocked.length} / ${endingEntries.length})`;

    const listEl = document.getElementById("codex-list");
    listEl.innerHTML = "";

    endingEntries.forEach(([eid, node]) => {
      const effectiveId = node.endingId || eid;
      const isUnlocked = unlocked.includes(eid) || unlocked.includes(effectiveId);
      const isSecret = Boolean(node.secret);

      const card = document.createElement("div");
      if (isUnlocked && isSecret) {
        const variantClass = effectiveId === "end_usurper" ? "prismatic-usurper" : "prismatic-dawn";
        card.className = `codex-card unlocked prismatic ${variantClass}`;
      } else {
        card.className = `codex-card ${isUnlocked ? "unlocked" : "locked"}`;
      }

      const header = document.createElement("div");
      header.className = "codex-card-header";
      const badge = document.createElement("span");
      badge.className = "codex-badge";
      badge.textContent = isUnlocked ? node.badge || "Unlocked" : "???";
      header.appendChild(badge);

      const title = document.createElement("h4");
      title.className = "codex-title";
      title.textContent = isUnlocked
        ? interpolateText(node.title)
        : isSecret
          ? "Secret Fate"
          : "Locked Ending";

      const desc = document.createElement("p");
      desc.className = "codex-desc";
      if (isUnlocked) {
        desc.textContent = interpolateText(node.summaryReason || "");
      } else if (isSecret) {
        desc.textContent = "???";
      } else {
        desc.textContent = node.hint || "Walk another path to uncover this fate.";
      }

      card.appendChild(header);
      card.appendChild(title);
      card.appendChild(desc);
      listEl.appendChild(card);
    });

    document.getElementById("codex-modal").classList.remove("hidden");
  }

  const MODAL_IDS = ["pause-menu-modal", "how-to-play-modal", "chronicle-modal", "item-lore-modal", "codex-modal"];

  function resetRestartButtonState() {
    if (restartConfirmTimer) {
      clearTimeout(restartConfirmTimer);
      restartConfirmTimer = null;
    }
    const restartBtn = document.getElementById("btn-menu-restart");
    if (restartBtn) {
      restartBtn.dataset.armed = "0";
      restartBtn.textContent = "Abandon & Restart";
    }
  }

  function closeAllModals() {
    resetRestartButtonState();
    MODAL_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.add("hidden");
    });
  }

  function isAnyModalOpen() {
    return MODAL_IDS.some((id) => {
      const el = document.getElementById(id);
      return el && !el.classList.contains("hidden");
    });
  }

  /* ---------------- HIDDEN QA DEBUG DRAWER (?debug=1) ---------------- */
  function initDebugDrawer() {
    const params = new URLSearchParams(window.location.search);
    if (params.get("debug") !== "1") return;

    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "btn qa-debug-toggle";
    toggleBtn.textContent = "QA Debug";

    const drawer = document.createElement("div");
    drawer.className = "qa-debug-drawer hidden";

    const nodeOptions = Object.keys(STORY.nodes || {})
      .map((id) => `<option value="${id}">${id}</option>`)
      .join("");

    const itemOptions = Object.keys(LABELS.items || {})
      .map((id) => `<option value="${id}">${LABELS.items[id]} (${id})</option>`)
      .join("");

    drawer.innerHTML = `
      <h4>QA Debug Drawer</h4>
      <div class="qa-row">
        <select id="qa-node-select" class="qa-select">${nodeOptions}</select>
        <button id="qa-jump-btn" type="button" class="btn btn-icon">Jump</button>
      </div>
      <div class="qa-row" id="qa-stat-btns"></div>
      <div class="qa-row">
        <select id="qa-item-select" class="qa-select">${itemOptions}</select>
        <button id="qa-toggle-item-btn" type="button" class="btn btn-icon">+/- Item</button>
      </div>
      <div class="qa-row">
        <button id="qa-eval-btn" type="button" class="btn btn-icon full-width">Evaluate Ending Now</button>
      </div>
    `;

    document.body.appendChild(toggleBtn);
    document.body.appendChild(drawer);

    toggleBtn.addEventListener("click", () => drawer.classList.toggle("hidden"));

    const statBtnsWrap = drawer.querySelector("#qa-stat-btns");
    Object.keys(LABELS.stats).forEach((statKey) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-icon";
      btn.textContent = `+1 ${statKey.toUpperCase()}`;
      btn.addEventListener("click", () => {
        state.stats[statKey] = (state.stats[statKey] || 2) + 1;
        renderHud({ stats: [statKey] });
        saveGame();
      });
      statBtnsWrap.appendChild(btn);
    });

    drawer.querySelector("#qa-jump-btn").addEventListener("click", () => {
      const target = drawer.querySelector("#qa-node-select").value;
      if (!state.name) state.name = "QA Tester";
      showScreen("game-screen");
      goToNode(target, { skipMap: true });
    });

    drawer.querySelector("#qa-toggle-item-btn").addEventListener("click", () => {
      const itemId = drawer.querySelector("#qa-item-select").value;
      if (state.items.includes(itemId)) {
        state.items = state.items.filter((i) => i !== itemId);
        renderHud();
      } else {
        state.items.push(itemId);
        renderHud({ items: [itemId] });
      }
      saveGame();
    });

    drawer.querySelector("#qa-eval-btn").addEventListener("click", () => {
      if (!state.name) state.name = "QA Tester";
      goToNode("__evaluate__", { skipMap: true });
    });
  }

  /* ---------------- INITIALIZATION ---------------- */
  function init() {
    if (!hasStorage) {
      document.getElementById("storage-warning").classList.remove("hidden");
    }

    loadPrefs();
    initParticleCanvas();
    initDebugDrawer();

    setFrameImage("cover-image", "assets/images/bg_cover.webp", document.getElementById("cover-backdrop"));
    setFrameImage("creation-image", "assets/images/ch_create.webp");
    setFrameImage("map-bg-image", "assets/images/map_realm.webp", document.getElementById("map-backdrop"));
    refreshContinueButton();
    refreshCodexButtons();
    showScreen("start-screen");

    if (migratedOldSave) {
      showToast(
        "Chronicle Updated",
        "8-Act Expansion Ready",
        "An older save format was cleared to match the expanded 8-Act realm."
      );
    }

    document.getElementById("player-name-input").addEventListener("input", updateCreationPreview);

    const creationBgImg = document.getElementById("creation-bg-image");
    const creationBackdrop = document.getElementById("creation-backdrop");
    if (creationBgImg && creationBackdrop) {
      creationBgImg.onerror = () => {
        creationBgImg.onerror = () => creationBackdrop.classList.add("no-image");
        creationBgImg.src = "assets/images/bg_cover.webp";
      };
      creationBgImg.src = "assets/images/ch_create.webp";
    }

    // Dialogue box interactions
    document.getElementById("scene-content").addEventListener("click", (e) => {
      if (e.target.closest("button")) return;
      const resultBox = document.getElementById("result-box");
      if (resultBox && !resultBox.classList.contains("hidden")) return;
      advanceDialogue();
    });

    document.getElementById("btn-prev-para").addEventListener("click", (e) => {
      e.stopPropagation();
      rewindDialogue();
    });

    document.getElementById("btn-next-para").addEventListener("click", (e) => {
      e.stopPropagation();
      advanceDialogue();
    });

    document.getElementById("btn-skip-para").addEventListener("click", (e) => {
      e.stopPropagation();
      playTone("click");
      skipToFinalDialogue();
    });

    document.getElementById("btn-new-game").addEventListener("click", () => {
      playTone("click");
      if (CREATION.steps && CREATION.steps.length > 0) {
        renderCreationScreen();
      } else {
        Object.assign(state, createDefaultState(), { name: "Wanderer" });
        if (STORY.prologue) {
          showPrologueScreen();
        } else {
          showScreen("game-screen");
          goToNode(STORY.start, { skipMap: true });
        }
      }
    });

    document.getElementById("btn-begin-journey").addEventListener("click", () => {
      playTone("success");
      state.history = [];
      state.visitedNodes = [];
      state.lastAct = null;
      state.currentNode = STORY.start;
      state.pendingNextNode = null;
      if (STORY.prologue) {
        showPrologueScreen();
      } else {
        showScreen("game-screen");
        goToNode(STORY.start, { skipMap: true });
      }
    });

    document.getElementById("btn-take-road").addEventListener("click", () => {
      const slides = getPrologueSlides();
      if (prologueSlideIndex < slides.length - 1) {
        playTone("click");
        renderPrologueSlide(prologueSlideIndex + 1);
      } else {
        finishPrologue();
      }
    });

    const prevPrologueBtn = document.getElementById("btn-prologue-prev");
    if (prevPrologueBtn) {
      prevPrologueBtn.addEventListener("click", () => {
        if (prologueSlideIndex > 0) {
          playTone("click");
          renderPrologueSlide(prologueSlideIndex - 1);
        }
      });
    }

    const skipPrologueBtn = document.getElementById("btn-prologue-skip");
    if (skipPrologueBtn) {
      skipPrologueBtn.addEventListener("click", () => finishPrologue());
    }

    document.getElementById("btn-continue-game").addEventListener("click", () => {
      const saved = loadSavedGame();
      if (!saved) return;
      playTone("click");
      Object.assign(state, saved);
      const resumeTarget = state.pendingNextNode || state.currentNode;
      state.lastAct = STORY.nodes[resumeTarget]?.act || state.lastAct;
      showScreen("game-screen");
      goToNode(resumeTarget, { skipMap: true });
    });

    // Text Display Mode Toggle (Paged vs Full Scene)
    const toggleTextModeBtn = document.getElementById("btn-toggle-text-mode");
    function refreshTextModeButton() {
      if (!toggleTextModeBtn) return;
      toggleTextModeBtn.textContent =
        textDisplayMode === "full" ? "Text Display: Full Scene [T]" : "Text Display: Paged [T]";
    }
    refreshTextModeButton();

    function toggleTextDisplayMode() {
      textDisplayMode = textDisplayMode === "paged" ? "full" : "paged";
      savePrefs();
      refreshTextModeButton();
      playTone("click");

      if (activeScreen === "game-screen") {
        const resultBox = document.getElementById("result-box");
        if (resultBox && resultBox.classList.contains("hidden")) {
          if (textDisplayMode === "full") {
            renderFullDialogue();
          } else {
            renderDialogueChunk(0);
          }
        }
      }
    }
    toggleTextModeBtn.addEventListener("click", toggleTextDisplayMode);

    // Sound & Ambience Toggle
    const toggleAudioBtn = document.getElementById("btn-toggle-audio");
    function toggleAudio() {
      audioEnabled = !audioEnabled;
      toggleAudioBtn.textContent = audioEnabled
        ? "Sound & Ambience: On [M]"
        : "Sound & Ambience: Off [M]";
      if (audioEnabled) {
        playTone("click");
        const curNode = STORY.nodes[state.currentNode];
        updateAmbientSound(resolveSceneMood(curNode));
      } else {
        stopAmbientSound();
      }
    }
    toggleAudioBtn.addEventListener("click", toggleAudio);

    // Pause Menu Modal (ESC)
    const pauseModal = document.getElementById("pause-menu-modal");
    document.getElementById("btn-open-menu").addEventListener("click", () => {
      playTone("click");
      refreshCodexButtons();
      refreshTextModeButton();
      pauseModal.classList.remove("hidden");
    });
    document.getElementById("btn-pause-resume").addEventListener("click", () => {
      playTone("click");
      resetRestartButtonState();
      pauseModal.classList.add("hidden");
    });
    pauseModal.addEventListener("click", (e) => {
      if (e.target === pauseModal) {
        resetRestartButtonState();
        pauseModal.classList.add("hidden");
      }
    });

    document.getElementById("btn-pause-chronicle").addEventListener("click", () => {
      playTone("click");
      closeAllModals();
      openChronicleModal("log");
    });
    document.getElementById("btn-pause-achievements").addEventListener("click", () => {
      playTone("click");
      closeAllModals();
      openChronicleModal("achievements");
    });
    document.getElementById("btn-pause-codex").addEventListener("click", () => {
      playTone("click");
      closeAllModals();
      openCodexModal();
    });
    document.getElementById("btn-pause-help").addEventListener("click", () => {
      playTone("click");
      closeAllModals();
      document.getElementById("how-to-play-modal").classList.remove("hidden");
    });

    // Sub-modals
    const helpModal = document.getElementById("how-to-play-modal");
    document.getElementById("btn-how-to-play").addEventListener("click", () => {
      playTone("click");
      helpModal.classList.remove("hidden");
    });
    document.getElementById("btn-close-modal").addEventListener("click", () => helpModal.classList.add("hidden"));
    helpModal.addEventListener("click", (e) => {
      if (e.target === helpModal) helpModal.classList.add("hidden");
    });

    const chronicleModal = document.getElementById("chronicle-modal");
    document.getElementById("btn-open-chronicle").addEventListener("click", () => {
      playTone("click");
      openChronicleModal("log");
    });
    document.getElementById("btn-close-chronicle").addEventListener("click", () =>
      chronicleModal.classList.add("hidden")
    );
    chronicleModal.addEventListener("click", (e) => {
      if (e.target === chronicleModal) chronicleModal.classList.add("hidden");
    });
    document.querySelectorAll(".chronicle-tabs .tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        playTone("click");
        switchChronicleTab(btn.dataset.tab);
      });
    });

    const itemLoreModal = document.getElementById("item-lore-modal");
    document.getElementById("btn-close-item-lore").addEventListener("click", () =>
      itemLoreModal.classList.add("hidden")
    );
    itemLoreModal.addEventListener("click", (e) => {
      if (e.target === itemLoreModal) itemLoreModal.classList.add("hidden");
    });

    const codexModal = document.getElementById("codex-modal");
    document.getElementById("btn-open-codex-start").addEventListener("click", () => {
      playTone("click");
      openCodexModal();
    });
    document.getElementById("btn-open-codex-ending").addEventListener("click", () => {
      playTone("click");
      openCodexModal();
    });
    document.getElementById("btn-close-codex").addEventListener("click", () => codexModal.classList.add("hidden"));
    codexModal.addEventListener("click", (e) => {
      if (e.target === codexModal) codexModal.classList.add("hidden");
    });

    document.getElementById("btn-menu-save-exit").addEventListener("click", () => {
      playTone("click");
      saveGame();
      closeAllModals();
      refreshContinueButton();
      refreshCodexButtons();
      showScreen("start-screen");
    });

    // Two-step confirmation for Abandon & Restart
    const restartBtn = document.getElementById("btn-menu-restart");
    restartBtn.addEventListener("click", () => {
      if (restartBtn.dataset.armed !== "1") {
        playTone("click");
        restartBtn.dataset.armed = "1";
        restartBtn.textContent = "Confirm Abandon? (Click Again)";
        restartConfirmTimer = setTimeout(resetRestartButtonState, 3500);
        return;
      }

      playTone("fail");
      clearSave();
      Object.assign(state, createDefaultState());
      closeAllModals();
      refreshContinueButton();
      refreshCodexButtons();
      showScreen("start-screen");
    });

    document.getElementById("btn-play-again").addEventListener("click", () => {
      playTone("click");
      refreshContinueButton();
      refreshCodexButtons();
      showScreen("start-screen");
    });

    // Global Keyboard Shortcuts
    document.addEventListener("keydown", (e) => {
      const tag = e.target && e.target.tagName;
      const isTyping = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";

      if (e.key === "Escape") {
        e.preventDefault();
        if (isAnyModalOpen()) {
          closeAllModals();
        } else if (activeScreen === "game-screen") {
          playTone("click");
          refreshCodexButtons();
          refreshTextModeButton();
          pauseModal.classList.remove("hidden");
        }
        return;
      }

      if (isTyping || isAnyModalOpen()) return;

      const lower = e.key.toLowerCase();

      if (lower === "m") {
        e.preventDefault();
        toggleAudio();
        return;
      }

      if (lower === "t") {
        e.preventDefault();
        toggleTextDisplayMode();
        return;
      }

      if (lower === "j" && activeScreen === "game-screen") {
        e.preventDefault();
        openChronicleModal("log");
        return;
      }

      if (activeScreen === "game-screen" && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
        const resultBox = document.getElementById("result-box");
        if (resultBox && resultBox.classList.contains("hidden")) {
          e.preventDefault();
          if (e.key === "ArrowUp") {
            rewindDialogue();
          } else {
            advanceDialogue();
          }
          return;
        }
      }

      if (activeScreen === "prologue-screen") {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          document.getElementById("btn-take-road").click();
          return;
        }
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          if (prologueSlideIndex > 0) {
            playTone("click");
            renderPrologueSlide(prologueSlideIndex - 1);
          }
          return;
        }
        if (e.key === "Escape") {
          e.preventDefault();
          finishPrologue();
          return;
        }
      }

      if ((e.key === "Enter" || e.key === " ") && tag !== "BUTTON") {
        if (activeScreen === "prologue-screen") {
          e.preventDefault();
          document.getElementById("btn-take-road").click();
          return;
        }
        if (activeScreen === "map-screen") {
          e.preventDefault();
          document.getElementById("btn-map-continue").click();
          return;
        }
        if (activeScreen === "game-screen") {
          e.preventDefault();
          const resultBox = document.getElementById("result-box");
          if (resultBox && !resultBox.classList.contains("hidden")) {
            document.getElementById("btn-result-continue").click();
            return;
          }
          advanceDialogue();
          return;
        }
      }

      if (["1", "2", "3", "4", "5", "6"].includes(e.key) && activeScreen === "game-screen") {
        const resultBox = document.getElementById("result-box");
        const choicesContainer = document.getElementById("choices-container");
        if (resultBox && resultBox.classList.contains("hidden") && choicesContainer) {
          if (!isDialogueComplete()) {
            e.preventDefault();
            skipToFinalDialogue();
            return;
          }
          const targetBtn = choicesContainer.querySelector(`button[data-shortcut-key="${e.key}"]`);
          if (targetBtn && !targetBtn.disabled) {
            e.preventDefault();
            targetBtn.click();
          }
        }
      }
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();