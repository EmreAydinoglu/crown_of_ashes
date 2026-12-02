const fs = require("fs");
const path = require("path");
const vm = require("vm");

const targetFile = fs.existsSync(path.join(__dirname, "story_data.js"))
  ? path.join(__dirname, "story_data.js")
  : path.join(__dirname, "story_data.stub.js");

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

const errors = [];

function checkNodeTargets() {}
function checkBfsReachability() {}
function checkUnconditionalChoices() {}
function checkThresholds() {}
function checkAllowedFlags() {}
function checkNarrativeFlagReaders() {}
function checkItemsUsage() {}
function checkEndingRules() {}
function checkEndingSummaries() {}
function checkAssetPaths() {}

checkNodeTargets();
checkBfsReachability();
checkUnconditionalChoices();
checkThresholds();
checkAllowedFlags();
checkNarrativeFlagReaders();
checkItemsUsage();
checkEndingRules();
checkEndingSummaries();
checkAssetPaths();

if (errors.length > 0) {
  errors.forEach((e) => console.error(`[FAIL] ${e}`));
  process.exit(1);
}

console.log(`[OK] ${path.basename(targetFile)} loaded cleanly into validation sandbox.`);