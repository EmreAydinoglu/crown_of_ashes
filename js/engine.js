(function () {
  const SCREENS = ["start-screen", "creation-screen", "prologue-screen", "game-screen", "ending-screen"];
  const STORAGE_KEY = "crown_of_ashes_save_v1";
  const ENDINGS_CODEX_KEY = "crown_of_ashes_endings_v1";

  let audioCtx = null;
  let audioEnabled = false;
  let activeScreen = "start-screen";

  function createDefaultState() {
    return {
      name: "",
      creationAnswers: {},
      stats: { str: 2, int: 2, cha: 2, agi: 2 },
      items: [],
      flags: {},
      history: [],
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

      const defaults = createDefaultState();
      return {
        ...defaults,
        ...parsed,
        creationAnswers:
          parsed.creationAnswers && typeof parsed.creationAnswers === "object" ? parsed.creationAnswers : {},
        stats: { ...defaults.stats, ...(parsed.stats || {}) },
        items: Array.isArray(parsed.items) ? parsed.items : [],
        flags: parsed.flags && typeof parsed.flags === "object" ? parsed.flags : {},
        history: Array.isArray(parsed.history) ? parsed.history : []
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

  function refreshCodexButtons() {
    const total = getEndingIds().length || 5;
    const count = loadUnlockedEndings().length;
    const label = `Endings Codex (${count} / ${total})`;
    const startBtn = document.getElementById("btn-open-codex-start");
    const endBtn = document.getElementById("btn-open-codex-ending");
    if (startBtn) startBtn.textContent = label;
    if (endBtn) endBtn.textContent = label;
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

  /* ---------------- 16-BIT WEB AUDIO ARPEGGIOS ---------------- */
  function playTone(type) {
    if (!audioEnabled) return;
    try {
      if (!audioCtx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AudioContext();
      }
      if (audioCtx.state === "suspended") audioCtx.resume();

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
        }
      };

      const seq = sequences[type] || sequences.click;
      let cursor = audioCtx.currentTime;

      seq.notes.forEach((step) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = seq.wave;
        osc.frequency.setValueAtTime(step.freq, cursor);

        gain.gain.setValueAtTime(seq.vol, cursor);
        gain.gain.exponentialRampToValueAtTime(0.001, cursor + step.dur);

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(cursor);
        osc.stop(cursor + step.dur + 0.01);
        cursor += step.dur * 0.92;
      });
    } catch (e) {}
  }

  /* ---------------- UI & NAVIGATION ---------------- */
  function showScreen(screenId) {
    activeScreen = screenId;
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

  function triggerSceneFade() {
    const contentEl = document.getElementById("scene-content");
    const mediaEl = document.getElementById("scene-media-frame");
    [contentEl, mediaEl].forEach((el) => {
      if (!el) return;
      el.classList.remove("scene-fade-in");
      void el.offsetWidth;
      el.classList.add("scene-fade-in");
    });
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

  /* ---------------- PROLOGUE SCREEN ---------------- */
  function showPrologueScreen() {
    const titleEl = document.getElementById("prologue-title");
    const textEl = document.getElementById("prologue-text");
    titleEl.textContent = interpolateText(STORY.prologueTitle || "The Broken Realm");
    textEl.textContent = interpolateText(STORY.prologue || "");
    showScreen("prologue-screen");
  }

  /* ---------------- GAMEPLAY ENGINE ---------------- */
  function interpolateText(rawText) {
    if (!rawText) return "";
    return rawText.replace(/\{name\}/g, state.name || "Wanderer");
  }

  function renderHud(highlights = {}) {
    const changedStats = new Set(highlights.stats || []);
    const addedItems = new Set(highlights.items || []);

    const statsEl = document.getElementById("hud-stats");
    statsEl.innerHTML = "";
    Object.entries(LABELS.stats).forEach(([key, label]) => {
      const pill = document.createElement("span");
      pill.className = `stat-pill${changedStats.has(key) ? " hud-flash" : ""}`;
      pill.textContent = `${label}: `;
      const val = document.createElement("strong");
      val.textContent = String(state.stats[key]);
      pill.appendChild(val);
      statsEl.appendChild(pill);
    });

    const itemsEl = document.getElementById("hud-items");
    itemsEl.innerHTML = "";
    state.items.forEach((itemId) => {
      const pill = document.createElement("span");
      pill.className = `item-pill${addedItems.has(itemId) ? " hud-flash" : ""}`;
      pill.textContent = LABELS.items[itemId] || itemId;
      itemsEl.appendChild(pill);
    });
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

  function goToNode(nodeId) {
    const targetId = nodeId === "__evaluate__" ? evaluateEnding() : nodeId;
    const node = STORY.nodes[targetId];
    if (!node) return;

    state.currentNode = targetId;
    state.pendingNextNode = null;
    saveGame();

    if (node.ending) {
      recordUnlockedEnding(node.endingId || targetId);
      clearSave();
      renderEnding(node);
      return;
    }

    renderHud();
    triggerSceneFade();
    setFrameImage("scene-image", node.image);

    const actEl = document.getElementById("scene-act");
    if (node.act) {
      actEl.textContent = node.act;
      actEl.classList.remove("hidden");
    } else {
      actEl.textContent = "";
      actEl.classList.add("hidden");
    }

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
          tag.textContent = `[${LABELS.stats[choice.check.stat]} ${choice.check.threshold}${bonusText}]`;
          tagsWrap.appendChild(tag);
        } else if (choice.combat) {
          const hasBonus = choice.combat.bonusItem && state.items.includes(choice.combat.bonusItem);
          const bonusText = hasBonus ? " (+1 Gear)" : "";
          const tag = document.createElement("span");
          tag.className = "choice-tag combat-tag";
          tag.textContent = `[Combat · ${LABELS.stats[choice.combat.stat]} ${choice.combat.threshold}${bonusText}]`;
          tagsWrap.appendChild(tag);
        }
      }

      if (tagsWrap.childNodes.length > 0) {
        btn.appendChild(tagsWrap);
      }

      btn.addEventListener("click", () => handleChoice(choice));
      choicesContainer.appendChild(btn);
    });
  }

  function showResultCard({ variant, badgeText, bodyText, outcomeBranch, changes, nextNode }) {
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

  function recordHistoryEntry(choice, outcomeType) {
    const currentNodeObj = STORY.nodes[state.currentNode];
    state.history.push({
      nodeId: state.currentNode,
      sceneTitle: interpolateText(currentNodeObj?.title || state.currentNode),
      choiceLabel: interpolateText(choice.label),
      outcome: outcomeType
    });
  }

  function handleChoice(choice) {
    const activeCheck = choice.check || choice.combat;

    if (!activeCheck) {
      recordHistoryEntry(choice, "neutral");
      const changes = applyOutcome(choice, null);
      renderHud(changes);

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

    recordHistoryEntry(choice, passed ? "success" : "fail");
    const changes = applyOutcome(branch, choice);
    renderHud(changes);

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

  function renderEnding(node) {
    playTone("ending");
    setFrameImage("ending-image", node.image);
    document.getElementById("ending-badge").textContent = node.badge || "Ending";
    document.getElementById("ending-title").textContent = interpolateText(node.title);
    document.getElementById("ending-text").textContent = interpolateText(node.text);
    document.getElementById("summary-reason").textContent = interpolateText(node.summaryReason || "");

    const summaryStatsEl = document.getElementById("summary-stats");
    summaryStatsEl.innerHTML = "";
    Object.entries(LABELS.stats).forEach(([k, label]) => {
      const li = document.createElement("li");
      const nameSpan = document.createElement("span");
      nameSpan.textContent = label;
      const valStrong = document.createElement("strong");
      valStrong.textContent = String(state.stats[k]);
      li.appendChild(nameSpan);
      li.appendChild(valStrong);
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

    refreshCodexButtons();
    showScreen("ending-screen");
  }

  /* ---------------- MODALS: CHRONICLE & ENDINGS CODEX ---------------- */
  function openChronicleModal() {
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

      const header = document.createElement("div");
      header.className = "codex-card-header";

      const badge = document.createElement("span");
      badge.className = "codex-badge";
      badge.textContent = isUnlocked ? node.badge || "Unlocked" : "???";
      header.appendChild(badge);

      const title = document.createElement("h4");
      title.className = "codex-title";
      title.textContent = isUnlocked ? interpolateText(node.title) : "Locked Ending";

      const desc = document.createElement("p");
      desc.className = "codex-desc";
      desc.textContent = isUnlocked
        ? interpolateText(node.summaryReason || "")
        : node.hint || "Walk another path to uncover this fate.";

      card.appendChild(header);
      card.appendChild(title);
      card.appendChild(desc);
      listEl.appendChild(card);
    });

    document.getElementById("codex-modal").classList.remove("hidden");
  }

  function closeAllModals() {
    ["how-to-play-modal", "chronicle-modal", "codex-modal", "menu-confirm-modal"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.add("hidden");
    });
  }

  function isAnyModalOpen() {
    return ["how-to-play-modal", "chronicle-modal", "codex-modal", "menu-confirm-modal"].some((id) => {
      const el = document.getElementById(id);
      return el && !el.classList.contains("hidden");
    });
  }

  /* ---------------- INITIALIZATION ---------------- */
  function init() {
    if (!hasStorage) {
      document.getElementById("storage-warning").classList.remove("hidden");
    }

    setFrameImage("cover-image", "assets/images/bg_cover.webp");
    setFrameImage("creation-image", "assets/images/ch_create.webp");
    refreshContinueButton();
    refreshCodexButtons();

    document.getElementById("player-name-input").addEventListener("input", updateCreationPreview);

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
          goToNode(STORY.start);
        }
      }
    });

    document.getElementById("btn-begin-journey").addEventListener("click", () => {
      playTone("success");
      state.history = [];
      state.currentNode = STORY.start;
      state.pendingNextNode = null;
      if (STORY.prologue) {
        showPrologueScreen();
      } else {
        showScreen("game-screen");
        goToNode(STORY.start);
      }
    });

    document.getElementById("btn-take-road").addEventListener("click", () => {
      playTone("click");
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

    const toggleAudioBtn = document.getElementById("btn-toggle-audio");
    function toggleAudio() {
      audioEnabled = !audioEnabled;
      toggleAudioBtn.textContent = audioEnabled ? "Sound: On [M]" : "Sound: Off [M]";
      if (audioEnabled) playTone("click");
    }
    toggleAudioBtn.addEventListener("click", toggleAudio);

    // Modals wiring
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
      openChronicleModal();
    });
    document.getElementById("btn-close-chronicle").addEventListener("click", () =>
      chronicleModal.classList.add("hidden")
    );
    chronicleModal.addEventListener("click", (e) => {
      if (e.target === chronicleModal) chronicleModal.classList.add("hidden");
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

    const menuModal = document.getElementById("menu-confirm-modal");
    document.getElementById("btn-open-menu").addEventListener("click", () => {
      playTone("click");
      menuModal.classList.remove("hidden");
    });
    document.getElementById("btn-menu-cancel").addEventListener("click", () => menuModal.classList.add("hidden"));
    menuModal.addEventListener("click", (e) => {
      if (e.target === menuModal) menuModal.classList.add("hidden");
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
      const isTyping = tag === "INPUT" || tag === "TEXTAREA";

      if (e.key === "Escape" && isAnyModalOpen()) {
        e.preventDefault();
        closeAllModals();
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
        openChronicleModal();
        return;
      }

      if ((e.key === "Enter" || e.key === " ") && tag !== "BUTTON") {
        if (activeScreen === "prologue-screen") {
          e.preventDefault();
          document.getElementById("btn-take-road").click();
          return;
        }
        if (activeScreen === "game-screen") {
          const resultBox = document.getElementById("result-box");
          if (resultBox && !resultBox.classList.contains("hidden")) {
            e.preventDefault();
            document.getElementById("btn-result-continue").click();
            return;
          }
        }
      }

      if (["1", "2", "3", "4"].includes(e.key) && activeScreen === "game-screen") {
        const choicesContainer = document.getElementById("choices-container");
        if (choicesContainer && !choicesContainer.classList.contains("hidden")) {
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