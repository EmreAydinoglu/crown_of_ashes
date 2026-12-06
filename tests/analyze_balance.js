const fs = require("fs");
const path = require("path");
const vm = require("vm");

const targetFile = path.resolve(__dirname, "..", "js", "story_data.js");
const code = fs.readFileSync(targetFile, "utf8");
const sandbox = {};
vm.createContext(sandbox);
vm.runInContext(
  code +
    "\n;globalThis.__EXPORT__ = {" +
    "LABELS: typeof LABELS !== 'undefined' ? LABELS : undefined," +
    "CREATION: typeof CREATION !== 'undefined' ? CREATION : undefined," +
    "STORY: typeof STORY !== 'undefined' ? STORY : undefined," +
    "ENDING_RULES: typeof ENDING_RULES !== 'undefined' ? ENDING_RULES : undefined" +
    "};",
  sandbox
);

const { LABELS, CREATION, STORY, ENDING_RULES } = sandbox.__EXPORT__;

if (!STORY || !CREATION || !ENDING_RULES) {
  console.error("[FAIL] story_data.js icinden STORY, CREATION veya ENDING_RULES okunamadi.");
  process.exit(1);
}

/* ---------------- DETERMINISTIC PRNG (Mulberry32) ---------------- */
function createRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------------- ENGINE-MATCHED LOGIC ---------------- */
function checkRequirements(req, state) {
  if (!req) return true;
  if (req.item && !state.items.includes(req.item)) return false;
  if (req.flag && !state.flags[req.flag]) return false;
  if (req.stat && (state.stats[req.stat] || 0) < req.min) return false;
  return true;
}

function applyOutcome(outcome, rootChoice, state) {
  const sources = [];
  if (rootChoice && rootChoice !== outcome) sources.push(rootChoice);
  if (outcome) sources.push(outcome);

  sources.forEach((src) => {
    if (src.reward && src.reward.stats) {
      Object.entries(src.reward.stats).forEach(([k, v]) => {
        if (v !== 0) state.stats[k] = Math.max(0, (state.stats[k] || 0) + v);
      });
    }
    if (src.reward && src.reward.items) {
      src.reward.items.forEach((item) => {
        if (!state.items.includes(item)) state.items.push(item);
      });
    }
    if (src.consumeItem && state.items.includes(src.consumeItem)) {
      state.items = state.items.filter((i) => i !== src.consumeItem);
    }
    if (src.setFlag) {
      Object.assign(state.flags, src.setFlag);
    }
  });
}

function matchesCondition(cond, state) {
  if (!cond) return false;
  if (cond.stat) return (state.stats[cond.stat] || 0) >= cond.min;
  if (cond.flag) return Boolean(state.flags[cond.flag]);
  if (cond.item) return state.items.includes(cond.item);
  if (cond.any) return cond.any.some((sub) => matchesCondition(sub, state));
  if (cond.all) return cond.all.every((sub) => matchesCondition(sub, state));
  if (cond.twoStats) {
    const count = Object.values(state.stats).filter((v) => v >= cond.twoStats.min).length;
    return count >= 2;
  }
  return false;
}

function evaluateEnding(state) {
  for (const rule of ENDING_RULES) {
    if (!rule.default && STORY.nodes[rule.id]?.secret && matchesCondition(rule, state)) {
      return rule.id;
    }
  }
  if (state.preferredEnding) {
    const prefRule = ENDING_RULES.find((r) => r.id === state.preferredEnding && !r.default);
    if (prefRule && matchesCondition(prefRule, state)) return prefRule.id;
  }
  for (const rule of ENDING_RULES) {
    if (rule.default) return rule.id;
    if (matchesCondition(rule, state)) return rule.id;
  }
  return "end_ashes";
}

/* ---------------- GENERATE ALL STARTING BUILDS ---------------- */
function generateAllBuilds() {
  const steps = CREATION.steps || [];
  let combos = [[]];
  steps.forEach((step) => {
    const nextCombos = [];
    combos.forEach((prefix) => {
      (step.options || []).forEach((opt) => {
        nextCombos.push([...prefix, { stepId: step.id, opt }]);
      });
    });
    combos = nextCombos;
  });

  const base = CREATION.baseStat || 2;
  const cap = CREATION.maxStartStat || 6;

  return combos.map((picks, idx) => {
    const stats = { str: base, int: base, cha: base, agi: base };
    const items = [];
    const flags = {};

    picks.forEach(({ opt }) => {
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
      if (opt.setFlag) Object.assign(flags, opt.setFlag);
    });

    return {
      buildIndex: idx,
      label: picks.map((p) => p.opt.id).join("+"),
      stats,
      items,
      flags
    };
  });
}

/* ---------------- STRATEGY BOTS ---------------- */
function isDirectEarlyEnding(choice) {
  if (!choice.nextNode || choice.nextNode === "__evaluate__") return false;
  return Boolean(STORY.nodes[choice.nextNode]?.ending);
}

function hasFailEarlyEnding(choice) {
  const activeCheck = choice.check || choice.combat;
  if (!activeCheck?.fail?.nextNode) return false;
  return Boolean(STORY.nodes[activeCheck.fail.nextNode]?.ending);
}

function canPassCheck(choice, state) {
  const activeCheck = choice.check || choice.combat;
  if (!activeCheck) return true;
  const val =
    (state.stats[activeCheck.stat] || 0) +
    (activeCheck.bonusItem && state.items.includes(activeCheck.bonusItem) ? 1 : 0);
  return val >= activeCheck.threshold;
}

function choiceSetsFlag(choice, flagName) {
  if (choice.setFlag?.[flagName]) return true;
  const activeCheck = choice.check || choice.combat;
  if (activeCheck?.success?.setFlag?.[flagName]) return true;
  return false;
}

function scoreChoiceForStrategy(choice, state, strategy, rng) {
  const activeCheck = choice.check || choice.combat;
  const baseNoise = rng() * 0.5;

  if (strategy === "random") return rng();

  if (strategy === "gated_explorer") {
    let score = baseNoise;
    if (choice.requires) score += 4;
    if (choice.consumeItem) score += 3;
    if (choice.combat) score += 1.5;
    return score;
  }

  let score = baseNoise;

  // Goal-oriented bots march to Ironhold instead of taking voluntary early exits
  if (isDirectEarlyEnding(choice)) {
    score -= 20;
  }
  if (hasFailEarlyEnding(choice) && !canPassCheck(choice, state)) {
    score -= 12;
  }

  if (strategy.startsWith("stat_")) {
    const target = strategy.replace("stat_", "");
    if (activeCheck && activeCheck.stat === target) {
      score += canPassCheck(choice, state) ? 4 : 1;
    }
    if (choice.reward?.stats?.[target] > 0) score += 3;
    if (activeCheck?.success?.reward?.stats?.[target] > 0 && canPassCheck(choice, state)) score += 3;
    if (choice.requires) score += 1.5;
    return score;
  }

  if (strategy === "diplomat_peacemaker") {
    const dawnFlags = [
      "kael_alive",
      "treason_proof",
      "steward_saved",
      "council_swayed",
      "truce_brokered",
      "mercy_shown"
    ];
    dawnFlags.forEach((flag) => {
      if (choiceSetsFlag(choice, flag) && (!activeCheck || canPassCheck(choice, state))) {
        score += 10;
      }
    });
    if (activeCheck && (activeCheck.stat === "cha" || activeCheck.stat === "int")) {
      score += canPassCheck(choice, state) ? 3.5 : -2;
    }
    if (choice.reward?.stats?.cha > 0 || choice.reward?.stats?.int > 0) score += 2.5;
    return score;
  }

  if (strategy === "double_agent_schemer") {
    const usurperFlags = ["double_agent", "web_spun", "iron_verdict", "treason_proof", "mercs_bought"];
    usurperFlags.forEach((flag) => {
      if (choiceSetsFlag(choice, flag) && (!activeCheck || canPassCheck(choice, state))) {
        score += 10;
      }
    });
    if (choice.requires?.flag === "double_agent" || choice.requires?.flag === "web_spun") score += 6;
    if (activeCheck && canPassCheck(choice, state)) score += 2;
    return score;
  }

  if (strategy === "safe_optimal") {
    if (!activeCheck) {
      score += 1.5;
    } else {
      score += canPassCheck(choice, state) ? 3.5 : -2;
    }
    return score;
  }

  return rng();
}

/* ---------------- SIMULATION RUNNER ---------------- */
const builds = generateAllBuilds();
const statKeys = Object.keys(LABELS?.stats || { str: 1, int: 1, cha: 1, agi: 1 });
const rng = createRng(20261205);

const endingEntries = Object.entries(STORY.nodes).filter(([, n]) => Boolean(n.ending));
const endingStats = {};
endingEntries.forEach(([id, node]) => {
  endingStats[id] = {
    count: 0,
    builds: new Set(),
    secret: Boolean(node.secret),
    badge: node.badge || id
  };
});

const checkMetrics = {};
Object.entries(STORY.nodes).forEach(([nodeId, node]) => {
  if (node.ending) return;
  (node.choices || []).forEach((choice, idx) => {
    const activeCheck = choice.check || choice.combat;
    if (activeCheck) {
      const key = `${nodeId}#${idx}`;
      checkMetrics[key] = {
        nodeId,
        label: choice.label,
        type: choice.combat ? "combat" : "check",
        stat: activeCheck.stat,
        threshold: activeCheck.threshold,
        bonusItem: activeCheck.bonusItem || null,
        attempts: 0,
        passes: 0,
        gearFlips: 0
      };
    }
  });
});

const finalStatSamples = {};
statKeys.forEach((k) => {
  finalStatSamples[k] = { min: Infinity, max: -Infinity, sum: 0, overTen: 0 };
});

const runLengths = [];
const RANDOM_RUNS_PER_BUILD = 100;
const STRATEGIES = [
  "stat_str",
  "stat_int",
  "stat_cha",
  "stat_agi",
  "diplomat_peacemaker",
  "double_agent_schemer",
  "gated_explorer",
  "safe_optimal"
];
let totalRuns = 0;
let reachedThroneRuns = 0;

function runSingleSimulation(build, strategy) {
  const state = {
    stats: { ...build.stats },
    items: [...build.items],
    flags: { ...build.flags }
  };

  let currentId = STORY.start;
  let steps = 0;
  let reachedThrone = false;
  const MAX_STEPS = 60;

  while (steps < MAX_STEPS) {
    const node = STORY.nodes[currentId];
    if (!node) break;
    if (node.ending) {
      const eid = node.endingId || currentId;
      if (endingStats[eid]) {
        endingStats[eid].count += 1;
        endingStats[eid].builds.add(build.buildIndex);
      }
      break;
    }

    steps += 1;
    const unlocked = (node.choices || [])
      .map((choice, idx) => ({ choice, idx }))
      .filter(({ choice }) => checkRequirements(choice.requires, state));

    if (unlocked.length === 0) break;

    let picked = unlocked[0];
    if (strategy === "random") {
      picked = unlocked[Math.floor(rng() * unlocked.length)];
    } else {
      let bestScore = -Infinity;
      unlocked.forEach((entry) => {
        const sc = scoreChoiceForStrategy(entry.choice, state, strategy, rng);
        if (sc > bestScore) {
          bestScore = sc;
          picked = entry;
        }
      });
    }

    const { choice, idx } = picked;
    const activeCheck = choice.check || choice.combat;
    let nextTarget = choice.nextNode;

    if (!activeCheck) {
      applyOutcome(choice, null, state);
    } else {
      const rawVal = state.stats[activeCheck.stat] || 0;
      const hasGear = Boolean(activeCheck.bonusItem && state.items.includes(activeCheck.bonusItem));
      const totalPower = rawVal + (hasGear ? 1 : 0);
      const passed = totalPower >= activeCheck.threshold;

      const metric = checkMetrics[`${currentId}#${idx}`];
      if (metric) {
        metric.attempts += 1;
        if (passed) metric.passes += 1;
        if (hasGear && rawVal < activeCheck.threshold && totalPower >= activeCheck.threshold) {
          metric.gearFlips += 1;
        }
      }

      const branch = passed ? activeCheck.success : activeCheck.fail;
      applyOutcome(branch, choice, state);
      nextTarget = branch.nextNode;
    }

    if (branch.preferEnding) {
      state.preferredEnding = branch.preferEnding;
    }
    if (nextTarget === "__evaluate__") {
      reachedThrone = true;
      currentId = evaluateEnding(state);
    } else {
      currentId = nextTarget;
    }
  }

  totalRuns += 1;
  if (reachedThrone) reachedThroneRuns += 1;
  runLengths.push(steps);
  statKeys.forEach((k) => {
    const v = state.stats[k] || 0;
    const rec = finalStatSamples[k];
    if (v < rec.min) rec.min = v;
    if (v > rec.max) rec.max = v;
    rec.sum += v;
    if (v > 10) rec.overTen += 1;
  });
}

builds.forEach((build) => {
  STRATEGIES.forEach((st) => runSingleSimulation(build, st));
  for (let i = 0; i < RANDOM_RUNS_PER_BUILD; i++) {
    runSingleSimulation(build, "random");
  }
});

/* ---------------- REPORT OUTPUT ---------------- */
const avgLen = (runLengths.reduce((a, b) => a + b, 0) / runLengths.length).toFixed(2);
const minLen = Math.min(...runLengths);
const maxLen = Math.max(...runLengths);
const thronePct = ((reachedThroneRuns / totalRuns) * 100).toFixed(1);

console.log("============================================================");
console.log("  CROWN OF ASHES — 64-BUILD BALANCE & REACHABILITY REPORT");
console.log("============================================================");
console.log(`Toplam Sahne (non-ending) : ${Object.values(STORY.nodes).filter((n) => !n.ending).length}`);
console.log(`Toplam Final              : ${endingEntries.length}`);
console.log(`Baslangic Build Sayisi    : ${builds.length}`);
console.log(`Toplam Simulasyon         : ${totalRuns} (${STRATEGIES.length} strateji + ${RANDOM_RUNS_PER_BUILD} rastgele / build)`);
console.log(`Oyun Uzunlugu (sahne)     : min=${minLen} | ort=${avgLen} | max=${maxLen}`);
console.log(`Taht Finaline Ulasan Kosu : ${reachedThroneRuns}/${totalRuns} (%${thronePct})`);

console.log("\n--- 1. FINAL ERISIM DAGILIMI ---");
Object.entries(endingStats).forEach(([id, info]) => {
  const pct = ((info.count / totalRuns) * 100).toFixed(2).padStart(6);
  const secretTag = info.secret ? " [SECRET]" : "";
  console.log(
    `  ${id.padEnd(16)} | ${String(info.count).padStart(5)} (${pct}%) | ${String(info.builds.size).padStart(2)}/${builds.length} build${secretTag}`
  );
});

console.log("\n--- 2. FINAL ANINDAKI STAT DAGILIMI (ENFLASYON KONTROLU) ---");
statKeys.forEach((k) => {
  const rec = finalStatSamples[k];
  const avg = (rec.sum / totalRuns).toFixed(2);
  const overPct = ((rec.overTen / totalRuns) * 100).toFixed(1);
  console.log(
    `  ${k.toUpperCase().padEnd(4)} | min=${String(rec.min).padStart(2)} | ort=${avg.padStart(5)} | max=${String(rec.max).padStart(2)} | >10 orani: ${overPct}%`
  );
});

console.log("\n--- 3. CHECK & COMBAT BASARI ORANLARI ---");
Object.values(checkMetrics).forEach((m) => {
  const rate = m.attempts > 0 ? ((m.passes / m.attempts) * 100).toFixed(1).padStart(5) : "  N/A";
  const gearInfo = m.bonusItem ? ` | +1 Gear kurtarma: ${m.gearFlips}` : "";
  const typeTag = m.type === "combat" ? "COMBAT" : "CHECK ";
  console.log(
    `  ${m.nodeId.padEnd(8)} [${typeTag} ${m.stat.toUpperCase()} ${m.threshold}] ${rate}% (${m.passes}/${m.attempts})${gearInfo}`
  );
});

console.log("\n--- 4. DENGE UYARILARI ---");
let warnCount = 0;
Object.entries(endingStats).forEach(([id, info]) => {
  if (info.count === 0) {
    console.log(`  [WARN] "${id}" finaline hicbir simulasyonda ulasilamadi!`);
    warnCount += 1;
  }
});
Object.values(checkMetrics).forEach((m) => {
  if (m.attempts === 0) {
    console.log(`  [WARN] ${m.nodeId} ("${m.label}") hic denenmedi.`);
    warnCount += 1;
  } else {
    const pct = (m.passes / m.attempts) * 100;
    if (pct >= 98) {
      console.log(`  [INFO] ${m.nodeId} (${m.stat.toUpperCase()} ${m.threshold}) cok kolay: %${pct.toFixed(1)} basari.`);
      warnCount += 1;
    } else if (pct <= 5) {
      console.log(`  [INFO] ${m.nodeId} (${m.stat.toUpperCase()} ${m.threshold}) cok zor: %${pct.toFixed(1)} basari.`);
      warnCount += 1;
    }
  }
});
if (warnCount === 0) {
  console.log("  [OK] Kritik denge veya erisilebilirlik uyarisi bulunmadi.");
}
