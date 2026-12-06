const fs = require("fs");
const path = require("path");
const vm = require("vm");

const rootDir = path.resolve(__dirname, "..");
const storyPath = path.join(rootDir, "js", "story_data.js");
const strictMode = process.argv.includes("--strict");

const MAX_WEBP_KB = 150;
const MAX_OG_KB = 350;

const code = fs.readFileSync(storyPath, "utf8");
const sandbox = {};
vm.createContext(sandbox);
vm.runInContext(
  code + "\n;globalThis.__EXPORT__ = { STORY: typeof STORY !== 'undefined' ? STORY : {} };",
  sandbox
);

const { STORY } = sandbox.__EXPORT__;
const referencedImages = new Set([
  "assets/images/bg_cover.webp",
  "assets/images/ch_create.webp",
  "assets/images/map_realm.webp",
  "assets/images/og_preview.png"
]);

Object.values(STORY.nodes || {}).forEach((node) => {
  if (node && typeof node.image === "string" && node.image.trim()) {
    referencedImages.add(node.image.trim());
  }
});

(STORY.prologueSlides || []).forEach((slide) => {
  if (slide && typeof slide.image === "string" && slide.image.trim()) {
    referencedImages.add(slide.image.trim());
  }
});

function readDimensions(filePath) {
  const buf = fs.readFileSync(filePath);
  const ext = path.extname(filePath).toLowerCase();

  if (ext === ".png" && buf.length >= 24 && buf.readUInt32BE(0) === 0x89504e47) {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20), format: "PNG" };
  }

  if (
    ext === ".webp" &&
    buf.length >= 30 &&
    buf.toString("ascii", 0, 4) === "RIFF" &&
    buf.toString("ascii", 8, 12) === "WEBP"
  ) {
    const chunk = buf.toString("ascii", 12, 16);
    if (chunk === "VP8X") {
      const width = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
      const height = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
      return { width, height, format: "WEBP-VP8X" };
    }
    if (chunk === "VP8L") {
      const bits = buf.readUInt32LE(21);
      return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1, format: "WEBP-VP8L" };
    }
    if (chunk === "VP8 " && buf[23] === 0x9d && buf[24] === 0x01 && buf[25] === 0x2a) {
      return {
        width: buf.readUInt16LE(26) & 0x3fff,
        height: buf.readUInt16LE(28) & 0x3fff,
        format: "WEBP-VP8"
      };
    }
  }

  return null;
}

let missingCount = 0;
let violationCount = 0;
let okCount = 0;

console.log("============================================================");
console.log(`  CROWN OF ASHES — ASSET & BUDGET CHECK (${strictMode ? "STRICT" : "STANDARD"})`);
console.log("============================================================");

for (const relPath of Array.from(referencedImages).sort()) {
  const absPath = path.join(rootDir, relPath);
  if (!fs.existsSync(absPath)) {
    missingCount += 1;
    const tag = strictMode ? "[FAIL]" : "[PEND]";
    console.log(`  ${tag} ${relPath.padEnd(34)} | Eksik (Faz 7'de eklenecek)`);
    continue;
  }

  const stat = fs.statSync(absPath);
  const sizeKb = stat.size / 1024;
  const isOg = relPath.endsWith("og_preview.png");
  const maxKb = isOg ? MAX_OG_KB : MAX_WEBP_KB;
  const dims = readDimensions(absPath);

  const issues = [];
  if (sizeKb > maxKb) issues.push(`Boyut asimi (${sizeKb.toFixed(1)} KB > ${maxKb} KB)`);
  if (!dims) issues.push("Bozuk veya taninmayan gorsel basligi");

  const dimLabel = dims ? `${dims.width}x${dims.height} (${(dims.width / dims.height).toFixed(2)})` : "N/A";
  if (issues.length > 0) {
    violationCount += 1;
    console.log(`  [FAIL] ${relPath.padEnd(34)} | ${sizeKb.toFixed(1).padStart(6)} KB | ${dimLabel} | ${issues.join("; ")}`);
  } else {
    okCount += 1;
    console.log(`  [OK]   ${relPath.padEnd(34)} | ${sizeKb.toFixed(1).padStart(6)} KB | ${dimLabel}`);
  }
}

console.log("------------------------------------------------------------");
console.log(`  Hazir: ${okCount} | Bekleyen: ${missingCount} | Bütce/Format Ihlali: ${violationCount}`);

if (violationCount > 0 || (strictMode && missingCount > 0)) {
  process.exit(1);
}