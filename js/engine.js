(function () {
  const SCREENS = ["start-screen", "creation-screen", "game-screen", "ending-screen"];
  const STORAGE_KEY = "crown_of_ashes_save_v1";

  let audioCtx = null;
  let audioEnabled = false;

  const state = {
    name: "",
    creationAnswers: {},
    stats: { str: 2, int: 2, cha: 2, agi: 2 },
    items: [],
    flags: {},
    currentNode: STORY.start,
    pendingNextNode: null
  };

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
    } catch (e) {
      // Fail silently if quota exceeded
    }
  }

  function loadSavedGame() {
    if (!hasStorage) return null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.currentNode || !STORY.nodes[parsed.currentNode]) return null;
      return parsed;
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

  /* ---------------- WEB AUDIO SYNTH ---------------- */
  function playTone(type) {
    if (!audioEnabled) return;
    try {
      if (!audioCtx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AudioContext();
      }
      if (audioCtx.state === "suspended") audioCtx.resume();

      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const now = audioCtx.currentTime;

      if (type === "success") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(660, now + 0.18);
      } else if (type === "fail") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(190, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.25);
      } else {
        osc.type = "sine";
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(260, now + 0.08);
      }

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.27);
    } catch (e) {}
  }

  /* ---------------- UI & NAVIGATION ---------------- */
  function showScreen(screenId) {
    SCREENS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.toggle("hidden", id !== screenId);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function setFrameImage(imgId, src) {
    const img = document.getElementById(imgId);
    if (!img) return;
    const frame = img.parentElement;
    if (!src) {
      img.removeAttribute("src");
      frame.classList.add("no-image");
      return;
    }
    frame.classList.remove("no-image");
    img.onerror = () => frame.classList.add("no-image");
    img.src = src;
  }

  /* ---------------- CHARACTER CREATION ---------------- */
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

    document.getElementById("preview-stats").innerHTML = Object.entries(LABELS.stats)
      .map(([k, label]) => `<li><span>${label}</span><strong>${state.stats[k]}</strong></li>`)
      .join("");

    document.getElementById("preview-items").textContent = state.items.length
      ? state.items.map((id) => LABELS.items[id] || id).join(", ")
      : "None";

    const allStepsAnswered = (CREATION.steps || []).every((s) => Boolean(state.creationAnswers[s.id]));
    const beginBtn = document.getElementById("btn-begin-journey");
    beginBtn.disabled = !(trimmed.length >= 2 && allStepsAnswered);
  }

  function renderCreationScreen() {
    state.name = "";
    state.creationAnswers = {};
    const nameInput = document.getElementById("player-name-input");
    nameInput.value = "";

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

        btn.innerHTML = `
          <div class="option-header">
            <span>${opt.label}</span>
            <span class="option-bonus">${bonusParts.join(" · ")}</span>
          </div>
          <p class="option-desc">${opt.description || ""}</p>
        `;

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

  /* ---------------- GAMEPLAY ENGINE ---------------- */
  function interpolateText(rawText) {
    if (!rawText) return "";
    return rawText.replace(/\{name\}/g, state.name || "Wanderer");
  }

  function renderHud() {
    const statsEl = document.getElementById("hud-stats");
    statsEl.innerHTML = Object.entries(LABELS.stats)
      .map(([key, label]) => `<span class="stat-pill">${label}: <strong>${state.stats[key]}</strong></span>`)
      .join("");

    const itemsEl = document.getElementById("hud-items");
    itemsEl.innerHTML = state.items
      .map((itemId) => `<span class="item-pill">${LABELS.items[itemId] || itemId}</span>`)
      .join("");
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

  function applyOutcome(outcome) {
    if (!outcome) return;
    if (outcome.reward && outcome.reward.stats) {
      Object.entries(outcome.reward.stats).forEach(([k, v]) => {
        state.stats[k] = Math.max(0, (state.stats[k] || 0) + v);
      });
    }
    if (outcome.reward && outcome.reward.items) {
      outcome.reward.items.forEach((item) => {
        if (!state.items.includes(item)) state.items.push(item);
      });
    }
    if (outcome.consumeItem) {
      state.items = state.items.filter((i) => i !== outcome.consumeItem);
    }
    if (outcome.setFlag) {
      Object.assign(state.flags, outcome.setFlag);
    }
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

  function goToNode(nodeId) {
    const targetId = nodeId === "__evaluate__" ? evaluateEnding() : nodeId;
    const node = STORY.nodes[targetId];
    if (!node) return;

    state.currentNode = targetId;
    state.pendingNextNode = null;
    saveGame();

    if (node.ending) {
      clearSave();
      renderEnding(node);
      return;
    }

    renderHud();
    setFrameImage("scene-image", node.image);
    document.getElementById("scene-title").textContent = interpolateText(node.title);
    document.getElementById("scene-text").textContent = interpolateText(node.text);

    const extraContainer = document.getElementById("scene-extra-text");
    extraContainer.innerHTML = "";
    (node.extraText || []).forEach((entry) => {
      const matched =
        (entry.when?.flag && state.flags[entry.when.flag]) ||
        (entry.when?.item && state.items.includes(entry.when.item));
      if (matched) {
        const p = document.createElement("p");
        p.textContent = interpolateText(entry.text);
        extraContainer.appendChild(p);
      }
    });

    const resultBox = document.getElementById("result-box");
    const choicesContainer = document.getElementById("choices-container");
    resultBox.classList.add("hidden");
    choicesContainer.classList.remove("hidden");
    choicesContainer.innerHTML = "";

    (node.choices || []).forEach((choice) => {
      const reqCheck = checkRequirements(choice.requires);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `btn choice-btn${reqCheck.met ? "" : " locked"}`;
      btn.disabled = !reqCheck.met;

      const labelSpan = document.createElement("span");
      labelSpan.textContent = interpolateText(choice.label);
      btn.appendChild(labelSpan);

      if (!reqCheck.met) {
        const lockTag = document.createElement("span");
        lockTag.className = "choice-tag locked-tag";
        lockTag.textContent = `[${reqCheck.reason}]`;
        btn.appendChild(lockTag);
      } else if (choice.check) {
        const tag = document.createElement("span");
        tag.className = "choice-tag";
        tag.textContent = `[${LABELS.stats[choice.check.stat]} ${choice.check.threshold}]`;
        btn.appendChild(tag);
      } else if (choice.combat) {
        const tag = document.createElement("span");
        tag.className = "choice-tag";
        tag.textContent = `[Duel: ${LABELS.stats[choice.combat.stat]} ${choice.combat.threshold}]`;
        btn.appendChild(tag);
      }

      btn.addEventListener("click", () => handleChoice(choice));
      choicesContainer.appendChild(btn);
    });
  }

  function handleChoice(choice) {
    const activeCheck = choice.check || choice.combat;

    if (!activeCheck) {
      playTone("click");
      applyOutcome(choice);
      goToNode(choice.nextNode);
      return;
    }

    const statVal = state.stats[activeCheck.stat] || 0;
    const bonus = activeCheck.bonusItem && state.items.includes(activeCheck.bonusItem) ? 1 : 0;
    const totalPower = statVal + bonus;
    const passed = totalPower >= activeCheck.threshold;
    const branch = passed ? activeCheck.success : activeCheck.fail;

    playTone(passed ? "success" : "fail");
    applyOutcome(branch);
    renderHud();
    state.pendingNextNode = branch.nextNode;
    saveGame();

    const choicesContainer = document.getElementById("choices-container");
    const resultBox = document.getElementById("result-box");
    const badge = document.getElementById("result-badge");
    const text = document.getElementById("result-text");
    const rewardEl = document.getElementById("result-reward");
    const continueBtn = document.getElementById("btn-result-continue");

    choicesContainer.classList.add("hidden");
    resultBox.classList.remove("hidden", "is-success", "is-fail");
    resultBox.classList.add(passed ? "is-success" : "is-fail");

    const statName = LABELS.stats[activeCheck.stat];
    const powerLabel = bonus > 0 ? `${statVal}+1 (Gear)` : `${statVal}`;
    badge.textContent = passed
      ? `Success: ${statName} ${powerLabel} >= ${activeCheck.threshold}`
      : `Failed: ${statName} ${powerLabel} < ${activeCheck.threshold}`;
    text.textContent = interpolateText(branch.text);

    const rewards = [];
    if (branch.reward && branch.reward.stats) {
      Object.entries(branch.reward.stats).forEach(([k, v]) => {
        rewards.push(`${v >= 0 ? "+" : ""}${v} ${LABELS.stats[k]}`);
      });
    }
    if (branch.reward && branch.reward.items) {
      branch.reward.items.forEach((itemId) => {
        rewards.push(`Acquired: ${LABELS.items[itemId] || itemId}`);
      });
    }
    if (rewards.length) {
      rewardEl.textContent = rewards.join(" | ");
      rewardEl.classList.remove("hidden");
    } else {
      rewardEl.classList.add("hidden");
    }

    continueBtn.onclick = () => {
      playTone("click");
      goToNode(branch.nextNode);
    };
  }

  function renderEnding(node) {
    setFrameImage("ending-image", node.image);
    document.getElementById("ending-badge").textContent = node.badge || "Ending";
    document.getElementById("ending-title").textContent = interpolateText(node.title);
    document.getElementById("ending-text").textContent = interpolateText(node.text);
    document.getElementById("summary-reason").textContent = interpolateText(node.summaryReason || "");

    document.getElementById("summary-stats").innerHTML = Object.entries(LABELS.stats)
      .map(([k, label]) => `<li><span>${label}</span><strong>${state.stats[k]}</strong></li>`)
      .join("");

    document.getElementById("summary-items").innerHTML = state.items.length
      ? state.items.map((id) => `<li>${LABELS.items[id] || id}</li>`).join("")
      : "<li>None</li>";

    const activeFlags = Object.keys(state.flags).filter((k) => state.flags[k]);
    document.getElementById("summary-flags").innerHTML = activeFlags.length
      ? activeFlags.map((f) => `<li>${LABELS.flags?.[f] || f}</li>`).join("")
      : "<li>No major oaths recorded.</li>";

    showScreen("ending-screen");
  }

  /* ---------------- INITIALIZATION ---------------- */
  function init() {
    if (!hasStorage) {
      document.getElementById("storage-warning").classList.remove("hidden");
    }

    setFrameImage("cover-image", "assets/images/bg_cover.webp");
    setFrameImage("creation-image", "assets/images/ch_create.webp");
    refreshContinueButton();

    document.getElementById("player-name-input").addEventListener("input", updateCreationPreview);

    document.getElementById("btn-new-game").addEventListener("click", () => {
      playTone("click");
      if (CREATION.steps && CREATION.steps.length > 0) {
        renderCreationScreen();
      } else {
        state.name = "Wanderer";
        state.stats = { str: 2, int: 2, cha: 2, agi: 2 };
        state.items = [];
        state.flags = {};
        showScreen("game-screen");
        goToNode(STORY.start);
      }
    });

    document.getElementById("btn-begin-journey").addEventListener("click", () => {
      playTone("success");
      showScreen("game-screen");
      goToNode(STORY.start);
    });

    document.getElementById("btn-continue-game").addEventListener("click", () => {
      const saved = loadSavedGame();
      if (!saved) return;
      playTone("click");
      Object.assign(state, saved);
      showScreen("game-screen");
      goToNode(state.pendingNextNode || state.currentNode);
    });

    document.getElementById("btn-toggle-audio").addEventListener("click", (e) => {
      audioEnabled = !audioEnabled;
      e.target.textContent = audioEnabled ? "Sound: On" : "Sound: Off";
      if (audioEnabled) playTone("click");
    });

    const modal = document.getElementById("how-to-play-modal");
    document.getElementById("btn-how-to-play").addEventListener("click", () => {
      modal.classList.remove("hidden");
    });

    document.getElementById("btn-close-modal").addEventListener("click", () => {
      modal.classList.add("hidden");
    });

    modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.add("hidden"); });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.classList.contains("hidden")) {
        modal.classList.add("hidden");
      }
    });

    document.getElementById("btn-play-again").addEventListener("click", () => {
      refreshContinueButton();
      showScreen("start-screen");
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();