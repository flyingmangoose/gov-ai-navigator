export type LensId = "readiness" | "impact" | "independence";

export type Score = {
  buyability: number;
  sledAccess: number;
  verifiedScale: number;
  aiInProduction: number;
  total: number;
};

export type LinkItem = { url: string; label: string };

export type Product = {
  name: string;
  shortName: string;
  vendor: string;
  category: string;
  compliance: string;
  complianceShort: string;
  price: string;
  releaseDate: string | null;
  sourceUrl: string;
  sources: LinkItem[];
  registryLinks: LinkItem[];
  score: Score;
  top10Rank: number | null;
  rankOverall: number;
  buyerNote: string;
  newThisEdition: boolean;
  plotted: boolean;
  pos: Record<LensId, [number, number]> | null;
  alsoIncludes: string | null;
  discontinuedNote: string | null;
  checkedLabel: string;
};

export type Catalog = {
  edition: string;
  lastReviewed: string;
  checkedLabel: string;
  productCount: number;
  categories: string[];
  products: Product[];
};

export type QuadKey = "tl" | "tr" | "bl" | "br";
