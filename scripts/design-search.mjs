// Read-only query of the bundled UI UX Pro Max catalog. No network or subprocesses.
import { readFileSync } from "node:fs";

const terms = process.argv.slice(2).join(" ").trim().toLowerCase().split(/\s+/).filter(Boolean);
if (!terms.length) {
  console.error("Usage: node scripts/design-search.mjs <English terms>");
  process.exitCode = 2;
} else {
  const path = new URL("../docs/skills/ui-ux-pro-max/guide.json", import.meta.url);
  const rows = JSON.parse(readFileSync(path, "utf8"));
  const hits = [];
  for (const [file, id, ...values] of rows) {
    const label = [file, ...values.slice(0, 2)].join(" ").toLowerCase();
    const body = [label, ...values].join(" ").toLowerCase();
    if (!terms.every((term) => body.includes(term))) continue;
    hits.push({
      score: terms.filter((term) => label.includes(term)).length,
      text: file + ".csv #" + id + "  " + values.join(" | "),
    });
  }
  hits.sort((a, b) => b.score - a.score);
  for (const hit of hits.slice(0, 8)) console.log(hit.text);
  if (!hits.length) console.log("No match. Try a shorter English search.");
}
