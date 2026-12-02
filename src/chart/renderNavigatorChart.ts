import type { Lens } from "../copy";

export type ChartPoint = {
  name: string;
  short: string;
  rank: number | null;
  pos: [number, number];
};

type Box = { x1: number; x2: number; y1: number; y2: number; dot?: boolean; top?: boolean; guide?: boolean };

const NS = "http://www.w3.org/2000/svg";

function el(tag: string, attrs: Record<string, string | number>, parent?: Element, text?: string) {
  const node = document.createElementNS(NS, tag);
  for (const key of Object.keys(attrs)) node.setAttribute(key, String(attrs[key]));
  if (text != null) node.textContent = text;
  parent?.appendChild(node);
  return node;
}

function measure(text: string, font: string) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return text.length * 7;
  ctx.font = font;
  return ctx.measureText(text).width;
}

function boxOverlap(a: Box, b: Box) {
  const x = Math.max(0, Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1));
  const y = Math.max(0, Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1));
  return x * y;
}

function segBox(p: { x: number; y: number }, q: { x: number; y: number }, b: Box) {
  for (let t = 0.15; t <= 0.85; t += 0.1) {
    const x = p.x + (q.x - p.x) * t;
    const y = p.y + (q.y - p.y) * t;
    if (x > b.x1 && x < b.x2 && y > b.y1 && y < b.y2) return true;
  }
  return false;
}

function segsCross(a: { x: number; y: number }, b: { x: number; y: number }, c: { x: number; y: number }, d: { x: number; y: number }) {
  const o = (p: { x: number; y: number }, q: { x: number; y: number }, r: { x: number; y: number }) =>
    Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x));
  return o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b);
}

export function renderNavigatorChart(
  host: HTMLElement,
  cfg: {
    width: number;
    height: number;
    lens: Lens;
    products: ChartPoint[];
    highlightName: string | null;
    labels: boolean;
    guides: boolean;
    onSelect: (name: string) => void;
  },
) {
  const width = cfg.width;
  const height = cfg.height;
  const pad = cfg.labels ? { l: 30, r: 2, t: 2, b: 30 } : { l: 20, r: 1, t: 1, b: 22 };
  const plotW = width - pad.l - pad.r;
  const plotH = height - pad.t - pad.b;
  const sx = (value: number) => pad.l + (value / 100) * plotW;
  const sy = (value: number) => pad.t + (1 - value / 100) * plotH;
  const svg = el("svg", {
    width,
    height,
    viewBox: `0 0 ${width} ${height}`,
    class: "nav-chart",
    role: "img",
    "aria-label": `Quadrant chart, ${cfg.lens.title}. ${cfg.lens.xLabel} across, ${cfg.lens.yLabel} up.`,
  });
  host.replaceChildren(svg);
  const group = (name: string) => el("g", { class: name }, svg);

  const quads = group("quads");
  const midX = sx(50);
  const midY = sy(50);
  el("rect", { x: pad.l, y: pad.t, width: midX - pad.l, height: midY - pad.t, class: "q q-tl" }, quads);
  el("rect", { x: midX, y: pad.t, width: pad.l + plotW - midX, height: midY - pad.t, class: "q q-tr" }, quads);
  el("rect", { x: pad.l, y: midY, width: midX - pad.l, height: pad.t + plotH - midY, class: "q q-bl" }, quads);
  el("rect", { x: midX, y: midY, width: pad.l + plotW - midX, height: pad.t + plotH - midY, class: "q q-br" }, quads);

  const grid = group("grid");
  for (const value of [10, 20, 30, 40, 60, 70, 80, 90]) {
    el("line", { x1: sx(value), x2: sx(value), y1: pad.t, y2: pad.t + plotH, class: "gl" }, grid);
    el("line", { y1: sy(value), y2: sy(value), x1: pad.l, x2: pad.l + plotW, class: "gl" }, grid);
  }
  el("rect", { x: pad.l, y: pad.t, width: plotW, height: plotH, class: "frame" }, grid);
  el("line", { x1: midX, x2: midX, y1: pad.t, y2: pad.t + plotH, class: "mid" }, grid);
  el("line", { y1: midY, y2: midY, x1: pad.l, x2: pad.l + plotW, class: "mid" }, grid);

  const axes = group("axes");
  const axisFont = cfg.labels ? "600 11px 'Public Sans'" : "600 11px 'Public Sans'";
  const axisGap = cfg.labels ? 22 : 16;
  el("text", { x: pad.l + plotW, y: pad.t + plotH + axisGap, class: "axt", "text-anchor": "end", style: `font:${axisFont}` }, axes, `${cfg.lens.xLabel}, higher to the right \u2192`);
  el("text", { x: pad.l, y: pad.t + plotH + axisGap, class: "axt dim", "text-anchor": "start", style: `font:${axisFont}` }, axes, "Lower");
  const yx = pad.l - axisGap + 8;
  el("text", { x: yx, y: pad.t, class: "axt", "text-anchor": "end", transform: `rotate(-90 ${yx} ${pad.t})`, style: `font:${axisFont}` }, axes, `${cfg.lens.yLabel}, higher is up \u2192`);
  el("text", { x: yx, y: pad.t + plotH, class: "axt dim", "text-anchor": "start", transform: `rotate(-90 ${yx} ${pad.t + plotH})`, style: `font:${axisFont}` }, axes, "Lower");

  const corners = group("corners");
  const cornerFont = cfg.labels ? "700 11px 'Public Sans'" : "700 11px 'Public Sans'";
  const cornerSize = 11;
  const inset = cfg.labels ? 14 : 8;
  const track = 0.11;
  const obstacles: Box[] = [];
  const spots = {
    tl: [pad.l + inset, pad.t + inset, "start"],
    tr: [pad.l + plotW - inset, pad.t + inset, "end"],
    bl: [pad.l + inset, pad.t + plotH - inset, "start"],
    br: [pad.l + plotW - inset, pad.t + plotH - inset, "end"],
  } as const;
  for (const key of ["tl", "tr", "bl", "br"] as const) {
    const [x, y, anchor] = spots[key];
    const name = cfg.lens.quads[key].name.toUpperCase();
    const top = key[0] === "t";
    const maxWidth = cfg.labels ? 220 : 108;
    const words = name.split(" ");
    const lines: string[] = [];
    let line = "";
    const textWidth = (value: string) => measure(value, cornerFont) + value.length * track * cornerSize;
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (line && textWidth(next) > maxWidth) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    if (line) lines.push(line);
    const lineHeight = 14;
    const nameY = top ? y + cornerSize : y - (lines.length - 1) * lineHeight;
    const text = el("text", { x, y: nameY, class: `corner c-${key}`, "text-anchor": anchor, style: `font:${cornerFont};letter-spacing:${track}em` }, corners);
    lines.forEach((part, index) => el("tspan", { x, dy: index ? lineHeight : 0 }, text, part));
    if (cfg.labels) {
      const descY = top ? nameY + lines.length * lineHeight + 4 : nameY - 16;
      el("text", { x, y: descY, class: "cdesc", "text-anchor": anchor, style: "font:400 12px 'Public Sans'" }, corners, cfg.lens.quads[key].desc);
    }
    const widthOf = measure(name, cornerFont) + name.length * track * cornerSize;
    const x1 = anchor === "start" ? x : x - widthOf;
    const x2 = anchor === "start" ? x + widthOf : x;
    obstacles.push(key[0] === "t"
      ? { x1: x1 - 6, x2: x2 + 6, y1: y - 6, y2: y + 36 }
      : { x1: x1 - 6, x2: x2 + 6, y1: y - 36, y2: y + 6 });
  }

  const topR = cfg.labels ? 11 : 8.5;
  const dotR = cfg.labels ? 4.5 : 3.6;
  const gap = cfg.labels ? 1.5 : 1;
  const points = cfg.products.map((product) => {
    const [vx, vy] = product.pos;
    return { product, tx: sx(vx), ty: sy(vy), x: sx(vx), y: sy(vy), r: product.rank ? topR : dotR, top: product.rank != null };
  });
  for (let iteration = 0; iteration < 400; iteration += 1) {
    for (let i = 0; i < points.length; i += 1) {
      for (let j = i + 1; j < points.length; j += 1) {
        const a = points[i];
        const b = points[j];
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        let distance = Math.hypot(dx, dy);
        const need = a.r + b.r + gap;
        if (distance < need) {
          if (distance < 0.01) { dx = (i % 2 ? 1 : -1) * 0.7; dy = 0.7; distance = 1; }
          const push = (need - distance) / 2;
          const ux = dx / distance;
          const uy = dy / distance;
          const weight = a.top && !b.top ? 0.25 : !a.top && b.top ? 1.75 : 1;
          a.x -= ux * push * weight;
          a.y -= uy * push * weight;
          b.x += ux * push * (2 - weight);
          b.y += uy * push * (2 - weight);
        }
      }
    }
    for (const point of points) {
      point.x += (point.tx - point.x) * 0.04;
      point.y += (point.ty - point.y) * 0.04;
    }
  }

  const dots = group("dots");
  for (const point of points.filter((item) => !item.top)) {
    el("circle", { cx: point.x.toFixed(1), cy: point.y.toFixed(1), r: point.r, class: "dot" }, dots);
  }
  for (const point of points) obstacles.push({ x1: point.x - point.r - 2, x2: point.x + point.r + 2, y1: point.y - point.r - 2, y2: point.y + point.r + 2, dot: true, top: point.top });

  const tops = points.filter((point) => point.top).sort((a, b) => (a.product.rank ?? 0) - (b.product.rank ?? 0));
  const highlight = points.find((point) => point.product.name === cfg.highlightName) ?? tops.find((point) => point.product.rank === 1) ?? null;
  const guides = group("guides");
  if (highlight && cfg.guides) {
    el("line", { x1: highlight.x, x2: highlight.x, y1: highlight.y + highlight.r, y2: pad.t + plotH, class: "guide" }, guides);
    el("line", { x1: pad.l, x2: highlight.x - highlight.r, y1: highlight.y, y2: highlight.y, class: "guide" }, guides);
    const [vx, vy] = highlight.product.pos;
    const tagFont = "700 11px 'Public Sans'";
    const xWidth = measure(String(vx), tagFont) + 12;
    const xTag = el("g", { class: "gtag" }, guides);
    el("rect", { x: highlight.x - xWidth / 2, y: pad.t + plotH - 20, width: xWidth, height: 18, rx: 2 }, xTag);
    el("text", { x: highlight.x, y: pad.t + plotH - 7, "text-anchor": "middle" }, xTag, String(vx));
    const yWidth = measure(String(vy), tagFont) + 12;
    const yTag = el("g", { class: "gtag" }, guides);
    el("rect", { x: pad.l + 2, y: highlight.y - 9, width: yWidth, height: 18, rx: 2 }, yTag);
    el("text", { x: pad.l + 2 + yWidth / 2, y: highlight.y + 4, "text-anchor": "middle" }, yTag, String(vy));
    obstacles.push({ x1: highlight.x - 1.5, x2: highlight.x + 1.5, y1: highlight.y, y2: pad.t + plotH, guide: true });
    obstacles.push({ x1: pad.l, x2: highlight.x, y1: highlight.y - 1.5, y2: highlight.y + 1.5, guide: true });
  }

  const defs = el("defs", {}, svg);
  const bloom = el("radialGradient", { id: "bloom" }, defs);
  for (const [offset, opacity] of [[0, 0.85], [0.42, 0.5], [0.62, 0.24], [0.82, 0.07], [1, 0]] as const) {
    el("stop", { offset, "stop-color": "#F28A35", "stop-opacity": opacity }, bloom);
  }
  const core = el("radialGradient", { id: "core", cx: "38%", cy: "32%", r: "75%" }, defs);
  el("stop", { offset: 0, "stop-color": "#EE8A45" }, core);
  el("stop", { offset: 1, "stop-color": "#CF6624" }, core);
  const blooms = group("blooms");
  for (const point of tops) {
    el("circle", { cx: point.x.toFixed(1), cy: point.y.toFixed(1), r: point.r + (cfg.labels ? 15 : 9), fill: "url(#bloom)", class: "bloom" }, blooms);
  }
  const dotsNode = svg.querySelector("g.dots");
  if (dotsNode) svg.insertBefore(blooms, dotsNode);

  const labels = group("labels");
  if (cfg.labels) {
    const font = "600 12.5px 'Public Sans'";
    const size = 12.5;
    const bounds = { x1: pad.l + 4, x2: pad.l + plotW - 4, y1: pad.t + 4, y2: pad.t + plotH - 4 };
    const placed: { q: typeof tops[number]; b: Box; near: { x: number; y: number }; lead: boolean }[] = [];
    for (const point of tops) {
      const txt = point.product.short;
      const tw = measure(txt, font);
      const th = size + 4;
      let best: { cost: number; b: Box; near: { x: number; y: number }; lead: boolean } | null = null;
      for (const rad of [point.r + 5, point.r + 14, point.r + 26, point.r + 40, point.r + 58, point.r + 80]) {
        for (let angle = 0; angle < 360; angle += 15) {
          const rads = (angle * Math.PI) / 180;
          const ax = point.x + Math.cos(rads) * rad;
          const ay = point.y + Math.sin(rads) * rad;
          const cos = Math.cos(rads);
          const sin = Math.sin(rads);
          const bx = cos > 0.35 ? ax : cos < -0.35 ? ax - tw : ax - tw / 2;
          const by = sin > 0.35 ? ay : sin < -0.35 ? ay - th : ay - th / 2;
          const box = { x1: bx, x2: bx + tw, y1: by, y2: by + th };
          let cost = rad;
          if (box.x1 < bounds.x1 || box.x2 > bounds.x2 || box.y1 < bounds.y1 || box.y2 > bounds.y2) cost += 1e6;
          for (const obstacle of obstacles) {
            const overlap = boxOverlap(box, obstacle);
            if (overlap) cost += obstacle.guide ? 400 : overlap * (obstacle.dot ? (obstacle.top ? 400 : 30) : 1000);
          }
          const near = { x: Math.max(box.x1, Math.min(point.x, box.x2)), y: Math.max(box.y1, Math.min(point.y, box.y2)) };
          const lead = rad > point.r + 8;
          if (lead) {
            for (const other of placed) {
              if (segBox(point, near, other.b)) cost += 3000;
              if (other.lead && segsCross(point, near, other.q, other.near)) cost += 3000;
            }
          }
          if (!best || cost < best.cost) best = { cost, b: box, near, lead };
        }
      }
      if (!best) continue;
      placed.push({ q: point, b: best.b, near: best.near, lead: best.lead });
      if (best.lead) {
        const dx = best.near.x - point.x;
        const dy = best.near.y - point.y;
        const distance = Math.hypot(dx, dy) || 1;
        el("line", { x1: point.x + (dx / distance) * (point.r + 1.5), y1: point.y + (dy / distance) * (point.r + 1.5), x2: best.near.x, y2: best.near.y, class: "leader" }, labels);
      }
      const cls = `lbl${highlight && point === highlight ? " is-hl" : ""}`;
      el("text", { x: best.b.x1, y: best.b.y1 + size * 0.92, class: cls, style: `font:${font}` }, labels, txt);
    }
  }

  const markers = group("tops");
  for (const point of tops) {
    const wrap = el("g", { class: highlight === point ? "is-hl" : "" }, markers);
    if (highlight === point) el("circle", { cx: point.x, cy: point.y, r: point.r + 5, class: "halo" }, wrap);
    el("circle", { cx: point.x.toFixed(1), cy: point.y.toFixed(1), r: point.r, class: "tdot" }, wrap);
    el("text", { x: point.x.toFixed(1), y: (point.y + 3.6).toFixed(1), "text-anchor": "middle", class: "num" }, wrap, String(point.product.rank));
  }
  if (highlight && !highlight.top) {
    el("circle", { cx: highlight.x, cy: highlight.y, r: highlight.r + 5, class: "halo" }, markers);
  }

  svg.addEventListener("click", (event) => {
    const rect = svg.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * width;
    const y = ((event.clientY - rect.top) / rect.height) * height;
    let best: (typeof points)[number] | null = null;
    let bestDistance = 28;
    for (const point of points) {
      const distance = Math.hypot(point.x - x, point.y - y);
      if (distance < bestDistance) {
        best = point;
        bestDistance = distance;
      }
    }
    if (best) cfg.onSelect(best.product.name);
  });
}
