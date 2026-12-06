const fs = require("fs");
const path = require("path");
const vm = require("vm");

const storyPath = path.join(__dirname, "..", "js", "story_data.js");
const code =
  fs.readFileSync(storyPath, "utf8") +
  "\n;globalThis.__EXPORT__ = { SCHEMA_VERSION, LABELS, CREATION, STORY, ENDING_RULES };";

const sandbox = {};
vm.runInNewContext(code, sandbox);

const { LABELS, CREATION, STORY, ENDING_RULES } = sandbox.__EXPORT__;

let failures = 0;

function assert(condition, message) {
  if (!condition) {
    console.error(`[FAIL] ${message}`);
    failures++;
  }
}

// --------------------------------------------------
// 1. Veri Sözleşmesi Kontrolleri
// --------------------------------------------------
assert(
  typeof STORY.prologueTitle === "string" && STORY.prologueTitle.trim().length > 0,
  "STORY.prologueTitle must be a non-empty string."
);
assert(
  typeof STORY.prologue === "string" && STORY.prologue.trim().length > 0,
  "STORY.prologue must be a non-empty string."
);

const endingRuleItems = new Set();
function collectRuleItems(rule) {
  if (!rule) return;
  if (rule.item) endingRuleItems.add(rule.item);
  if (Array.isArray(rule.all)) rule.all.forEach(collectRuleItems);
  if (Array.isArray(rule.any)) rule.any.forEach(collectRuleItems);
}
ENDING_RULES.forEach(collectRuleItems);

function checkPlaceholders(text, context) {
  if (typeof text !== "string") return;
  const cleaned = text.replace(/\{name\}/g, "");
  assert(
    !/[{}]/.test(cleaned),
    `Invalid or unclosed placeholder in ${context}: "${text}"`
  );
}

checkPlaceholders(STORY.prologue, "STORY.prologue");

for (const [nodeId, node] of Object.entries(STORY.nodes)) {
  checkPlaceholders(node.text, `${nodeId}.text`);
  if (Array.isArray(node.extraText)) {
    node.extraText.forEach((et, idx) =>
      checkPlaceholders(et.text, `${nodeId}.extraText[${idx}]`)
    );
  }

  if (node.ending) {
    if (node.secret !== undefined) {
      assert(
        typeof node.secret === "boolean",
        `Ending "${nodeId}" has invalid secret flag (must be boolean).`
      );
    }
    if (!node.secret) {
      assert(
        typeof node.hint === "string" && node.hint.trim().length > 0,
        `Ending "${nodeId}" must have a non-empty hint.`
      );
    }
    continue;
  }

  assert(
    typeof node.act === "string" && node.act.trim().length > 0,
    `Scene "${nodeId}" must have a non-empty act label.`
  );

  for (const choice of node.choices || []) {
    const activeCheck = choice.combat || choice.check;
    if (!activeCheck) {
      assert(
        typeof choice.resultText === "string" && choice.resultText.trim().length > 0,
        `Unchecked choice "${choice.id}" in "${nodeId}" must define a non-empty resultText.`
      );
      checkPlaceholders(choice.resultText, `${choice.id}.resultText`);
    } else {
      checkPlaceholders(activeCheck.success.text, `${choice.id}.success.text`);
      checkPlaceholders(activeCheck.fail.text, `${choice.id}.fail.text`);
    }

    const consumeTargets = [
      choice.consumeItem,
      activeCheck?.success?.consumeItem,
      activeCheck?.fail?.consumeItem
    ].filter(Boolean);

    for (const itemId of consumeTargets) {
      assert(
        Boolean(LABELS.items[itemId]),
        `consumeItem "${itemId}" in "${choice.id}" is not defined in LABELS.items.`
      );
      assert(
        !endingRuleItems.has(itemId),
        `consumeItem "${itemId}" in "${choice.id}" is required by ENDING_RULES and must not be consumed.`
      );
    }
  }
}

// --------------------------------------------------
// 2. Motor Simülasyonu Yardımcıları
// --------------------------------------------------
function createCharacter(optionIds) {
  const stats = {
    str: CREATION.baseStat,
    int: CREATION.baseStat,
    cha: CREATION.baseStat,
    agi: CREATION.baseStat
  };
  const items = [];
  const flags = {};

  CREATION.steps.forEach((step, idx) => {
    const opt = step.options.find((o) => o.id === optionIds[idx]);
    assert(Boolean(opt), `Creation option "${optionIds[idx]}" not found in step "${step.id}".`);
    for (const [k, v] of Object.entries(opt.stats || {})) {
      stats[k] = Math.min(CREATION.maxStartStat, stats[k] + v);
    }
    for (const item of opt.items || []) {
      if (!items.includes(item)) items.push(item);
    }
    Object.assign(flags, opt.setFlag || {});
  });

  return { stats, items, flags };
}

function meetsRequires(requires, state) {
  if (!requires) return true;
  if (requires.item && !state.items.includes(requires.item)) return false;
  if (requires.flag && !state.flags[requires.flag]) return false;
  if (requires.stat && (state.stats[requires.stat] || 0) < requires.min) return false;
  return true;
}

function applyOutcome(outcome, rootChoice, state) {
  const sources = [];
  if (rootChoice && rootChoice !== outcome) sources.push(rootChoice);
  if (outcome) sources.push(outcome);

  for (const src of sources) {
    if (src.reward?.stats) {
      for (const [k, v] of Object.entries(src.reward.stats)) {
        state.stats[k] = Math.max(0, (state.stats[k] || 0) + v);
      }
    }
    if (src.reward?.items) {
      for (const item of src.reward.items) {
        if (!state.items.includes(item)) state.items.push(item);
      }
    }
    if (src.setFlag) {
      Object.assign(state.flags, src.setFlag);
    }
    if (src.consumeItem) {
      const idx = state.items.indexOf(src.consumeItem);
      if (idx !== -1) state.items.splice(idx, 1);
    }
  }
}

function matchCondition(cond, state) {
  if (cond.stat) return (state.stats[cond.stat] || 0) >= cond.min;
  if (cond.flag) return Boolean(state.flags[cond.flag]);
  if (cond.item) return state.items.includes(cond.item);
  if (cond.any) return cond.any.some((c) => matchCondition(c, state));
  if (cond.all) return cond.all.every((c) => matchCondition(c, state));
  return false;
}

function matchesEndingRule(rule, state) {
  if (rule.all) return rule.all.every((c) => matchCondition(c, state));
  if (rule.any) return rule.any.some((c) => matchCondition(c, state));
  if (rule.twoStats) {
    return Object.values(state.stats).filter((v) => v >= rule.twoStats.min).length >= 2;
  }
  return false;
}

function evaluateEnding(state) {
  for (const rule of ENDING_RULES) {
    if (!rule.default && STORY.nodes[rule.id]?.secret && matchesEndingRule(rule, state)) {
      return rule.id;
    }
  }
  if (state.preferredEnding) {
    const prefRule = ENDING_RULES.find((r) => r.id === state.preferredEnding && !r.default);
    if (prefRule && matchesEndingRule(prefRule, state)) return prefRule.id;
  }
  for (const rule of ENDING_RULES) {
    if (rule.default) return rule.id;
    if (matchesEndingRule(rule, state)) return rule.id;
  }
  return "end_ashes";
}

function runRoute(route) {
  const state = createCharacter(route.creation);
  let currentNodeId = STORY.start;

  for (const choiceId of route.choices) {
    const node = STORY.nodes[currentNodeId];
    assert(Boolean(node), `[${route.name}] Unknown node "${currentNodeId}".`);
    const choice = (node.choices || []).find((c) => c.id === choiceId);
    assert(Boolean(choice), `[${route.name}] Choice "${choiceId}" not found in "${currentNodeId}".`);
    assert(
      meetsRequires(choice.requires, state),
      `[${route.name}] Requirements not met for choice "${choiceId}" in "${currentNodeId}".`
    );

    const activeCheck = choice.combat || choice.check;
    if (activeCheck) {
      const bonus = activeCheck.bonusItem && state.items.includes(activeCheck.bonusItem) ? 1 : 0;
      const total = (state.stats[activeCheck.stat] || 0) + bonus;
      const branch = total >= activeCheck.threshold ? activeCheck.success : activeCheck.fail;
      applyOutcome(branch, choice, state);
      currentNodeId = branch.nextNode;
    } else {
      applyOutcome(choice, null, state);
      currentNodeId = choice.nextNode;
    }

    if (choice.preferEnding) {
      state.preferredEnding = choice.preferEnding;
    }

    if (currentNodeId === "__evaluate__") {
      currentNodeId = evaluateEnding(state);
    }
  }

  assert(
    currentNodeId === route.expectedEnding,
    `[${route.name}] Expected "${route.expectedEnding}", got "${currentNodeId}" (stats=${JSON.stringify(state.stats)}, items=${JSON.stringify(state.items)}, flags=${JSON.stringify(Object.keys(state.flags))})`
  );

  if (route.verify) {
    route.verify(state);
  }

  console.log(
    `[PASS] ${route.name} -> ${currentNodeId} | stats=${JSON.stringify(state.stats)} | items=[${state.items.join(", ")}]`
  );
}

// --------------------------------------------------
// 3. 16 Uçtan Uca Rota (8 Perde · 13/13 Final · 2 Prizmatik Gizli Final)
// --------------------------------------------------
const ROUTES = [
  {
    name: "1. Shadow Ending (INT + treason_proof + postern_open + bailey_pacified)",
    creation: ["merchant", "abbey", "brother"],
    choices: [
      "s1_01_a", "s1_02_b", "s1_03_b", "s1_04_a",
      "s2_a1_a", "s2_a2_a", "s2_a3_b",
      "s3_a1_a", "s3_a2_d", "s3_a3_march",
      "s4_01_kael", "s4_02a_shortcut", "s4_03a_seeker", "s4_04_march",
      "s5_01_c", "s5_02_proof", "s5_03_token", "s5_04_oath", "s5_05_a",
      "s6_01_c", "s6_02_kael", "s6_03_int", "s6_04_charter", "s6_05_rally",
      "s7_01_kael", "s7_02_postern", "s7_03_adv", "s7_04_press", "s7_05_int",
      "s8_01_law", "s8_02_exile", "s8_03_proof"
    ],
    expectedEnding: "end_shadow",
    verify: (state) => {
      assert(!state.items.includes("gold_pouch"), "gold_pouch should be consumed after s1_03_b.");
      assert(state.items.includes("secret_letter"), "secret_letter should be awarded in s2_a3_b.");
      assert(state.items.includes("abbey_charter"), "abbey_charter should be awarded in s4_03a_seeker.");
      assert(Boolean(state.flags.steward_saved), "steward_saved should be set in s6_02_kael.");
      assert(Boolean(state.flags.postern_open), "postern_open should be set in s7_01_kael.");
      assert(Boolean(state.flags.bailey_pacified), "bailey_pacified should be set in s7_05_int.");
    }
  },
  {
    name: "2. Lord Ending via Family Seal (border riders + merc breach + harbor intel)",
    creation: ["lord", "guard", "banner"],
    choices: [
      "s1_01_c", "s1_02_b", "s1_03_c", "s1_04_a",
      "s2_a1_a", "s2_a2_c", "s2_a3_d",
      "s3_a1_c", "s3_a2_c", "s3_a3_march",
      "s4_01_keep", "s4_02b_seal", "s4_03b_c", "s4_04_march",
      "s5_01_c", "s5_02_cha", "s5_03_token", "s5_04_decline", "s5_05_b",
      "s6_01_b", "s6_02_watch", "s6_03_reject", "s6_04_ambitious", "s6_05_rally",
      "s7_01_border", "s7_02_mercs", "s7_03_b", "s7_04_press", "s7_05_intel",
      "s8_01_law", "s8_02_mercy", "s8_03_seal"
    ],
    expectedEnding: "end_lord",
    verify: (state) => {
      assert(state.items.includes("family_seal"), "family_seal must never be consumed.");
      assert(!state.items.includes("smuggler_pass"), "smuggler_pass should be consumed in s7_02_pass.");
      assert(Boolean(state.flags.border_oath), "border_oath should be set in s4_02b_seal.");
      assert(Boolean(state.flags.council_fractured), "council_fractured should be set in s6_02_watch.");
      assert(Boolean(state.flags.council_swayed), "council_swayed should be set in s6_04_ambitious.");
      assert(Boolean(state.flags.bailey_pacified), "bailey_pacified should be set in s7_05_intel.");
    }
  },
  {
    name: "3. Lord Ending via People Support (Black Crow + pass breach + granary rescue)",
    creation: ["merchant", "guard", "banner"],
    choices: [
      "s1_01_c", "s1_02_b", "s1_03_b", "s1_04_b",
      "s2_b1_b", "s2_b2_b", "s2_b3_c",
      "s3_b1_b", "s3_b2_d", "s3_b3_inland",
      "s4_01_abbey", "s4_02a_wade", "s4_03a_safe", "s4_04_march",
      "s5_01_a", "s5_02_cha", "s5_03_token", "s5_04_decline", "s5_05_b",
      "s6_01_c", "s6_02_kael", "s6_03_reject", "s6_04_a", "s6_05_rally",
      "s7_01_c", "s7_02_pass", "s7_03_b", "s7_04_save", "s7_05_push",
      "s8_01_cost", "s8_02_mercy", "s8_03_people"
    ],
    expectedEnding: "end_lord",
    verify: (state) => {
      assert(!state.items.includes("gold_pouch"), "gold_pouch should be consumed after s1_03_b.");
      assert(Boolean(state.flags.people_support), "people_support should be set.");
      assert(Boolean(state.flags.citadel_saved), "citadel_saved should be set in s7_04_save.");
      assert(Boolean(state.flags.steward_saved), "steward_saved should be set in s6_02_kael.");
    }
  },
  {
    name: "4. Blade Ending via STR (combat + master_dagger + avenger bane_of_vane)",
    creation: ["smith", "arena", "revenge"],
    choices: [
      "s1_01_b", "s1_02_d", "s1_03_c", "s1_04_a",
      "s2_a1_b", "s2_a2_b", "s2_a3_d",
      "s3_a1_b", "s3_a2_d", "s3_a3_march",
      "s4_01_keep", "s4_02b_combat", "s4_03b_c", "s4_04_march",
      "s5_01_c", "s5_02_duel", "s5_03_str", "s5_04_decline", "s5_05_a",
      "s6_01_c", "s6_02_watch", "s6_03_reject", "s6_04_c", "s6_05_slip",
      "s7_01_a", "s7_02_storm", "s7_03_a", "s7_04_press", "s7_05_avenger",
      "s8_01_silent", "s8_02_iron", "s8_03_raid"
    ],
    expectedEnding: "end_blade",
    verify: (state) => {
      assert(Boolean(state.flags.border_oath), "border_oath should be set after s4_02b_combat.");
      assert(state.items.includes("gilded_token"), "gilded_token should be awarded after s5_02_duel.");
      assert(Boolean(state.flags.bane_of_vane), "avenger should earn bane_of_vane in s7_05_avenger.");
    }
  },
  {
    name: "5. Blade Ending via AGI (wanderer + goat flank + culvert breach)",
    creation: ["hunter", "docks", "freedom"],
    choices: [
      "s1_01_b", "s1_02_a", "s1_03_c", "s1_04_b",
      "s2_b1_c", "s2_b2_c", "s2_b3_b",
      "s3_b1_a", "s3_b2_b", "s3_b3_inland",
      "s4_01_abbey", "s4_02a_agi", "s4_03a_safe", "s4_04_march",
      "s5_01_b", "s5_02_intel", "s5_03_flank", "s5_04_decline", "s5_05_a",
      "s6_01_c", "s6_02_agi", "s6_03_reject", "s6_04_c", "s6_05_slip",
      "s7_01_b", "s7_02_culvert", "s7_03_c", "s7_04_press", "s7_05_push",
      "s8_01_silent", "s8_02_exile", "s8_03_raid"
    ],
    expectedEnding: "end_blade",
    verify: (state) => {
      assert(state.items.includes("smuggler_pass"), "wanderer should obtain smuggler_pass in s3_b1_a.");
      assert(Boolean(state.flags.steward_saved), "steward_saved should be set via s6_02_agi.");
      assert(Boolean(state.flags.wall_scouted), "wall_scouted should be set in s7_01_b.");
      assert(Boolean(state.flags.inner_advantage), "inner_advantage should be set in s7_02_culvert.");
    }
  },
  {
    name: "6. Balance Ending (STR 6 + AGI 6, hunter_cloak +1 Gear rescues s1_02_a)",
    creation: ["hunter", "abbey", "revenge"],
    choices: [
      "s1_01_b", "s1_02_a", "s1_03_c", "s1_04_a",
      "s2_a1_b", "s2_a2_c", "s2_a3_d",
      "s3_a1_c", "s3_a2_d", "s3_a3_march",
      "s4_01_abbey", "s4_02a_wade", "s4_03a_safe", "s4_04_march",
      "s5_01_c", "s5_02_cold", "s5_03_run", "s5_04_decline", "s5_05_b",
      "s6_01_c", "s6_02_watch", "s6_03_reject", "s6_04_c", "s6_05_slip",
      "s7_01_c", "s7_02_safe", "s7_03_d", "s7_04_press", "s7_05_push",
      "s8_01_cost", "s8_02_exile", "s8_03_a"
    ],
    expectedEnding: "end_balance"
  },
  {
    name: "7. Ashes Ending (Vane path + wounded_road, camp_suspicion, gate_scarred)",
    creation: ["smith", "docks", "brother"],
    choices: [
      "s1_01_c", "s1_02_b", "s1_03_c", "s1_04_a",
      "s2_a1_c", "s2_a2_a", "s2_a3_d",
      "s3_a1_c", "s3_a2_d", "s3_a3_march",
      "s4_01_abbey", "s4_02a_wade", "s4_03a_safe", "s4_04_march",
      "s5_01_c", "s5_02_cold", "s5_03_run", "s5_04_decline", "s5_05_b",
      "s6_01_c", "s6_02_watch", "s6_03_reject", "s6_04_c", "s6_05_slip",
      "s7_01_c", "s7_02_safe", "s7_03_b", "s7_04_press", "s7_05_push",
      "s8_01_silent", "s8_02_exile", "s8_03_a"
    ],
    expectedEnding: "end_ashes",
    verify: (state) => {
      assert(Boolean(state.flags.wounded_road), "wounded_road should trigger on s1_02_b fail.");
      assert(Boolean(state.flags.camp_suspicion), "camp_suspicion should trigger on s2_a2_a fail.");
      assert(Boolean(state.flags.gate_scarred), "gate_scarred should trigger on s7_03_b fail.");
    }
  },
  {
    name: "8. Ashes Ending (Crow path + convoy_burned fail flag)",
    creation: ["smith", "docks", "brother"],
    choices: [
      "s1_01_c", "s1_02_c", "s1_03_c", "s1_04_b",
      "s2_b1_b", "s2_b2_b", "s2_b3_c",
      "s3_b1_d", "s3_b2_d", "s3_b3_inland",
      "s4_01_keep", "s4_02b_safe", "s4_03b_c", "s4_04_march",
      "s5_01_c", "s5_02_cold", "s5_03_run", "s5_04_decline", "s5_05_b",
      "s6_01_c", "s6_02_watch", "s6_03_reject", "s6_04_c", "s6_05_slip",
      "s7_01_c", "s7_02_safe", "s7_03_d", "s7_04_press", "s7_05_push",
      "s8_01_silent", "s8_02_exile", "s8_03_a"
    ],
    expectedEnding: "end_ashes",
    verify: (state) => {
      assert(Boolean(state.flags.convoy_burned), "convoy_burned should trigger on s2_b2_b fail.");
    }
  },
  {
    name: "9. Secret Ending #1: Bloodless Dawn (Kael + Treason + Steward + Council + Truce + Mercy)",
    creation: ["lord", "abbey", "brother"],
    choices: [
      "s1_01_c", "s1_02_b", "s1_03_a", "s1_04_a",
      "s2_a1_a", "s2_a2_a", "s2_a3_b",
      "s3_a1_c", "s3_a2_d", "s3_a3_march",
      "s4_01_kael", "s4_02a_shortcut", "s4_03a_shortcut", "s4_04_march",
      "s5_01_c", "s5_02_proof", "s5_03_token", "s5_04_oath", "s5_05_b",
      "s6_01_a", "s6_02_kael", "s6_03_reject", "s6_04_steward", "s6_05_rally",
      "s7_01_kael", "s7_02_postern", "s7_03_b", "s7_04_save", "s7_05_intel",
      "s8_01_law", "s8_02_mercy", "s8_03_charter"
    ],
    expectedEnding: "end_dawn",
    verify: (state) => {
      assert(Boolean(state.flags.kael_alive), "kael_alive must be set.");
      assert(Boolean(state.flags.treason_proof), "treason_proof must be set.");
      assert(Boolean(state.flags.steward_saved), "steward_saved must be set.");
      assert(Boolean(state.flags.council_swayed), "council_swayed must be set via s6_04_steward.");
      assert(Boolean(state.flags.truce_brokered), "truce_brokered must be set.");
      assert(Boolean(state.flags.mercy_shown), "mercy_shown must be set in s8_02_mercy.");
      assert(state.items.includes("family_seal"), "family_seal must be preserved.");
      assert(state.items.includes("secret_letter"), "secret_letter must be carried.");
      assert(state.items.includes("abbey_charter"), "abbey_charter must be preserved.");
    }
  },
  {
    name: "10. Early Ending 1: Saltbound Exile (Vane -> Crow Double Agent + 2nd gold_pouch)",
    creation: ["merchant", "docks", "freedom"],
    choices: [
      "s1_01_a", "s1_02_c", "s1_03_c", "s1_04_a",
      "s2_a1_c", "s2_a2_c", "s2_a3_e",
      "s3_b1_d", "s3_b2_a", "s3_b3_exile_pass"
    ],
    expectedEnding: "end_exile",
    verify: (state) => {
      assert(Boolean(state.flags.double_agent), "double_agent must be set after s2_a3_e.");
      assert(Boolean(state.flags.treason_proof), "treason_proof must be set on s2_a3_e pass.");
      assert(!state.items.includes("gold_pouch"), "gold_pouch must be consumed in s3_b2_a.");
      assert(state.items.includes("smuggler_pass"), "smuggler_pass must be awarded in s3_b2_a.");
      assert(Boolean(state.flags.harbor_intel), "harbor_intel must be set in s3_b2_a.");
    }
  },
  {
    name: "11. Early Ending 2: Chains of Ironhold (Crow -> Vane Double Agent + Heist Fail)",
    creation: ["lord", "guard", "banner"],
    choices: [
      "s1_01_c", "s1_02_c", "s1_03_c", "s1_04_b",
      "s2_b1_b", "s2_b2_c", "s2_b3_d",
      "s3_a1_c", "s3_a2_d", "s3_a3_heist"
    ],
    expectedEnding: "end_chains",
    verify: (state) => {
      assert(Boolean(state.flags.double_agent), "double_agent must be set after s2_b3_d.");
      assert(state.items.includes("smuggler_pass"), "smuggler_pass must be awarded on s2_b3_d pass.");
    }
  },
  {
    name: "12. Early Ending 3: The Silent Vow (Sunken Abbey + Abbot's Hearth)",
    creation: ["merchant", "abbey", "brother"],
    choices: [
      "s1_01_a", "s1_02_c", "s1_03_a", "s1_04_b",
      "s2_b1_b", "s2_b2_c", "s2_b3_c",
      "s3_b1_d", "s3_b2_d", "s3_b3_inland",
      "s4_01_kael", "s4_02a_shortcut", "s4_03a_seeker", "s4_04_vow"
    ],
    expectedEnding: "end_vow",
    verify: (state) => {
      assert(state.items.includes("abbey_charter"), "abbey_charter should be recovered before taking the vow.");
    }
  },
  {
    name: "13. Early Ending 4: Warden of the Border (Ashwood Keep Oath)",
    creation: ["lord", "guard", "banner"],
    choices: [
      "s1_01_c", "s1_02_b", "s1_03_c", "s1_04_a",
      "s2_a1_a", "s2_a2_c", "s2_a3_d",
      "s3_a1_c", "s3_a2_d", "s3_a3_march",
      "s4_01_keep", "s4_02b_seal", "s4_03b_a", "s4_04_warden"
    ],
    expectedEnding: "end_warden",
    verify: (state) => {
      assert(Boolean(state.flags.border_oath), "border_oath must be set to claim Ashwood Keep.");
    }
  },
  {
    name: "14. Early Ending 5: Captain of the Gilded Banner (3rd gold_pouch + Varro's Offer)",
    creation: ["merchant", "guard", "freedom"],
    choices: [
      "s1_01_c", "s1_02_c", "s1_03_c", "s1_04_a",
      "s2_a1_c", "s2_a2_c", "s2_a3_d",
      "s3_a1_c", "s3_a2_b", "s3_a3_march",
      "s4_01_keep", "s4_02b_safe", "s4_03b_c", "s4_04_march",
      "s5_01_c", "s5_02_gold", "s5_03_token", "s5_04_merc"
    ],
    expectedEnding: "end_mercenary",
    verify: (state) => {
      assert(!state.items.includes("gold_pouch"), "gold_pouch must be consumed at Black Pass (s5_02_gold).");
      assert(state.items.includes("smuggler_pass"), "wanderer should obtain smuggler_pass in s3_a2_b.");
      assert(state.items.includes("gilded_token"), "gilded_token must be awarded in s5_02_gold.");
      assert(Boolean(state.flags.mercs_bought), "mercs_bought must be set in s5_02_gold.");
      assert(Boolean(state.flags.pass_mastered), "pass_mastered must be set in s5_03_token.");
    }
  },
  {
    name: "15. Early Ending 6: The Pyre of Parley (Double Agent + web_spun + Last Stand)",
    creation: ["merchant", "docks", "freedom"],
    choices: [
      "s1_01_a", "s1_02_c", "s1_03_c", "s1_04_a",
      "s2_a1_c", "s2_a2_c", "s2_a3_e",
      "s3_b1_a", "s3_b2_d", "s3_b3_inland",
      "s4_01_abbey", "s4_02a_wade", "s4_03a_int", "s4_04_march",
      "s5_01_c", "s5_02_proof", "s5_03_token", "s5_04_oath", "s5_05_a",
      "s6_01_c", "s6_02_int", "s6_03_agent", "s6_04_steward", "s6_05_martyr"
    ],
    expectedEnding: "end_martyr",
    verify: (state) => {
      assert(Boolean(state.flags.double_agent), "double_agent must be set.");
      assert(Boolean(state.flags.web_spun), "web_spun must be set in s6_03_agent.");
      assert(Boolean(state.flags.steward_saved), "steward_saved must be set in s6_02_int.");
      assert(Boolean(state.flags.council_swayed), "council_swayed must be set in s6_04_steward.");
    }
  },
  {
    name: "16. Secret Ending #2: The Architect of Ruin (Double Agent + web_spun + 4th gold_pouch + Iron Verdict)",
    creation: ["merchant", "docks", "freedom"],
    choices: [
      "s1_01_a", "s1_02_c", "s1_03_c", "s1_04_a",
      "s2_a1_c", "s2_a2_c", "s2_a3_e",
      "s3_b1_a", "s3_b2_d", "s3_b3_inland",
      "s4_01_abbey", "s4_02a_wade", "s4_03a_int", "s4_04_march",
      "s5_01_c", "s5_02_cold", "s5_03_int", "s5_04_decline", "s5_05_a",
      "s6_01_a", "s6_02_watch", "s6_03_agent", "s6_04_c", "s6_05_slip",
      "s7_01_gold", "s7_02_mercs", "s7_03_adv", "s7_04_press", "s7_05_web",
      "s8_01_silent", "s8_02_iron", "s8_03_web"
    ],
    expectedEnding: "end_usurper",
    verify: (state) => {
      assert(!state.items.includes("gold_pouch"), "4th gold_pouch use must consume pouch in s7_01_gold.");
      assert(Boolean(state.flags.double_agent), "double_agent must be set.");
      assert(Boolean(state.flags.web_spun), "web_spun must be set.");
      assert(Boolean(state.flags.mercs_bought), "mercs_bought must be set in s7_01_gold.");
      assert(Boolean(state.flags.bailey_pacified), "bailey_pacified must be set in s7_05_web.");
      assert(Boolean(state.flags.iron_verdict), "iron_verdict must be set in s8_02_iron.");
    }
  }
];

ROUTES.forEach(runRoute);

if (failures > 0) {
  console.error(`\n[ERROR] Simulation finished with ${failures} failure(s).`);
  process.exit(1);
}

console.log(`\n[OK] All ${ROUTES.length} routes and data contract checks passed.`);