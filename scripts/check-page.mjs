import { spawn } from "child_process";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import puppeteer from "puppeteer-core";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const port = 4173;
const base = `http://127.0.0.1:${port}`;
const chrome = process.env.CHROME_PATH || "/usr/bin/google-chrome";
const axePath = path.join(root, "node_modules", "axe-core", "axe.min.js");
let shotDir = process.env.SHOT_DIR || "/opt/cursor/artifacts";
try {
  fs.mkdirSync(shotDir, { recursive: true });
} catch {
  shotDir = "/tmp/govai-shots";
  fs.mkdirSync(shotDir, { recursive: true });
}

const expected = JSON.parse(fs.readFileSync(path.join(root, "src/data/products.json"), "utf8")).products.map((item) => item.name);

function startServer() {
  const child = spawn("python3", ["-m", "http.server", String(port), "--bind", "127.0.0.1"], {
    cwd: root,
    stdio: ["ignore", "pipe", "pipe"],
  });
  return child;
}

async function waitForServer() {
  for (let i = 0; i < 40; i += 1) {
    try {
      const response = await fetch(base);
      if (response.ok) return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 150));
    }
  }
  throw new Error("server did not start");
}

async function audit(page, width, label) {
  await page.setViewport({ width, height: 900, deviceScaleFactor: 1 });
  await page.goto(base, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("h1");
  const report = await page.evaluate((names) => {
    const found = new Set([...document.querySelectorAll("[data-product]")].map((node) => node.getAttribute("data-product")));
    const missing = names.filter((name) => !found.has(name));
    const text = document.body.innerText;
    const blocked = ["\u2014", "\u2013", "Av\u00e8ro", "September", "StateRAMP", "TXShare", "Washoe"];
    const hits = blocked.filter((token) => text.includes(token) || document.documentElement.outerHTML.includes(token));
    const scroll = document.documentElement.scrollWidth - document.documentElement.clientWidth;
    const small = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT);
    while (walker.nextNode()) {
      const el = walker.currentNode;
      if (el.closest("script, style, noscript, svg")) continue;
      const direct = [...el.childNodes].some((node) => node.nodeType === 3 && node.textContent.trim());
      if (!direct) continue;
      const size = parseFloat(getComputedStyle(el).fontSize);
      if (size < 14) small.push({ tag: el.tagName, size, text: el.textContent.trim().slice(0, 80) });
    }
    return {
      count: found.size,
      missing,
      hits,
      scroll,
      small: small.slice(0, 12),
      hasReviewed: text.includes("Last reviewed December 2, 2026"),
      hasEdition: /december 2026 edition/i.test(text),
      hasUnplotted: text.includes("Not yet plotted"),
      hasRank: text.includes("The top 10 to buy and use today"),
      hasCaliber: text.includes("See how Caliber works"),
      hasContact: text.includes("Talk to me before you buy"),
      hasBook: text.includes("Book a 30-minute decision review"),
      hasGrok: text.includes("Grok for Government"),
      hasEleven: text.includes("ElevenLabs for Government"),
      hasBland: text.includes("Bland"),
    };
  }, expected);

  await page.addScriptTag({ path: axePath });
  const axe = await page.evaluate(async () => {
    const results = await window.axe.run(document, {
      resultTypes: ["violations"],
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] },
    });
    return results.violations.map((item) => ({
      id: item.id,
      impact: item.impact,
      nodes: item.nodes.slice(0, 3).map((node) => node.target.join(" ")),
      help: item.help,
    }));
  });

  const shots = [
    ["#map", `${label}-hero.png`],
    ["#top10", `${label}-top10.png`],
    ["#caliber", `${label}-caliber.png`],
    ["#contact", `${label}-contact.png`],
  ];
  for (const [selector, file] of shots) {
    const el = await page.$(selector);
    if (!el) throw new Error(`missing ${selector}`);
    await el.screenshot({ path: path.join(shotDir, file) });
  }
  const explore = await page.$("#explore");
  if (explore) await explore.screenshot({ path: `/tmp/govai-${label}-explore.png` });
  const reportSection = await page.$("#report");
  if (reportSection) await reportSection.screenshot({ path: `/tmp/govai-${label}-report.png` });
  return { label, width, report, axe };
}

const server = startServer();
try {
  await waitForServer();
  const robots = await fetch(`${base}/robots.txt`);
  const sitemap = await fetch(`${base}/sitemap.xml`);
  const icon = await fetch(`${base}/assets/avero-icon-32.png`);
  const cover = await fetch(`${base}/assets/start-at-zero-cover.webp`);
  const og = await fetch(`${base}/assets/og-image-2026-12.png`);
  const home = await fetch(base);
  const html = await home.text();
  const files = {
    robots: robots.status,
    sitemap: sitemap.status,
    sitemapBody: await sitemap.text(),
    icon: icon.status,
    cover: cover.status,
    og: og.status,
    ga: html.includes("G-EVM3WEX15K"),
    babel: /babel|unpkg|js\.hsforms\.net|raw\.githubusercontent/i.test(html),
  };
  const browser = await puppeteer.launch({
    executablePath: chrome,
    headless: "new",
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });
  const page = await browser.newPage();
  const desktop = await audit(page, 1280, "desktop");
  const mobile = await audit(page, 390, "mobile");
  await browser.close();
  const out = { files, desktop, mobile };
  fs.writeFileSync("/tmp/govai-check.json", JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 2));
  const problems = [];
  if (files.robots !== 200 || files.sitemap !== 200 || files.icon !== 200 || files.cover !== 200 || files.og !== 200) problems.push("static files");
  if (!files.ga || files.babel) problems.push("head tags");
  for (const view of [desktop, mobile]) {
    if (view.report.count !== 44 || view.report.missing.length) problems.push(`${view.label} products`);
    if (view.report.hits.length) problems.push(`${view.label} copy ${view.report.hits}`);
    if (view.report.scroll > 1) problems.push(`${view.label} horizontal scroll ${view.report.scroll}`);
    if (view.report.small.length) problems.push(`${view.label} small text`);
    if (view.axe.length) problems.push(`${view.label} axe ${view.axe.map((item) => item.id).join(",")}`);
    for (const key of ["hasReviewed", "hasEdition", "hasUnplotted", "hasRank", "hasCaliber", "hasContact", "hasBook", "hasGrok", "hasEleven", "hasBland"]) {
      if (!view.report[key]) problems.push(`${view.label} missing ${key}`);
    }
  }
  if (problems.length) {
    console.error("PROBLEMS", problems.join("; "));
    process.exit(1);
  }
  console.log("Page check passed.");
} finally {
  server.kill("SIGTERM");
}
