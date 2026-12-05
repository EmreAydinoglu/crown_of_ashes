const fs = require("fs");
const path = require("path");
const vm = require("vm");

const rootDir = path.resolve(__dirname, "..");
const storyPath = path.join(rootDir, "js", "story_data.js");
const docsDir = path.join(rootDir, "docs");
const outPath = path.join(docsDir, "STORY_GRAPH.md");

const code = fs.readFileSync(storyPath, "utf8");
const sandbox = {};
vm.createContext(sandbox);
vm.runInContext(
  code +
    "\n;globalThis.__EXPORT__ = {" +
    "LABELS: typeof LABELS !== 'undefined' ? LABELS : {}," +
    "STORY: typeof STORY !== 'undefined' ? STORY : {}," +
    "ENDING_RULES: typeof ENDING_RULES !== 'undefined' ? ENDING_RULES : []" +
    "};",
  sandbox
);

const { LABELS, STORY, ENDING_RULES } = sandbox.__EXPORT__;

if (!STORY || !STORY.nodes) {
  console.error("[FAIL] STORY.nodes okunamadi.");
  process.exit(1);
}

function getActGroup(actLabel) {
  if (!actLabel || typeof actLabel !== "string") return "Other";
  return actLabel.split("·")[0].trim();
}

function sanitizeLabel(str) {
  return String(str || "")
    .replace(/"/g, "'")
    .replace(/[<>]/g, "")
    .trim();
}

const actOrder = [];
const actBuckets = new Map();
const earlyEndings = [];
const grandEndings = [];
const grandEndingIds = new Set((ENDING_RULES || []).map((r) => r.id));

let totalChoices = 0;
let totalChecks = 0;
let totalCombats = 0;

Object.entries(STORY.nodes).forEach(([nodeId, node]) => {
  if (node.ending) {
    if (grandEndingIds.has(nodeId)) {
      grandEndings.push([nodeId, node]);
    } else {
      earlyEndings.push([nodeId, node]);
    }
    return;
  }

  const group = getActGroup(node.act);
  if (!actBuckets.has(group)) {
    actBuckets.set(group, []);
    actOrder.push(group);
  }
  actBuckets.get(group).push([nodeId, node]);

  (node.choices || []).forEach((c) => {
    totalChoices += 1;
    if (c.combat) totalCombats += 1;
    else if (c.check) totalChecks += 1;
  });
});

// Edge toplama ve tekilleştirme
const edgeMap = new Map();
function addEdge(from, to, tag) {
  const key = `${from}-->${to}`;
  if (!edgeMap.has(key)) {
    edgeMap.set(key, { from, to, tags: new Set() });
  }
  if (tag) edgeMap.get(key).tags.add(tag);
}

let usesEvaluate = false;

Object.entries(STORY.nodes).forEach(([nodeId, node]) => {
  if (node.ending) return;
  (node.choices || []).forEach((choice) => {
    const activeCheck = choice.combat || choice.check;
    const reqTag = choice.requires
      ? choice.requires.item
        ? `item:${choice.requires.item}`
        : choice.requires.flag
          ? `flag:${choice.requires.flag}`
          : choice.requires.stat
            ? `${choice.requires.stat.toUpperCase()}>=${choice.requires.min}`
            : ""
      : "";

    if (!activeCheck) {
      const target = choice.nextNode === "__evaluate__" ? "EVAL" : choice.nextNode;
      if (target === "EVAL") usesEvaluate = true;
      addEdge(nodeId, target, reqTag);
    } else {
      const statTag = `${choice.combat ? "COMBAT" : "CHECK"} ${activeCheck.stat.toUpperCase()} ${activeCheck.threshold}`;
      const succTarget =
        activeCheck.success.nextNode === "__evaluate__" ? "EVAL" : activeCheck.success.nextNode;
      const failTarget =
        activeCheck.fail.nextNode === "__evaluate__" ? "EVAL" : activeCheck.fail.nextNode;

      if (succTarget === "EVAL" || failTarget === "EVAL") usesEvaluate = true;

      if (succTarget === failTarget) {
        addEdge(nodeId, succTarget, statTag);
      } else {
        addEdge(nodeId, succTarget, `${statTag} PASS`);
        addEdge(nodeId, failTarget, `${statTag} FAIL`);
      }
    }
  });
});

// Mermaid çıktısını oluştur
const lines = [];
lines.push("flowchart TD");
lines.push("  classDef scene fill:#1e2430,stroke:#c29d53,color:#f5ebd6,stroke-width:1.5px;");
lines.push("  classDef early fill:#3b2618,stroke:#d9822b,color:#fbe9d0,stroke-width:2px;");
lines.push("  classDef grand fill:#1a3326,stroke:#5cb874,color:#e7f8ec,stroke-width:2px;");
lines.push("  classDef ashes fill:#3a1c1c,stroke:#c45454,color:#f8e6e6,stroke-width:2px;");
lines.push("  classDef secret fill:#2c1b3d,stroke:#c77dff,color:#f7e6ff,stroke-width:2.5px;");
lines.push("  classDef evalNode fill:#2b2116,stroke:#f2b63d,color:#ffe399,stroke-width:2px;");
lines.push("");

actOrder.forEach((actName, idx) => {
  const nodes = actBuckets.get(actName);
  lines.push(`  subgraph ACT_${idx + 1}["${sanitizeLabel(actName)} (${nodes.length} Scenes)"]`);
  nodes.forEach(([id, node]) => {
    lines.push(`    ${id}["${id}: ${sanitizeLabel(node.title)}"]:::scene`);
  });
  lines.push("  end");
  lines.push("");
});

if (earlyEndings.length > 0) {
  lines.push(`  subgraph EARLY_ENDINGS["Early / Alternative Endings (${earlyEndings.length})"]`);
  earlyEndings.forEach(([id, node]) => {
    lines.push(`    ${id}(["${sanitizeLabel(node.title)}"]):::early`);
  });
  lines.push("  end");
  lines.push("");
}

if (usesEvaluate) {
  lines.push(`  EVAL{"Final Evaluation<br/>(ENDING_RULES)"}:::evalNode`);
  lines.push("");
}

if (grandEndings.length > 0) {
  lines.push(`  subgraph GRAND_ENDINGS["Grand Endings (${grandEndings.length})"]`);
  grandEndings.forEach(([id, node]) => {
    const cls = node.secret ? "secret" : id === "end_ashes" ? "ashes" : "grand";
    const prefix = node.secret ? "★ SECRET: " : "";
    lines.push(`    ${id}(["${prefix}${sanitizeLabel(node.title)}"]):::${cls}`);
  });
  lines.push("  end");
  lines.push("");
}

// Sahne bağlantıları
for (const edge of edgeMap.values()) {
  const isEndingTarget = Boolean(STORY.nodes[edge.to]?.ending);
  const tagList = Array.from(edge.tags);
  if (isEndingTarget && tagList.length > 0) {
    const shortTag = sanitizeLabel(tagList.slice(0, 2).join(" / "));
    lines.push(`  ${edge.from} -. "${shortTag}" .-> ${edge.to}`);
  } else if (isEndingTarget) {
    lines.push(`  ${edge.from} -.-> ${edge.to}`);
  } else {
    lines.push(`  ${edge.from} --> ${edge.to}`);
  }
}

// __evaluate__ -> Grand Endings bağlantıları
if (usesEvaluate) {
  (ENDING_RULES || []).forEach((rule, idx) => {
    const node = STORY.nodes[rule.id];
    if (!node) return;
    const priority = `#${idx + 1}${node.secret ? " SECRET" : rule.default ? " DEFAULT" : ""}`;
    lines.push(`  EVAL -- "${priority}" --> ${rule.id}`);
  });
}

// Markdown raporu yaz
const sceneCount = Object.values(STORY.nodes).filter((n) => !n.ending).length;
const endingCount = earlyEndings.length + grandEndings.length;
const secretCount = Object.values(STORY.nodes).filter((n) => n.ending && n.secret).length;
const itemCount = Object.keys(LABELS.items || {}).length;
const flagCount = Object.keys(LABELS.flags || {}).length;

const md = [
  "# Crown of Ashes — Interactive Story Graph",
  "",
  "> Bu dosya `npm run graph` (`scripts/generate_graph.js`) ile `js/story_data.js` üzerinden otomatik üretilmiştir.",
  "",
  "## Özet Metrikler",
  "",
  "| Metrik | Değer |",
  "| :--- | :---: |",
  `| Toplam Perde (Act) | ${actOrder.length} |`,
  `| Oynanabilir Sahne | ${sceneCount} |`,
  `| Toplam Final | ${endingCount} (${earlyEndings.length} Erken + ${grandEndings.length - secretCount} Ana + ${secretCount} Prizmatik Gizli) |`,
  `| Toplam Seçenek | ${totalChoices} (${totalChecks} Stat Check · ${totalCombats} Combat) |`,
  `| Eşya / Yadigâr | ${itemCount} |`,
  `| Anlatı Bayrağı | ${flagCount} |`,
  "",
  "## Perde Akış Diyagramı",
  "",
  "```mermaid",
  ...lines,
  "```",
  ""
].join("\n");

fs.mkdirSync(docsDir, { recursive: true });
fs.writeFileSync(outPath, md, "utf8");

console.log(
  `[OK] Story graph generated -> ${path.relative(rootDir, outPath)} (${actOrder.length} acts, ${sceneCount} scenes, ${endingCount} endings, ${edgeMap.size} edges).`
);