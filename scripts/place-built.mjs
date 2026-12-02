import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const assetsRoot = path.join(root, "assets");

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

const KEEP = new Set([
  "og-image.png",
  "og-image-2026-12.png",
  "start-at-zero-cover.webp",
  "start-at-zero-cover.jpg",
  "avero-icon-32.png",
  "avero-icon-180.png",
  "avero-icon-512.png",
]);

function cleanGenerated(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      cleanGenerated(full);
      if (fs.readdirSync(full).length === 0) fs.rmdirSync(full);
    } else if (!KEEP.has(entry.name)) {
      fs.unlinkSync(full);
    }
  }
}

function copyFile(from, to) {
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
}

if (!fs.existsSync(path.join(dist, "index.html"))) {
  console.error("dist/index.html is missing. Run vite build first.");
  process.exit(1);
}

cleanGenerated(assetsRoot);
copyFile(path.join(dist, "index.html"), path.join(root, "index.html"));
for (const name of ["robots.txt", "sitemap.xml", "avero-logo.png"]) {
  const from = path.join(dist, name);
  if (fs.existsSync(from)) copyFile(from, path.join(root, name));
}
for (const file of walk(path.join(dist, "assets"))) {
  const rel = path.relative(path.join(dist, "assets"), file);
  copyFile(file, path.join(assetsRoot, rel));
}
console.log("Copied the precompiled site to the repo root.");
