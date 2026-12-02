(function () {
  const SCREENS = ["start-screen", "creation-screen", "game-screen", "ending-screen"];

  const state = {
    name: "Wanderer",
    stats: { str: 2, int: 2, cha: 2, agi: 2 },
    items: [],
    flags: {},
    currentNode: STORY.start
  };

  function showScreen(screenId) {
    SCREENS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.toggle("hidden", id !== screenId);
    });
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

  function applyOutcome(outcome) {
    if (outcome.reward && outcome.reward.stats) {
      Object.entries(outcome.reward.stats).forEach(([k, v]) => {
        state.stats[k] = (state.stats[k] || 0) + v;
      });
    }
    if (outcome.reward && outcome.reward.items) {
      outcome.reward.items.forEach((item) => {
        if (!state.items.includes(item)) state.items.push(item);
      });
    }
    if (outcome.setFlag) {
      Object.assign(state.flags, outcome.setFlag);
    }
  }

  function evaluateEnding() {
    for (const rule of ENDING_RULES) {
      if (rule.default) return rule.id;
      if (rule.all) {
        const ok = rule.all.every((cond) => {
          if (cond.stat) return (state.stats[cond.stat] || 0) >= cond.min;
          if (cond.flag) return Boolean(state.flags[cond.flag]);
          if (cond.item) return state.items.includes(cond.item);
          return false;
        });
        if (ok) return rule.id;
      }
    }
    return "end_ashes";
  }

  function goToNode(nodeId) {
    const targetId = nodeId === "__evaluate__" ? evaluateEnding() : nodeId;
    const node = STORY.nodes[targetId];
    if (!node) return;

    state.currentNode = targetId;

    if (node.ending) {
      renderEnding(node);
      return;
    }

    renderHud();
    setFrameImage("scene-image", node.image);
    document.getElementById("scene-title").textContent = node.title;
    document.getElementById("scene-text").textContent = node.text;

    const extraContainer = document.getElementById("scene-extra-text");
    extraContainer.innerHTML = "";
    (node.extraText || []).forEach((entry) => {
      const matched =
        (entry.when.flag && state.flags[entry.when.flag]) ||
        (entry.when.item && state.items.includes(entry.when.item));
      if (matched) {
        const p = document.createElement("p");
        p.textContent = entry.text;
        extraContainer.appendChild(p);
      }
    });

    const resultBox = document.getElementById("result-box");
    const choicesContainer = document.getElementById("choices-container");
    resultBox.classList.add("hidden");
    choicesContainer.classList.remove("hidden");
    choicesContainer.innerHTML = "";

    node.choices.forEach((choice) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn choice-btn";

      const labelSpan = document.createElement("span");
      labelSpan.textContent = choice.label;
      btn.appendChild(labelSpan);

      if (choice.check) {
        const tag = document.createElement("span");
        tag.className = "choice-tag";
        tag.textContent = `[${LABELS.stats[choice.check.stat]} ${choice.check.threshold}]`;
        btn.appendChild(tag);
      }

      btn.addEventListener("click", () => handleChoice(choice));
      choicesContainer.appendChild(btn);
    });
  }

  function handleChoice(choice) {
    if (!choice.check) {
      applyOutcome(choice);
      goToNode(choice.nextNode);
      return;
    }

    const statVal = state.stats[choice.check.stat] || 0;
    const passed = statVal >= choice.check.threshold;
    const branch = passed ? choice.check.success : choice.check.fail;

    applyOutcome(branch);
    renderHud();

    const choicesContainer = document.getElementById("choices-container");
    const resultBox = document.getElementById("result-box");
    const badge = document.getElementById("result-badge");
    const text = document.getElementById("result-text");
    const rewardEl = document.getElementById("result-reward");
    const continueBtn = document.getElementById("btn-result-continue");

    choicesContainer.classList.add("hidden");
    resultBox.classList.remove("hidden", "is-success", "is-fail");
    resultBox.classList.add(passed ? "is-success" : "is-fail");

    const statName = LABELS.stats[choice.check.stat];
    badge.textContent = passed
      ? `Success: ${statName} ${statVal} >= ${choice.check.threshold}`
      : `Failed: ${statName} ${statVal} < ${choice.check.threshold}`;
    text.textContent = branch.text;

    const rewards = [];
    if (branch.reward && branch.reward.stats) {
      Object.entries(branch.reward.stats).forEach(([k, v]) => {
        rewards.push(`+${v} ${LABELS.stats[k]}`);
      });
    }
    if (rewards.length) {
      rewardEl.textContent = rewards.join(" | ");
      rewardEl.classList.remove("hidden");
    } else {
      rewardEl.classList.add("hidden");
    }

    continueBtn.onclick = () => goToNode(branch.nextNode);
  }

  function renderEnding(node) {
    setFrameImage("ending-image", node.image);
    document.getElementById("ending-badge").textContent = node.badge || "Ending";
    document.getElementById("ending-title").textContent = node.title;
    document.getElementById("ending-text").textContent = node.text;
    document.getElementById("summary-reason").textContent = node.summaryReason || "";

    document.getElementById("summary-stats").innerHTML = Object.entries(LABELS.stats)
      .map(([k, label]) => `<li><span>${label}</span><strong>${state.stats[k]}</strong></li>`)
      .join("");

    document.getElementById("summary-items").innerHTML = state.items.length
      ? state.items.map((id) => `<li>${LABELS.items[id] || id}</li>`).join("")
      : "<li>None</li>";

    const activeFlags = Object.keys(state.flags).filter((k) => state.flags[k]);
    document.getElementById("summary-flags").innerHTML = activeFlags.length
      ? activeFlags.map((f) => `<li>${f}</li>`).join("")
      : "<li>No major oaths recorded.</li>";

    showScreen("ending-screen");
  }

  function init() {
    setFrameImage("cover-image", "assets/images/bg_cover.webp");
    setFrameImage("creation-image", "assets/images/ch_create.webp");

    document.getElementById("btn-new-game").addEventListener("click", () => {
      state.stats = { str: 2, int: 2, cha: 2, agi: 2 };
      state.items = [];
      state.flags = {};
      showScreen("game-screen");
      goToNode(STORY.start);
    });

    document.getElementById("btn-how-to-play").addEventListener("click", () => {
      document.getElementById("how-to-play-modal").classList.remove("hidden");
    });

    document.getElementById("btn-close-modal").addEventListener("click", () => {
      document.getElementById("how-to-play-modal").classList.add("hidden");
    });

    document.getElementById("btn-play-again").addEventListener("click", () => {
      showScreen("start-screen");
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();