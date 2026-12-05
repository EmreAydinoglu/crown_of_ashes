const fs = require("fs");
const path = require("path");
const vm = require("vm");

const customArg = process.argv[2];
const targetFile = customArg
  ? path.resolve(process.cwd(), customArg)
  : path.join(__dirname, "story_data.js");

if (!fs.existsSync(targetFile)) {
  console.error(`[ERROR] Story data file not found: ${targetFile}`);
  process.exit(1);
}

const code = fs.readFileSync(targetFile, "utf8");
const sandbox = {};
vm.createContext(sandbox);

try {
  const wrapped = `${code}\n;Object.assign(this, { SCHEMA_VERSION, LABELS, CREATION, STORY, ENDING_RULES });`;
  vm.runInContext(wrapped, sandbox);
} catch (err) {
  console.error(`[ERROR] Syntax or runtime failure in ${path.basename(targetFile)}:`, err.message);
  process.exit(1);
}

const { LABELS, CREATION, STORY, ENDING_RULES } = sandbox;
const errors = [];
const warnings = [];
const rootDir = path.resolve(__dirname, "..");

function getChoiceTransitions(choice) {
  const targets = [];
  if (choice.nextNode) targets.push(choice.nextNode);
  const activeCheck = choice.check || choice.combat;
  if (activeCheck) {
    if (activeCheck.success?.nextNode) targets.push(activeCheck.success.nextNode);
    if (activeCheck.fail?.nextNode) targets.push(activeCheck.fail.nextNode);
  }
  return targets;
}

function getChoiceOutcomes(choice) {
  const outcomes = [choice];
  const activeCheck = choice.check || choice.combat;
  if (activeCheck) {
    if (activeCheck.success) outcomes.push(activeCheck.success);
    if (activeCheck.fail) outcomes.push(activeCheck.fail);
  }
  return outcomes;
}

// 1. Tüm nextNode hedeflerinin varlığı (__evaluate__ dahil)
function checkNodeTargets() {
  if (!STORY || !STORY.nodes || !STORY.nodes[STORY.start]) {
    errors.push(`STORY.start ("${STORY?.start}") does not exist in STORY.nodes.`);
    return;
  }

  Object.entries(STORY.nodes).forEach(([nodeId, node]) => {
    if (node.ending) return;
    if (!Array.isArray(node.choices) || node.choices.length === 0) {
      errors.push(`Non-ending node "${nodeId}" has no choices.`);
      return;
    }

    node.choices.forEach((choice, idx) => {
      const targets = getChoiceTransitions(choice);
      if (targets.length === 0) {
        errors.push(`Node "${nodeId}" choice #${idx + 1} ("${choice.label}") has no nextNode.`);
      }
      targets.forEach((target) => {
        if (target !== "__evaluate__" && !STORY.nodes[target]) {
          errors.push(`Node "${nodeId}" choice "${choice.label}" points to missing node "${target}".`);
        }
      });
    });
  });
}

// 2. Başlangıçtan tüm düğümlere BFS ile erişilebilirlik
function checkBfsReachability() {
  if (!STORY?.nodes?.[STORY.start]) return;

  const visited = new Set([STORY.start]);
  const queue = [STORY.start];
  const endingIds = Object.entries(STORY.nodes)
    .filter(([, n]) => n.ending)
    .map(([id]) => id);

  while (queue.length > 0) {
    const currentId = queue.shift();
    const node = STORY.nodes[currentId];
    if (!node || node.ending) continue;

    (node.choices || []).forEach((choice) => {
      getChoiceTransitions(choice).forEach((target) => {
        if (target === "__evaluate__") {
          endingIds.forEach((eid) => {
            if (!visited.has(eid)) {
              visited.add(eid);
              queue.push(eid);
            }
          });
        } else if (STORY.nodes[target] && !visited.has(target)) {
          visited.add(target);
          queue.push(target);
        }
      });
    });
  }

  Object.keys(STORY.nodes).forEach((nodeId) => {
    if (!visited.has(nodeId)) {
      errors.push(`Unreachable node detected via BFS: "${nodeId}".`);
    }
  });
}

// 3. Her sahnede en az 1 kilitlenmeyen (koşulsuz) seçenek
function checkUnconditionalChoices() {
  Object.entries(STORY.nodes || {}).forEach(([nodeId, node]) => {
    if (node.ending) return;
    const hasOpenChoice = (node.choices || []).some((c) => !c.requires);
    if (!hasOpenChoice) {
      errors.push(`Node "${nodeId}" has no unconditional choice (soft-lock risk).`);
    }
  });
}

// 4. Stat eşiklerinin ulaşılabilirlik sınırları içinde olması
function checkThresholds() {
  const validStats = new Set(Object.keys(LABELS?.stats || { str: 1, int: 1, cha: 1, agi: 1 }));
  const maxReasonableStat = 10;

  Object.entries(STORY.nodes || {}).forEach(([nodeId, node]) => {
    (node.choices || []).forEach((choice) => {
      if (choice.requires?.stat) {
        const { stat, min } = choice.requires;
        if (!validStats.has(stat)) {
          errors.push(`Node "${nodeId}" requires unknown stat "${stat}".`);
        }
        if (typeof min !== "number" || min < 1 || min > maxReasonableStat) {
          errors.push(`Node "${nodeId}" has out-of-range requirement ${stat} >= ${min}.`);
        }
      }

      const activeCheck = choice.check || choice.combat;
      if (activeCheck) {
        const { stat, threshold } = activeCheck;
        if (!validStats.has(stat)) {
          errors.push(`Node "${nodeId}" check uses unknown stat "${stat}".`);
        }
        if (typeof threshold !== "number" || threshold < 1 || threshold > maxReasonableStat) {
          errors.push(`Node "${nodeId}" has out-of-range threshold ${stat} ${threshold}.`);
        }
      }
    });
  });
}

// 5. Tüm bayrakların tutarlı tanımlanması ve LABELS.flags karşılığı
function checkAllowedFlags() {
  const declaredFlags = new Set(Object.keys(LABELS?.flags || {}));
  const usedFlags = new Set();

  (CREATION?.steps || []).forEach((step) => {
    (step.options || []).forEach((opt) => {
      if (opt.setFlag) Object.keys(opt.setFlag).forEach((f) => usedFlags.add(f));
    });
  });

  Object.values(STORY.nodes || {}).forEach((node) => {
    (node.extraText || []).forEach((entry) => {
      if (entry.when?.flag) usedFlags.add(entry.when.flag);
    });
    (node.choices || []).forEach((choice) => {
      if (choice.requires?.flag) usedFlags.add(choice.requires.flag);
      getChoiceOutcomes(choice).forEach((out) => {
        if (out.setFlag) Object.keys(out.setFlag).forEach((f) => usedFlags.add(f));
      });
    });
  });

  function collectRuleFlags(cond) {
    if (!cond) return;
    if (cond.flag) usedFlags.add(cond.flag);
    if (cond.any) cond.any.forEach(collectRuleFlags);
    if (cond.all) cond.all.forEach(collectRuleFlags);
  }
  (ENDING_RULES || []).forEach(collectRuleFlags);

  usedFlags.forEach((flag) => {
    if (!declaredFlags.has(flag)) {
      errors.push(`Flag "${flag}" is used in logic/story but missing from LABELS.flags.`);
    }
  });
}

// 6. Atanan bayrakların okunması (ölü bayrak kontrolü)
function checkNarrativeFlagReaders() {
  const writtenFlags = new Set();
  const readFlags = new Set();

  (CREATION?.steps || []).forEach((step) => {
    (step.options || []).forEach((opt) => {
      if (opt.setFlag) Object.keys(opt.setFlag).forEach((f) => writtenFlags.add(f));
    });
  });

  Object.values(STORY.nodes || {}).forEach((node) => {
    (node.extraText || []).forEach((entry) => {
      if (entry.when?.flag) readFlags.add(entry.when.flag);
    });
    (node.choices || []).forEach((choice) => {
      if (choice.requires?.flag) readFlags.add(choice.requires.flag);
      getChoiceOutcomes(choice).forEach((out) => {
        if (out.setFlag) Object.keys(out.setFlag).forEach((f) => writtenFlags.add(f));
      });
    });
  });

  function collectReadRuleFlags(cond) {
    if (!cond) return;
    if (cond.flag) readFlags.add(cond.flag);
    if (cond.any) cond.any.forEach(collectReadRuleFlags);
    if (cond.all) cond.all.forEach(collectReadRuleFlags);
  }
  (ENDING_RULES || []).forEach(collectReadRuleFlags);

  writtenFlags.forEach((flag) => {
    if (!readFlags.has(flag)) {
      errors.push(`Dead flag "${flag}" is set during play but never read anywhere.`);
    }
  });
}

// 7. Tüm eşyaların tanımı, kullanımı ve consumeItem güvenliği
function checkItemsUsage() {
  const declaredItems = new Set(Object.keys(LABELS?.items || {}));
  const grantedItems = new Set();
  const referencedItems = new Set();
  const consumedItems = new Set();
  const endingRuleItems = new Set();

  (CREATION?.steps || []).forEach((step) => {
    (step.options || []).forEach((opt) => {
      (opt.items || []).forEach((item) => {
        grantedItems.add(item);
        referencedItems.add(item);
      });
    });
  });

  Object.values(STORY.nodes || {}).forEach((node) => {
    (node.extraText || []).forEach((entry) => {
      if (entry.when?.item) referencedItems.add(entry.when.item);
    });
    (node.choices || []).forEach((choice) => {
      if (choice.requires?.item) referencedItems.add(choice.requires.item);
      const activeCheck = choice.check || choice.combat;
      if (activeCheck?.bonusItem) referencedItems.add(activeCheck.bonusItem);
      getChoiceOutcomes(choice).forEach((out) => {
        if (out.consumeItem) {
          referencedItems.add(out.consumeItem);
          consumedItems.add(out.consumeItem);
        }
        (out.reward?.items || []).forEach((item) => {
          grantedItems.add(item);
          referencedItems.add(item);
        });
      });
    });
  });

  function collectRuleItems(cond) {
    if (!cond) return;
    if (cond.item) {
      referencedItems.add(cond.item);
      endingRuleItems.add(cond.item);
    }
    if (cond.any) cond.any.forEach(collectRuleItems);
    if (cond.all) cond.all.forEach(collectRuleItems);
  }
  (ENDING_RULES || []).forEach(collectRuleItems);

  referencedItems.forEach((item) => {
    if (!declaredItems.has(item)) {
      errors.push(`Item "${item}" is referenced in story/rules but missing from LABELS.items.`);
    }
    if (!grantedItems.has(item)) {
      errors.push(`Item "${item}" is required or checked but never granted to the player.`);
    }
  });

  consumedItems.forEach((item) => {
    if (endingRuleItems.has(item)) {
      errors.push(`Protected item "${item}" is referenced in ENDING_RULES and must never be consumed.`);
    }
  });
}

// 8. Final kurallarının geçerliliği ve default kuralının en sonda olması
function checkEndingRules() {
  if (!Array.isArray(ENDING_RULES) || ENDING_RULES.length === 0) {
    errors.push("ENDING_RULES must be a non-empty array.");
    return;
  }

  ENDING_RULES.forEach((rule, idx) => {
    if (!rule.id || !STORY.nodes[rule.id] || !STORY.nodes[rule.id].ending) {
      errors.push(`ENDING_RULES[${idx}] references invalid or non-ending node "${rule.id}".`);
    }
    if (rule.default && idx !== ENDING_RULES.length - 1) {
      errors.push(`Default ending rule ("${rule.id}") must be the last entry in ENDING_RULES.`);
    }
  });

  if (!ENDING_RULES[ENDING_RULES.length - 1].default) {
    errors.push("Last entry in ENDING_RULES must have `default: true` as a fallback.");
  }
}

// 9. Her finalde endingId, badge, summaryReason, text ve (secret: true değilse) hint bulunması
function checkEndingSummaries() {
  Object.entries(STORY.nodes || {}).forEach(([nodeId, node]) => {
    if (!node.ending) return;
    const effectiveId = node.endingId || nodeId;
    if (!effectiveId) errors.push(`Ending node "${nodeId}" is missing endingId.`);
    if (node.secret !== undefined && typeof node.secret !== "boolean") {
      errors.push(`Ending node "${nodeId}" has invalid "secret" flag (must be boolean).`);
    }
    if (!node.badge || typeof node.badge !== "string") {
      errors.push(`Ending node "${nodeId}" is missing a valid "badge".`);
    }
    if (!node.summaryReason || typeof node.summaryReason !== "string") {
      errors.push(`Ending node "${nodeId}" is missing "summaryReason".`);
    }
    if (!node.text || typeof node.text !== "string") {
      errors.push(`Ending node "${nodeId}" is missing "text".`);
    }
    if (!node.secret && (!node.hint || typeof node.hint !== "string" || !node.hint.trim())) {
      errors.push(`Ending node "${nodeId}" is missing a valid "hint" for the Endings Codex.`);
    }
  });
}

// 10. Faz 3 Veri Sözleşmesi: prologue, prologueTitle, act, resultText ve placeholder kontrolü
function checkPhase3Contract() {
  if (!STORY.prologueTitle || typeof STORY.prologueTitle !== "string" || !STORY.prologueTitle.trim()) {
    errors.push("STORY.prologueTitle is missing or empty.");
  }
  if (!STORY.prologue || typeof STORY.prologue !== "string" || !STORY.prologue.trim()) {
    errors.push("STORY.prologue is missing or empty.");
  }

  const allStrings = [];
  if (typeof STORY.prologueTitle === "string") allStrings.push({ loc: "STORY.prologueTitle", text: STORY.prologueTitle });
  if (typeof STORY.prologue === "string") allStrings.push({ loc: "STORY.prologue", text: STORY.prologue });

  Object.entries(STORY.nodes || {}).forEach(([nodeId, node]) => {
    if (typeof node.title === "string") allStrings.push({ loc: `${nodeId}.title`, text: node.title });
    if (typeof node.text === "string") allStrings.push({ loc: `${nodeId}.text`, text: node.text });
    if (typeof node.hint === "string") allStrings.push({ loc: `${nodeId}.hint`, text: node.hint });
    if (typeof node.summaryReason === "string") {
      allStrings.push({ loc: `${nodeId}.summaryReason`, text: node.summaryReason });
    }

    (node.extraText || []).forEach((entry, idx) => {
      if (typeof entry.text === "string") {
        allStrings.push({ loc: `${nodeId}.extraText[${idx}]`, text: entry.text });
      }
    });

    if (node.ending) return;

    if (!node.act || typeof node.act !== "string" || !node.act.trim()) {
      errors.push(`Non-ending node "${nodeId}" is missing required "act" label.`);
    }

    (node.choices || []).forEach((choice, idx) => {
      if (typeof choice.label === "string") {
        allStrings.push({ loc: `${nodeId}.choices[${idx}].label`, text: choice.label });
      }
      const activeCheck = choice.check || choice.combat;
      if (!activeCheck) {
        if (!choice.resultText || typeof choice.resultText !== "string" || !choice.resultText.trim()) {
          errors.push(`Uncontrolled choice "${choice.label}" in node "${nodeId}" is missing required "resultText".`);
        } else {
          allStrings.push({ loc: `${nodeId}.choices[${idx}].resultText`, text: choice.resultText });
        }
      } else {
        if (typeof activeCheck.success?.text === "string") {
          allStrings.push({ loc: `${nodeId}.choices[${idx}].success.text`, text: activeCheck.success.text });
        }
        if (typeof activeCheck.fail?.text === "string") {
          allStrings.push({ loc: `${nodeId}.choices[${idx}].fail.text`, text: activeCheck.fail.text });
        }
      }
    });
  });

  allStrings.forEach(({ loc, text }) => {
    const strippedValid = text.replace(/\{name\}/g, "");
    if (strippedValid.includes("{") || strippedValid.includes("}")) {
      errors.push(`Invalid or unclosed placeholder brace in ${loc} (only "{name}" is allowed).`);
    }
  });
}

// 11. assets/images/ altındaki tüm referans dosyalarının diskte varlığı
function checkAssetPaths() {
  const imagePaths = new Set([
    "assets/images/bg_cover.webp",
    "assets/images/ch_create.webp"
  ]);

  Object.values(STORY.nodes || {}).forEach((node) => {
    if (node.image) imagePaths.add(node.image);
  });

  imagePaths.forEach((relPath) => {
    const fullPath = path.join(rootDir, relPath);
    if (!fs.existsSync(fullPath)) {
      warnings.push(`Missing asset file on disk (owned by dev-b): ${relPath}`);
    }
  });
}

checkNodeTargets();
checkBfsReachability();
checkUnconditionalChoices();
checkThresholds();
checkAllowedFlags();
checkNarrativeFlagReaders();
checkItemsUsage();
checkEndingRules();
checkEndingSummaries();
checkPhase3Contract();
checkAssetPaths();

if (warnings.length > 0) {
  warnings.forEach((w) => console.warn(`[WARN] ${w}`));
}

if (errors.length > 0) {
  errors.forEach((e) => console.error(`[FAIL] ${e}`));
  process.exit(1);
}

console.log(`[OK] ${path.basename(targetFile)} passed all validation checks.`);