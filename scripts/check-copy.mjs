import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const blocked = [
  "\u2014",
  "\u2013",
  "Av\u00e8ro",
  "September",
  "StateRAMP",
  "TXShare",
  "Washoe",
  "Texas DPS",
  "supply chain",
  "Inc. 5000",
];

const files = [];
function addTree(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) addTree(full);
    else if (/\.(html|css|js|json|txt|xml|md|tsx|ts)$/.test(entry.name)) files.push(full);
  }
}
addTree(path.join(root, "src"));
addTree(path.join(root, "static"));
addTree(path.join(root, "assets"));
for (const name of ["index.html", "README.md", "robots.txt", "sitemap.xml"]) {
  const full = path.join(root, name);
  if (fs.existsSync(full)) files.push(full);
}

let failed = false;
for (const file of files) {
  const text = fs.readFileSync(file, "utf8");
  for (const token of blocked) {
    if (text.includes(token)) {
      failed = true;
      console.error(`${path.relative(root, file)} contains ${JSON.stringify(token)}`);
    }
  }
}
if (failed) process.exit(1);
console.log(`Copy check passed (${files.length} files).`);
