import { QUAD_ORDER } from "./copy";
import type { LensId, Product, QuadKey } from "./types";

export function tieText(product: Product, all: Product[]): string | null {
  const count = all.filter((item) => item.score.total === product.score.total).length;
  return count > 1 ? `tied at ${product.score.total}` : null;
}

export function matches(product: Product, category: string, query: string): boolean {
  if (category !== "All" && product.category !== category) return false;
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  const hay = [product.name, product.vendor, product.category, product.compliance, product.buyerNote, product.price]
    .join(" ")
    .toLowerCase();
  return hay.includes(needle);
}

export function quadOf(product: Product, lens: LensId): QuadKey | "unplotted" {
  if (!product.pos) return "unplotted";
  const [x, y] = product.pos[lens];
  const top = y >= 50;
  const right = x >= 50;
  if (top && !right) return "tl";
  if (top && right) return "tr";
  if (!top && !right) return "bl";
  return "br";
}

export function byScore(a: Product, b: Product): number {
  if (a.score.total !== b.score.total) return b.score.total - a.score.total;
  if (a.score.buyability !== b.score.buyability) return b.score.buyability - a.score.buyability;
  if (a.score.verifiedScale !== b.score.verifiedScale) return b.score.verifiedScale - a.score.verifiedScale;
  if (a.score.sledAccess !== b.score.sledAccess) return b.score.sledAccess - a.score.sledAccess;
  return a.name.localeCompare(b.name);
}

export function quadrantGroups(products: Product[], lens: LensId): { key: QuadKey | "unplotted"; items: Product[] }[] {
  const groups: { key: QuadKey | "unplotted"; items: Product[] }[] = QUAD_ORDER.map((key) => ({
    key,
    items: products.filter((product) => quadOf(product, lens) === key).sort(byScore),
  }));
  groups.push({
    key: "unplotted",
    items: products.filter((product) => !product.plotted).sort(byScore),
  });
  return groups.filter((group) => group.items.length > 0);
}
