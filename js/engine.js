(function () {
  const SCREENS = ["start-screen", "creation-screen", "prologue-screen", "map-screen", "game-screen", "ending-screen"];
  const STORAGE_KEY = "crown_of_ashes_save_v1";
  const ENDINGS_CODEX_KEY = "crown_of_ashes_endings_v1";
  const ACHIEVEMENTS_KEY = "crown_of_ashes_achievements_v1";

  let audioCtx = null;
  let audioEnabled = false;
  let ambientNodes = null;
  let activeScreen = "start-screen";
  let typewriterTimer = null;
  let typewriterFinishFn = null;
  let particleMode = "ember";

  // Paragraph-by-paragraph dialogue state
  let dialogueChunks = [];
  let currentChunkIndex = 0;
  let isCurrentChunkTyping = false;

  const ITEM_ICONS = {
    master_dagger: `<svg viewBox="0 0 16 16" width="22" height="22" shape-rendering="crispEdges"><path fill="#d8e2ec" d="M11 2h3v3l-5 5-2-2z"/><path fill="#9fb3c8" d="M12 3h1v2l-4 4-1-1z"/><path fill="#f2b63d" d="M5 7l4 4-1 1-4-4z"/><path fill="#6e4226" d="M3 11l2 2-2 2-2-2z"/></svg>`,
    hunter_cloak: `<svg viewBox="0 0 16 16" width="22" height="22" shape-rendering="crispEdges"><path fill="#3a5a40" d="M6 2h4l2 3 2 8H2l2-8z"/><path fill="#588157" d="M6 3h4l1 3 1 6H4l1-6z"/><rect x="7" y="5" width="2" height="2" fill="#f2b63d"/></svg>`,
    gold_pouch: `<svg viewBox="0 0 16 16" width="22" height="22" shape-rendering="crispEdges"><path fill="#9c6238" d="M6 2h4v2H6zm-1 3h6l2 3v5l-2 2H5l-2-2V8z"/><rect x="7" y="8" width="2" height="3" fill="#f2b63d"/></svg>`,
    family_seal: `<svg viewBox="0 0 16 16" width="22" height="22" shape-rendering="crispEdges"><path fill="#f2b63d" d="M5 3h6v3h2v6h-2v2H5v-2H3V6h2z"/><rect x="6" y="6" width="4" height="5" fill="#2c190e"/><rect x="7" y="7" width="2" height="3" fill="#ffd166"/></svg>`,
    treason_proof: `<svg viewBox="0 0 16 16" width="22" height="22" shape-rendering="crispEdges"><path fill="#e6d5b8" d="M3 2h8l2 2v10H3z"/><path fill="#6e4226" d="M5 5h6v1H5zm0 3h5v1H5z"/><path fill="#b84a4a" d="M8 10h3v3H8z"/></svg>`,
    secret_letter: `<svg viewBox="0 0 16 16" width="22" height="22" shape-rendering="crispEdges"><path fill="#f4e8d1" d="M2 4h12v8H2z"/><path fill="#c2b092" d="M3 5l5 4 5-4v1l-5 4-5-4z"/><rect x="7" y="7" width="2" height="2" fill="#b84a4a"/></svg>`,
    default: `<svg viewBox="0 0 16 16" width="22" height="22" shape-rendering="crispEdges"><path fill="#f2b63d" d="M7 2h2v3h3v2H9v7H7V7H4V5h3z"/></svg>`
  };

  const ITEM_LORE = {
    master_dagger: {
      title: "Oathbreaker's Edge (Master Dagger)",
      category: "PASSIVE +1 GEAR",
      lore: "Forged in the lower wards from twice-folded river steel, balanced for silent draws in narrow alleys. Its pommel bears the filed-off crest of a disgraced royal bodyguard.",
      effect: "Permanently adds +1 to close-quarters Combat checks without being consumed."
    },
    hunter_cloak: {
      title: "Whisperweave Mantle (Hunter Cloak)",
      category: "PASSIVE +1 GEAR",
      lore: "Stitched from oil-treated wolf pelts and moss-dyed wool by borderland scouts. Rain beads off its shoulders while its hem swallows footsteps in brush and stone.",
      effect: "Permanently adds +1 to stealth, pursuit, and Agility checks."
    },
    gold_pouch: {
      title: "Sovereign's Purse (Gold Pouch)",
      category: "CONSUMABLE",
      lore: "Heavy minted crowns stamped before the succession war fractured the treasury. Coin still buys loose tongues and unbarred gates faster than steel.",
      effect: "Spent once on Bribe or Aid choices to bypass resistance or win allies."
    },
    family_seal: {
      title: "Signet of House Vane (Family Seal)",
      category: "STORY RELIC",
      lore: "A tarnished silver ring engraved with the twin-tower sigil of an old border lineage. Magistrates and bannermen still recognize its wax impression.",
      effect: "Preserved noble relic required to claim the rightful Lord ending."
    },
    treason_proof: {
      title: "Blood-Stained Ledger (Treason Proof)",
      category: "STORY RELIC",
      lore: "Coded supply manifests and signed writs tying high councilors to the border ambush. In the right hands, ink cuts deeper than a broadsword.",
      effect: "Critical evidence required to seize the throne in the Shadow ending."
    },
    secret_letter: {
      title: "Ciphered Missive (Secret Letter)",
      category: "STORY RELIC",
      lore: "A wax-sealed dispatch intercepted from royal couriers, written in the court's shadow cipher. Every line hints at a conspiracy reaching the inner keep.",
      effect: "Unlocks hidden intelligence dialogue and secret paths."
    }
  };

  const LORE_ARCHIVE = [
    {
      id: "lore_road",
      title: "The Ash-Strewn King's Road",
      unlockWhen: () => true,
      text: "Since the old King died without naming an undisputed heir, tax collectors vanished and mercenaries claimed the crossroads. Every mile toward the capital is weighed in steel or silver."
    },
    {
      id: "lore_crown",
      title: "The Fractured Succession",
      unlockWhen: (st) => (st.visitedNodes || []).length >= 2,
      text: "King Aldric ruled for thirty winters through uneasy pacts between border lords and the capital guild. When his fever turned fatal, his inner council locked the citadel gates before the bells finished tolling."
    },
    {
      id: "lore_crow",
      title: "The Black Crow Revolt",
      unlockWhen: (st) =>
        Boolean(st.flags.supported_crow || st.flags.convoy_burned) || (st.visitedNodes || []).length >= 3,
      text: "Born from starving villagers and deserters, the Black Crow banners demand an end to noble levies. Some call them liberators of the common folk; others warn they will burn the granaries with the throne."
    },
    {
      id: "lore_vane",
      title: "House Vane & The Old Oaths",
      unlockWhen: (st) =>
        Boolean(st.flags.vane_ally || st.items.includes("family_seal")) || (st.visitedNodes || []).length >= 4,
      text: "House Vane once guarded the northern passes until court intrigue stripped their lands. Loyalists whisper that a single true signet could still rally the border garrisons."
    },
    {
      id: "lore_throne",
      title: "The Seat of Cinders",
      unlockWhen: (st) => (st.visitedNodes || []).length >= 5 || loadUnlockedEndings().length > 0,
      text: "Legend holds that the first crown was hammered from blackened iron cooled in funeral ash—a reminder that any ruler who forgets the realm's suffering rules only over cinders."
    }
  ];

  const ACHIEVEMENTS = [
    { id: "first_steps", title: "Roadbound", desc: "Set foot onto the fractured realm's roads for the first time." },
    { id: "armed_ready", title: "Quartermaster", desc: "Carry 3 or more relics or items in your pack at once." },
    { id: "secret_keeper", title: "Whispers in Ink", desc: "Acquire treasonous evidence or ciphered royal correspondence." },
    { id: "unscathed", title: "Unscathed", desc: "Complete a full journey without failing a single attribute or combat check." },
    { id: "scarred_survivor", title: "Scarred Survivor", desc: "Endure 3 or more setbacks in a single run and still reach the end." },
    { id: "silver_tongue", title: "Silver Tongue", desc: "Reach a victory ending without entering a single combat duel." },
    { id: "ashes_to_ashes", title: "From the Pyre", desc: "Witness the realm fall to cinders in the Ashes ending." },
    { id: "chronicler", title: "Keeper of Fates", desc: "Unlock all 5 endings in the Endings Codex." }
  ];

  function createDefaultState() {
    return {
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

  /* ---------------- STORAGE HELPERS ---------------- */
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

  function saveGame() {
    if (!hasStorage) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function loadSavedGame() {
    if (!hasStorage) return null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.currentNode || !STORY.nodes[parsed.currentNode]) return null;

      const defaults = createDefaultState();
      return {
        ...defaults,
        ...parsed,
        creationAnswers:
          parsed.creationAnswers && typeof parsed.creationAnswers === "object" ? parsed.creationAnswers : {},
        stats: { ...defaults.stats, ...(parsed.stats || {}) },
        items: Array.isArray(parsed.items) ? parsed.items : [],
        flags: parsed.flags && typeof parsed.flags === "object" ? parsed.flags : {},
        history: Array.isArray(parsed.history) ? parsed.history : [],
        visitedNodes: Array.isArray(parsed.visitedNodes) ? parsed.visitedNodes : []
      };
    } catch (e) {
      return null;
    }
  }

  function clearSave() {
    if (!hasStorage) return;
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {}
  }

  function getEndingIds() {
    return Object.entries(STORY.nodes || {})
      .filter(([, node]) => Boolean(node.ending))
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
    if ((state.items || []).length >= 3) unlockAchievement("armed_ready");
    if (state.items.includes("treason_proof") || state.items.includes("secret_letter")) {
      unlockAchievement("secret_keeper");
    }
  }

  function evaluateEndingAchievements(endingId) {
    evaluateMidGameAchievements();
    const history = state.history || [];
    const failCount = history.filter((h) => h.outcome === "fail").length;
    const combatCount = history.filter((h) => h.isCombat).length;
    const isAshes = endingId === "end_ashes";

    if (history.length > 0 && failCount === 0) unlockAchievement("unscathed");
    if (failCount >= 3) unlockAchievement("scarred_survivor");
    if (!isAshes && combatCount === 0) unlockAchievement("silver_tongue");
    if (isAshes) unlockAchievement("ashes_to_ashes");

    const totalEndings = getEndingIds().length || 5;
    if (loadUnlockedEndings().length >= totalEndings) unlockAchievement("chronicler");
  }

  function showToast(eyebrow, title, desc) {
    const container = document.getElementById("toast-container");
    if (!container) return;

    const card = document.createElement("div");
    card.className = "toast-card";
    card.innerHTML = `
      <div class="toast-eyebrow">${eyebrow}</div>
      <div class="toast-title">${title}</div>
      <div class="toast-desc">${desc}</div>
    `;
    container.appendChild(card);

    setTimeout(() => {
      card.style.opacity = "0";
      card.style.transition = "opacity 0.25s ease";
      setTimeout(() => card.remove(), 260);
    }, 3600);
  }

  function refreshCodexButtons() {
    const total = getEndingIds().length || 5;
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

  /* ---------------- BACKGROUND EMBER & ASH CANVAS ---------------- */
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

    const particles = Array.from({ length: 34 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() < 0.6 ? 2 : 3,
      speedY: 0.25 + Math.random() * 0.55,
      driftX: (Math.random() - 0.5) * 0.4,
      alpha: 0.25 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2
    }));

    function tick() {
      ctx.clearRect(0, 0, width, height);
      const isAsh = particleMode === "ash";

      particles.forEach((p) => {
        p.phase += 0.02;
        if (isAsh) {
          p.y += p.speedY * 1.15;
          p.x += Math.sin(p.phase) * 0.45 + p.driftX;
          if (p.y > height + 10) {
            p.y = -10;
            p.x = Math.random() * width;
          }
          ctx.fillStyle =
            p.size === 3 ? `rgba(195, 95, 95, ${p.alpha * 0.65})` : `rgba(185, 178, 172, ${p.alpha * 0.7})`;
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
    try {
      ambientNodes.masterGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.08);
      setTimeout(() => {
        try {
          ambientNodes?.noiseSource?.stop();
          ambientNodes?.droneOsc?.stop();
        } catch (e) {}
      }, 150);
    } catch (e) {}
    ambientNodes = null;
  }

  function updateAmbientSound(moodKey) {
    if (!audioEnabled) {
      stopAmbientSound();
      return;
    }
    if (activeScreen !== "game-screen" && activeScreen !== "ending-screen" && activeScreen !== "map-screen") {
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

      const key = (moodKey || "").toLowerCase();
      if (key.includes("tavern")) {
        filter.type = "bandpass";
        filter.frequency.value = 340;
        filter.Q.value = 1.2;
        droneOsc.type = "triangle";
        droneOsc.frequency.value = 110;
        droneGain.gain.value = 0.012;
        masterGain.gain.value = 0.022;
      } else if (key.includes("castle") || key.includes("camp")) {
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

      droneOsc.connect(droneGain);
      droneGain.connect(masterGain);
      masterGain.connect(ctx.destination);

      noiseSource.start();
      droneOsc.start();
      ambientNodes = { noiseSource, droneOsc, masterGain };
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

  /* ---------------- PARAGRAPH-BY-PARAGRAPH TYPEWRITER ENGINE ---------------- */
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
      if (p.length > 230) {
        const sentences = p.match(/[^.!?]+[.!?]+(?:\s+|$)/g) || [p];
        let buf = "";
        sentences.forEach((s) => {
          if ((buf + s).length > 210 && buf.trim()) {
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

  function updateChoicesReadiness() {
    const isLast = currentChunkIndex >= dialogueChunks.length - 1;
    const choicesContainer = document.getElementById("choices-container");
    const lockHint = document.getElementById("choices-lock-hint");
    const prevBtn = document.getElementById("btn-prev-para");
    const skipBtn = document.getElementById("btn-skip-para");
    const counterEl = document.getElementById("para-counter");
    const promptEl = document.getElementById("dialogue-prompt-hint");

    counterEl.textContent = `${currentChunkIndex + 1} / ${dialogueChunks.length}`;
    prevBtn.classList.toggle("hidden", currentChunkIndex <= 0);
    skipBtn.classList.toggle("hidden", isLast && !isCurrentChunkTyping);

    if (isLast && !isCurrentChunkTyping) {
      choicesContainer.classList.remove("reading-hold");
      lockHint.textContent = "Keys [1-4]";
      promptEl.textContent = "Choose your action →";
      promptEl.classList.add("done");
    } else {
      choicesContainer.classList.add("reading-hold");
      lockHint.textContent = "Read scene first";
      promptEl.textContent = isCurrentChunkTyping
        ? "Click or press [Space] to complete ▼"
        : "Click or press [Space] for next ▼";
      promptEl.classList.remove("done");
    }
  }

  function renderDialogueChunk(index, instant = false) {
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
    }, 16);
  }

  function advanceDialogue() {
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

  function skipToFinalDialogue() {
    cancelTypewriter();
    renderDialogueChunk(dialogueChunks.length - 1, true);
  }

  /* ---------------- UI & NAVIGATION ---------------- */
  function showScreen(screenId) {
    cancelTypewriter();
    activeScreen = screenId;
    const centeredShell = document.getElementById("centered-shell");
    const gameScreen = document.getElementById("game-screen");

    if (screenId === "game-screen") {
      document.body.classList.add("in-cockpit");
      centeredShell.classList.add("hidden");
      gameScreen.classList.remove("hidden");
    } else {
      document.body.classList.remove("in-cockpit");
      gameScreen.classList.add("hidden");
      centeredShell.classList.remove("hidden");
      SCREENS.filter((id) => id !== "game-screen").forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.classList.toggle("hidden", id !== screenId);
      });
    }

    if (screenId !== "ending-screen") {
      particleMode = "ember";
    }
    if (screenId === "start-screen" || screenId === "creation-screen" || screenId === "prologue-screen") {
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
      lore: "A weathered relic carried along the fractured roads of the realm. Its true worth reveals itself when oaths are tested.",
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

  /* ---------------- CHARACTER CREATION & ARCHETYPES ---------------- */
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

  function applyArchetypePreset(preset) {
    if (!preset || !preset.unlocked) return;
    playTone("click");

    const nameInput = document.getElementById("player-name-input");
    nameInput.value = preset.name;
    state.name = preset.name;
    state.creationAnswers = {};

    (CREATION.steps || []).forEach((step, stepIdx) => {
      const opts = step.options || [];
      if (opts.length === 0) return;
      let chosen = opts.find((o) => o.stats && (o.stats[preset.targetStat] || 0) > 0);
      if (!chosen) {
        chosen = opts[stepIdx % opts.length];
      }
      state.creationAnswers[step.id] = chosen.id;

      const stepCards = document.querySelectorAll(`.option-card[data-step-id="${step.id}"]`);
      stepCards.forEach((card) => {
        card.classList.toggle("selected", card.dataset.optId === chosen.id);
      });
    });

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
    const nameInput = document.getElementById("player-name-input");
    nameInput.value = "";

    renderArchetypeButtons();

    const container = document.getElementById("creation-steps-container");
    container.innerHTML = "";

    (CREATION.steps || []).forEach((step, idx) => {
      const block = document.createElement("div");
      block.className = "creation-step";

      const title = document.createElement("h3");
      title.className = "creation-step-title";
      title.textContent = `${idx + 1}. ${step.prompt}`;
      block.appendChild(title);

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
          state.creationAnswers[step.id] = opt.id;
          grid.querySelectorAll(".option-card").forEach((c) => c.classList.remove("selected"));
          btn.classList.add("selected");
          updateCreationPreview();
        });

        grid.appendChild(btn);
      });

      block.appendChild(grid);
      container.appendChild(block);
    });

    updateCreationPreview();
    showScreen("creation-screen");
  }

  /* ---------------- PROLOGUE & ACT MAP TRANSITION ---------------- */
  function showPrologueScreen() {
    document.getElementById("prologue-title").textContent = interpolateText(STORY.prologueTitle || "The Broken Realm");
    document.getElementById("prologue-text").textContent = interpolateText(STORY.prologue || "");
    showScreen("prologue-screen");
  }

  function showMapTransitionScreen(nextActLabel, onContinue) {
    const normalized = (nextActLabel || "").toLowerCase();
    let stageIndex = 1;
    if (normalized.includes("iii") || normalized.includes("3") || normalized.includes("castle")) {
      stageIndex = 2;
    } else if (normalized.includes("ii") || normalized.includes("2")) {
      stageIndex = 1;
    }

    document.getElementById("map-act-eyebrow").textContent = "Realm March";
    document.getElementById("map-title").textContent = nextActLabel || "Onward Into the Realm";

    const stops = [
      { marker: "I", name: "King's Road" },
      { marker: "II", name: "War Camps" },
      { marker: "III", name: "Ashen Citadel" }
    ];

    const visual = document.getElementById("map-route-visual");
    visual.innerHTML = "";
    stops.forEach((s, i) => {
      const box = document.createElement("div");
      box.className = `map-stop${i < stageIndex ? " visited" : i === stageIndex ? " current" : ""}`;
      box.innerHTML = `<span class="map-stop-marker">${i < stageIndex ? "✔" : i === stageIndex ? "⚔" : s.marker}</span><span>${s.name}</span>`;
      visual.appendChild(box);
    });

    const dispatches = {
      1: `Smoke rises along the borderlands as ${state.name || "Wanderer"} leaves the tavern rumors behind. Ahead lie armed encampments, wary scouts, and oaths that can no longer be unspoken.`,
      2: `The high towers of the Ashen Citadel loom against a bruised sky. Every coin spent, scar earned, and secret carried now converges before the throne room gates.`
    };
    document.getElementById("map-text").textContent = dispatches[stageIndex] || dispatches[1];

    const continueBtn = document.getElementById("btn-map-continue");
    continueBtn.onclick = () => {
      playTone("click");
      onContinue();
    };

    showScreen("map-screen");
    updateAmbientSound("road");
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

    // 6-slot pixel inventory grid in bottom-left dock
    const itemsEl = document.getElementById("hud-items");
    itemsEl.innerHTML = "";
    const TOTAL_SLOTS = 6;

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
        emptySlot.innerHTML = `<span class="gear-empty-dot">·</span>`;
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
      return "Echo of Past Fates: A strange déjà vu prickles at your neck—you have walked this dusty road before.";
    }
    if ((node.image || "").includes("castle") && unlocked.includes("end_ashes")) {
      return "Echo of Past Fates: The scent of cold ash lingers between the stones, as if another traveler once knelt here in ruin.";
    }
    if ((node.image || "").includes("tavern") && unlocked.includes("end_shadow")) {
      return "Echo of Past Fates: Every candlelit corner reminds you that crowns are often won in whispers rather than steel.";
    }
    return "";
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
    setFrameImage("scene-image", node.image, document.getElementById("scene-backdrop"));
    updateAmbientSound(node.image || node.act);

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

    const resultBox = document.getElementById("result-box");
    const choicesContainer = document.getElementById("choices-container");
    document.getElementById("choices-dock-label").textContent = "Your Decision";
    resultBox.classList.add("hidden");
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

      if (reqCheck.met && openShortcutIndex < 4) {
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
        if (currentChunkIndex < dialogueChunks.length - 1 || isCurrentChunkTyping) {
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

    const previousAct = state.lastAct;
    const nextAct = node.act || null;
    if (!options.skipMap && previousAct && nextAct && previousAct !== nextAct) {
      state.lastAct = nextAct;
      saveGame();
      showMapTransitionScreen(nextAct, () => renderNodeContent(targetId, node));
      return;
    }

    if (nextAct) {
      state.lastAct = nextAct;
    }
    renderNodeContent(targetId, node);
  }

  function showResultCard({ variant, badgeText, bodyText, outcomeBranch, changes, nextNode }) {
    skipToFinalDialogue();
    clearHudHighlights();

    document.getElementById("choices-dock-label").textContent = "Consequence";
    document.getElementById("choices-lock-hint").textContent = "[Enter]";

    const choicesContainer = document.getElementById("choices-container");
    const resultBox = document.getElementById("result-box");
    const badge = document.getElementById("result-badge");
    const text = document.getElementById("result-text");
    const rewardEl = document.getElementById("result-reward");
    const spentEl = document.getElementById("result-spent");
    const continueBtn = document.getElementById("btn-result-continue");

    choicesContainer.classList.add("hidden");
    resultBox.classList.remove("hidden", "is-success", "is-fail", "is-neutral");
    resultBox.classList.add(variant);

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
      rewardEl.textContent = rewards.join(" | ");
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
      if (targetNode && targetNode.hint) {
        return `Another fate lingered within reach (${targetNode.badge || targetNode.title}): ${targetNode.hint}`;
      }
    }
    return "";
  }

  function renderEnding(node, effectiveEndingId) {
    const isAshes = effectiveEndingId === "end_ashes" || /ashes/i.test(node.badge || "");
    const endingScreen = document.getElementById("ending-screen");
    endingScreen.classList.toggle("ending-ashes", isAshes);

    showScreen("ending-screen");
    particleMode = isAshes ? "ash" : "ember";
    updateAmbientSound(isAshes ? "ashes" : "castle");
    playTone(isAshes ? "ending_ashes" : "ending");

    setFrameImage("ending-image", node.image);
    document.getElementById("ending-badge").textContent = node.badge || "Ending";
    document.getElementById("ending-title").textContent = interpolateText(node.title);
    document.getElementById("ending-text").textContent = interpolateText(node.text);
    document.getElementById("summary-reason").textContent = interpolateText(node.summaryReason || "");

    const summaryStatsEl = document.getElementById("summary-stats");
    summaryStatsEl.innerHTML = "";
    Object.entries(LABELS.stats).forEach(([k, label]) => {
      const li = document.createElement("li");
      li.innerHTML = `<span>${label}</span><strong>${state.stats[k]}</strong>`;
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

    refreshCodexButtons();
  }

  /* ---------------- CHRONICLE, LORE, ACHIEVEMENTS & CODEX ---------------- */
  function renderOathCompass() {
    const box = document.getElementById("oath-compass-box");
    if (!box) return;

    let orderVsRevolt = 50;
    if (state.flags.supported_crow) orderVsRevolt += 25;
    if (state.flags.convoy_burned) orderVsRevolt += 20;
    if (state.flags.vane_ally) orderVsRevolt -= 25;
    if (state.items.includes("family_seal")) orderVsRevolt -= 10;
    orderVsRevolt = Math.max(8, Math.min(92, orderVsRevolt));

    let mercyVsSteel = 50;
    const combatCount = (state.history || []).filter((h) => h.isCombat).length;
    mercyVsSteel += combatCount * 15;
    if (state.flags.convoy_burned) mercyVsSteel += 15;
    if (state.stats.cha >= 5) mercyVsSteel -= 15;
    mercyVsSteel = Math.max(8, Math.min(92, mercyVsSteel));

    box.innerHTML = `
      <div class="compass-row">
        <div class="compass-labels"><span>Crown &amp; Lineage</span><span>People &amp; Revolt</span></div>
        <div class="compass-track"><div class="compass-marker" style="left: ${orderVsRevolt}%"></div></div>
      </div>
      <div class="compass-row">
        <div class="compass-labels"><span>Diplomacy &amp; Guile</span><span>Steel &amp; Ruthlessness</span></div>
        <div class="compass-track"><div class="compass-marker" style="left: ${mercyVsSteel}%"></div></div>
      </div>
    `;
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
        item.innerHTML = `
          <div class="chronicle-meta">
            <span>${idx + 1}. ${entry.sceneTitle || entry.nodeId}</span>
            <span class="chronicle-outcome">${entry.outcome || "neutral"}</span>
          </div>
          <p class="chronicle-choice">${entry.choiceLabel}</p>
        `;
        listEl.appendChild(item);
      });
    }

    const loreEl = document.getElementById("lore-list");
    loreEl.innerHTML = "";
    LORE_ARCHIVE.forEach((entry) => {
      const unlocked = entry.unlockWhen(state);
      const card = document.createElement("div");
      card.className = `codex-card ${unlocked ? "unlocked" : "locked"}`;
      card.innerHTML = `
        <div class="codex-card-header">
          <span class="codex-badge">${unlocked ? "Chronicle Entry" : "Undiscovered"}</span>
        </div>
        <h4 class="codex-title">${unlocked ? entry.title : "Locked Lore Fragment"}</h4>
        <p class="codex-desc">${unlocked ? entry.text : "Explore further across the realm to uncover this history."}</p>
      `;
      loreEl.appendChild(card);
    });

    const achEl = document.getElementById("achievements-list");
    achEl.innerHTML = "";
    const unlockedAchs = loadUnlockedAchievements();
    ACHIEVEMENTS.forEach((ach) => {
      const isUnlocked = unlockedAchs.includes(ach.id);
      const card = document.createElement("div");
      card.className = `codex-card ${isUnlocked ? "unlocked" : "locked"}`;
      card.innerHTML = `
        <div class="codex-card-header">
          <span class="codex-badge">${isUnlocked ? "★ Unlocked" : "Locked"}</span>
        </div>
        <h4 class="codex-title">${ach.title}</h4>
        <p class="codex-desc">${ach.desc}</p>
      `;
      achEl.appendChild(card);
    });

    switchChronicleTab(initialTab);
    document.getElementById("chronicle-modal").classList.remove("hidden");
  }

  function openCodexModal() {
    const endingIds = getEndingIds();
    const unlocked = loadUnlockedEndings();
    const titleEl = document.getElementById("codex-modal-title");
    titleEl.textContent = `Endings Codex (${unlocked.length} / ${endingIds.length})`;

    const listEl = document.getElementById("codex-list");
    listEl.innerHTML = "";

    endingIds.forEach((eid) => {
      const node = STORY.nodes[eid];
      const effectiveId = node.endingId || eid;
      const isUnlocked = unlocked.includes(eid) || unlocked.includes(effectiveId);

      const card = document.createElement("div");
      card.className = `codex-card ${isUnlocked ? "unlocked" : "locked"}`;
      card.innerHTML = `
        <div class="codex-card-header">
          <span class="codex-badge">${isUnlocked ? node.badge || "Unlocked" : "???"}</span>
        </div>
        <h4 class="codex-title">${isUnlocked ? interpolateText(node.title) : "Locked Ending"}</h4>
        <p class="codex-desc">${
          isUnlocked
            ? interpolateText(node.summaryReason || "")
            : node.hint || "Walk another path to uncover this fate."
        }</p>
      `;
      listEl.appendChild(card);
    });

    document.getElementById("codex-modal").classList.remove("hidden");
  }

  const MODAL_IDS = ["pause-menu-modal", "how-to-play-modal", "chronicle-modal", "item-lore-modal", "codex-modal"];

  function closeAllModals() {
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

    initParticleCanvas();
    initDebugDrawer();

    setFrameImage("cover-image", "assets/images/bg_cover.webp");
    setFrameImage("creation-image", "assets/images/ch_create.webp");
    refreshContinueButton();
    refreshCodexButtons();

    document.getElementById("player-name-input").addEventListener("input", updateCreationPreview);

    // Dialogue box interactions
    document.getElementById("scene-content").addEventListener("click", (e) => {
      if (e.target.closest("button")) return;
      advanceDialogue();
    });

    document.getElementById("btn-prev-para").addEventListener("click", (e) => {
      e.stopPropagation();
      if (currentChunkIndex > 0) {
        playTone("click");
        renderDialogueChunk(currentChunkIndex - 1, true);
      }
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
      playTone("click");
      showScreen("game-screen");
      goToNode(STORY.start, { skipMap: true });
    });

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

    const toggleAudioBtn = document.getElementById("btn-toggle-audio");
    function toggleAudio() {
      audioEnabled = !audioEnabled;
      toggleAudioBtn.textContent = audioEnabled
        ? "Sound & Ambience: On [M]"
        : "Sound & Ambience: Off [M]";
      if (audioEnabled) {
        playTone("click");
        const curNode = STORY.nodes[state.currentNode];
        updateAmbientSound(curNode?.image || curNode?.act);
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
      pauseModal.classList.remove("hidden");
    });
    document.getElementById("btn-pause-resume").addEventListener("click", () => {
      playTone("click");
      pauseModal.classList.add("hidden");
    });
    pauseModal.addEventListener("click", (e) => {
      if (e.target === pauseModal) pauseModal.classList.add("hidden");
    });

    document.getElementById("btn-pause-chronicle").addEventListener("click", () => {
      playTone("click");
      pauseModal.classList.add("hidden");
      openChronicleModal("log");
    });
    document.getElementById("btn-pause-achievements").addEventListener("click", () => {
      playTone("click");
      pauseModal.classList.add("hidden");
      openChronicleModal("achievements");
    });
    document.getElementById("btn-pause-codex").addEventListener("click", () => {
      playTone("click");
      pauseModal.classList.add("hidden");
      openCodexModal();
    });
    document.getElementById("btn-pause-help").addEventListener("click", () => {
      playTone("click");
      pauseModal.classList.add("hidden");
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

    document.getElementById("btn-menu-restart").addEventListener("click", () => {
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

      if (lower === "j" && activeScreen === "game-screen") {
        e.preventDefault();
        openChronicleModal("log");
        return;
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
          if (advanceDialogue()) return;

          const resultBox = document.getElementById("result-box");
          if (resultBox && !resultBox.classList.contains("hidden")) {
            document.getElementById("btn-result-continue").click();
            return;
          }
        }
      }

      if (["1", "2", "3", "4"].includes(e.key) && activeScreen === "game-screen") {
        const choicesContainer = document.getElementById("choices-container");
        if (choicesContainer && !choicesContainer.classList.contains("hidden")) {
          if (currentChunkIndex < dialogueChunks.length - 1 || isCurrentChunkTyping) {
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