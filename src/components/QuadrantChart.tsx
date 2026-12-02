import { useLayoutEffect, useRef } from "react";
import type { Lens } from "../copy";
import { renderNavigatorChart, type ChartPoint } from "../chart/renderNavigatorChart";

export function QuadrantChart({
  points,
  lens,
  highlightName,
  onSelect,
}: {
  points: ChartPoint[];
  lens: Lens;
  highlightName: string | null;
  onSelect: (name: string) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  useLayoutEffect(() => {
    const node = host.current;
    if (!node) return;
    const draw = () => {
      const width = node.clientWidth;
      if (width < 40) return;
      const compact = window.innerWidth <= 600;
      renderNavigatorChart(node, {
        width,
        height: compact ? 420 : 618,
        lens,
        products: points,
        highlightName,
        labels: !compact,
        guides: !compact,
        onSelect: (name) => onSelectRef.current(name),
      });
    };
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(node);
    return () => observer.disconnect();
  }, [points, lens, highlightName]);

  return <div className="chartbox" ref={host} />;
}
