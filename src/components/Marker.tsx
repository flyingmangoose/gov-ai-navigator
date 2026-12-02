import type { ShapeName } from "../copy";
import { SHAPES } from "../copy";

const ORDER = SHAPES;

export function shapeFor(category: string, categories: string[]): ShapeName {
  const index = Math.max(0, categories.indexOf(category));
  return ORDER[index % ORDER.length];
}

export function Marker({ category, categories }: { category: string; categories: string[] }) {
  const kind = shapeFor(category, categories);
  return (
    <svg className={`marker marker-${kind}`} viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
      {kind === "circle" && <circle cx="8" cy="8" r="5.5" />}
      {kind === "square" && <rect x="3" y="3" width="10" height="10" />}
      {kind === "diamond" && <polygon points="8,1.5 14.5,8 8,14.5 1.5,8" />}
      {kind === "triangle" && <polygon points="8,2 14,14 2,14" />}
      {kind === "ring" && <circle cx="8" cy="8" r="5" />}
      {kind === "hex" && <polygon points="8,1.5 14,4.8 14,11.2 8,14.5 2,11.2 2,4.8" />}
      {kind === "plus" && (
        <>
          <rect x="6.5" y="2" width="3" height="12" />
          <rect x="2" y="6.5" width="12" height="3" />
        </>
      )}
      {kind === "bars" && (
        <>
          <rect x="2" y="8" width="3" height="6" />
          <rect x="6.5" y="4" width="3" height="10" />
          <rect x="11" y="6" width="3" height="8" />
        </>
      )}
    </svg>
  );
}
