import { useMemo } from "react";
import type { Lens } from "../copy";
import type { Product } from "../types";
import { Marker } from "./Marker";

const PLOT_WIDTH = 62;
const LABEL_X = 66;

function spreadTops(points: { name: string; y: number }[]): Map<string, number> {
  const items = points.map((point, index) => ({ ...point, index, top: 100 - point.y }));
  items.sort((a, b) => a.top - b.top || a.index - b.index);
  const gap = 8;
  for (let i = 1; i < items.length; i += 1) {
    const min = items[i - 1].top + gap;
    if (items[i].top < min) items[i].top = min;
  }
  if (items.length > 0) {
    const overflow = items[items.length - 1].top - 92;
    if (overflow > 0) {
      for (const item of items) item.top -= overflow;
    }
    if (items[0].top < 6) {
      const shift = 6 - items[0].top;
      const room = 92 - items[items.length - 1].top;
      const applied = Math.min(shift, Math.max(0, room));
      for (const item of items) item.top += applied;
    }
  }
  return new Map(items.map((item) => [item.name, item.top]));
}

export function ScatterChart({
  products,
  categories,
  lens,
  selected,
  hovered,
  onSelect,
  onHover,
}: {
  products: Product[];
  categories: string[];
  lens: Lens;
  selected: string | null;
  hovered: string | null;
  onSelect: (name: string) => void;
  onHover: (name: string | null) => void;
}) {
  const plotted = products.filter((product) => product.plotted && product.pos);
  const labeled = plotted.filter((product) => product.top10Rank != null);
  const crowded = new Set<string>();
  for (const left of plotted) {
    for (const right of plotted) {
      if (left.name === right.name || !left.pos || !right.pos) continue;
      const dx = ((left.pos[lens.id][0] - right.pos[lens.id][0]) / 100) * 360;
      const dy = ((left.pos[lens.id][1] - right.pos[lens.id][1]) / 100) * 560;
      if (Math.hypot(dx, dy) < 34) crowded.add(left.name);
    }
  }
  const tops = useMemo(
    () => spreadTops(labeled.map((product) => ({ name: product.name, y: product.pos![lens.id][1] }))),
    [labeled, lens.id],
  );

  return (
    <div className="chart-desktop">
      <p className="axis">Vertical axis: {lens.yLabel}. Higher is up.</p>
      <div className="chart-canvas">
        <div className="plot" aria-hidden="false">
          <div className="quad" />
          <div className="quad" />
          <div className="quad" />
          <div className="quad" />
          {plotted.map((product) => {
            const [x, y] = product.pos![lens.id];
            const pressed = selected === product.name;
            const near = product.top10Rank == null && (pressed || hovered === product.name);
            const marker = (
              <>
                <Marker category={product.category} categories={categories} />
                {near && (
                  <span className={`hover-label${x > 55 ? " left" : ""}`}>
                    {product.shortName}
                  </span>
                )}
              </>
            );
            if (crowded.has(product.name)) {
              return (
                <span
                  key={product.name}
                  className={pressed ? "point on" : "point"}
                  style={{ left: `${x}%`, top: `${100 - y}%` }}
                  aria-hidden="true"
                >
                  {marker}
                </span>
              );
            }
            return (
              <button
                key={product.name}
                type="button"
                className={pressed ? "point on" : "point"}
                style={{ left: `${x}%`, top: `${100 - y}%` }}
                aria-label={`${product.name}, ${product.category}`}
                aria-pressed={pressed}
                onClick={() => onSelect(product.name)}
              >
                {marker}
              </button>
            );
          })}
        </div>
        <svg className="leaders" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {labeled.map((product) => {
            const [x, y] = product.pos![lens.id];
            const top = tops.get(product.name) ?? 100 - y;
            return (
              <line
                key={product.name}
                x1={(x * PLOT_WIDTH) / 100}
                y1={100 - y}
                x2={LABEL_X}
                y2={top}
              />
            );
          })}
        </svg>
        <div className="label-col">
          {labeled.map((product) => {
            const top = tops.get(product.name) ?? 50;
            return (
              <button
                key={product.name}
                type="button"
                className="label-btn"
                style={{ top: `${top}%` }}
                aria-label={`${product.name}, ${product.category}, score ${product.score.total} out of 10`}
                aria-pressed={selected === product.name}
                onMouseEnter={() => onHover(product.name)}
                onMouseLeave={() => onHover(null)}
                onFocus={() => onHover(product.name)}
                onBlur={() => onHover(null)}
                onClick={() => onSelect(product.name)}
              >
                {product.shortName}
              </button>
            );
          })}
        </div>
      </div>
      <p className="axis">Horizontal axis: {lens.xLabel}. Higher is to the right.</p>
      <p className="meta">
        {lens.xDesc} {lens.yDesc}
      </p>
    </div>
  );
}
