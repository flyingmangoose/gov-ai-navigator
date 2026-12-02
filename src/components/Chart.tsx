import { useRef } from "react";
import type { MouseEvent } from "react";
import type { Lens } from "../copy";
import type { QuadKey } from "../types";
import type { Product } from "../types";
import { Marker } from "./Marker";

const QUAD_KEYS: QuadKey[] = ["tl", "tr", "bl", "br"];

function isCrowded(products: Product[], lensId: Lens["id"]): Set<string> {
  const crowded = new Set<string>();
  for (const left of products) {
    for (const right of products) {
      if (left.name === right.name || !left.pos || !right.pos) continue;
      const dx = ((left.pos[lensId][0] - right.pos[lensId][0]) / 100) * 280;
      const dy = ((left.pos[lensId][1] - right.pos[lensId][1]) / 100) * 280;
      if (Math.hypot(dx, dy) < 32) crowded.add(left.name);
    }
  }
  return crowded;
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
  const plotRef = useRef<HTMLDivElement>(null);
  const plotted = products.filter((product) => product.plotted && product.pos);
  const crowded = isCrowded(plotted, lens.id);

  function selectNearest(event: MouseEvent<HTMLDivElement>) {
    const rect = plotRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((rect.bottom - event.clientY) / rect.height) * 100;
    let best: Product | null = null;
    let bestDistance = 14;
    for (const product of plotted) {
      const [px, py] = product.pos![lens.id];
      const distance = Math.hypot(px - x, py - y);
      if (distance < bestDistance) {
        best = product;
        bestDistance = distance;
      }
    }
    if (best) onSelect(best.name);
  }

  return (
    <div className="chart-block">
      <p className="axis">
        Vertical axis: {lens.yLabel}, higher is up. Horizontal axis: {lens.xLabel}, higher is to the right.
      </p>
      <div className="chart-canvas">
        <div
          className="plot"
          ref={plotRef}
          onClick={selectNearest}
          role="group"
          aria-label={`${lens.question} Quadrant chart of ${plotted.length} plotted products.`}
        >
          {QUAD_KEYS.map((key) => (
            <div key={key} className={`quad quad-${key}`}>
              <span className="quad-name">{lens.quads[key].name}</span>
            </div>
          ))}
          {plotted.map((product) => {
            const [x, y] = product.pos![lens.id];
            const pressed = selected === product.name;
            const showName = pressed || hovered === product.name;
            const marker = (
              <>
                <Marker category={product.category} categories={categories} />
                {showName && (
                  <span className={`hover-label${x > 58 ? " left" : ""}`}>{product.shortName}</span>
                )}
              </>
            );
            const style = { left: `${x}%`, top: `${100 - y}%` };
            if (crowded.has(product.name)) {
              return (
                <span key={product.name} className={pressed ? "point on" : "point"} style={style} aria-hidden="true">
                  {marker}
                </span>
              );
            }
            return (
              <button
                key={product.name}
                type="button"
                className={pressed ? "point on" : "point"}
                style={style}
                aria-label={`${product.name}, ${product.category}, score ${product.score.total} out of 10`}
                aria-pressed={pressed}
                onMouseEnter={() => onHover(product.name)}
                onMouseLeave={() => onHover(null)}
                onFocus={() => onHover(product.name)}
                onBlur={() => onHover(null)}
                onClick={(event) => {
                  event.stopPropagation();
                  onSelect(product.name);
                }}
              >
                {marker}
              </button>
            );
          })}
        </div>
      </div>
      <p className="meta">
        {lens.xDesc} {lens.yDesc} Every plotted product is on this chart. Tap or select a point for the detail.
      </p>
    </div>
  );
}
