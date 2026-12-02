import type { LensId, QuadKey } from "./types";

export const HOW_WE_RANK =
  "I rank products by how ready they are for a state or local agency to buy and use today, using only public evidence: FedRAMP and GovRAMP registry status, offers and contracts open to state and local governments, vendor-published adoption, and whether the AI features are generally available in the government offering. It is not a quality rating, and no vendor pays to be here. Every score links to its sources.";

export const HERO_LEDE =
  "I rechecked every product on this map against the FedRAMP and GovRAMP registries and the vendors' own pages in December 2026. Several products changed compliance status since the last edition, one was discontinued, and three new ones earned a place. Start with the ten that a state or local agency can most readily buy and use today, then explore all 44 by what you can buy, what it will take, and where you might get locked in.";

export const PHASE_ZERO =
  "Have you done Phase Zero? Clean data, a usable policy, the right purchasing vehicle and an executive sponsor will do more for you than another pilot. The playbook is in Start at Zero.";

export const READOUT =
  "Positions are my independent December 2026 read. Compliance status changes often, so confirm it on the FedRAMP Marketplace, the GovRAMP product list or the vendor's current page before you buy.";

export const CALIBER_BODY =
  "When an agency asks me which of these products to buy, I run that decision through Caliber, the platform my team built to carry an engagement from discovery to vendor scoring to implementation health on a single record. It starts from a library of more than 1,400 government requirements across 25 functional modules, so every score traces back to the requirement that produced it and the agency ends up with a record it can hand to an auditor or a losing vendor. You will not find Caliber on this map, because it is not for sale. It is the method I use to read the map, and every agency that works with Avero gets the full benefit of it.";

export const BUYER_REVIEW_URL = "https://startatzero.averoadvisors.com/?utm_source=site&utm_medium=email&utm_campaign=decision-review&utm_content=govai-navigator";
export const BOOK_URL = "https://startatzero.averoadvisors.com/";
export const SPEAKING_URL = "https://verekar.com/speaking";
export const SUBSTACK_URL = "https://avavero.substack.com";
export const HOME_URL = "https://averoadvisors.com/";
export const CALIBER_URL = "https://averocaliber.averoadvisors.com";
export const FEDRAMP_LIST = "https://www.fedramp.gov/marketplace/products/";
export const GOVRAMP_LIST = "https://govramp.org/product-list/";

export type Lens = {
  id: LensId;
  question: string;
  title: string;
  xLabel: string;
  yLabel: string;
  xDesc: string;
  yDesc: string;
  quads: Record<QuadKey, { name: string; desc: string }>;
};

export const LENSES: Lens[] = [
  {
    id: "readiness",
    question: "Can I buy it, and what does it do?",
    title: "Readiness and capability",
    xLabel: "Government readiness",
    yLabel: "Capability depth",
    xDesc: "FedRAMP or GovRAMP where it is publicly documented, cooperative vehicles, and state and local references.",
    yDesc: "Narrow point solution toward a broad platform.",
    quads: {
      tl: { name: "High potential, high risk", desc: "Powerful, procurement still hard for state and local buyers." },
      tr: { name: "Government-ready leaders", desc: "Strong capability and a path to buy." },
      bl: { name: "Emerging bets", desc: "Early, thin state and local track record." },
      br: { name: "Safe but limited", desc: "Easy to buy, narrow use." },
    },
  },
  {
    id: "impact",
    question: "What will it take, and what will I get?",
    title: "Complexity and impact",
    xLabel: "Implementation complexity",
    yLabel: "Mission impact",
    xDesc: "Plug and play toward deep integration and change management.",
    yDesc: "Staff efficiency toward resident or student outcomes.",
    quads: {
      tl: { name: "Quick wins", desc: "High impact, faster to stand up." },
      tr: { name: "Strategic transformers", desc: "High impact, major investment." },
      bl: { name: "Easy adds", desc: "Simple to deploy, incremental value." },
      br: { name: "Heavy lifts", desc: "Hard to implement, limited payoff." },
    },
  },
  {
    id: "independence",
    question: "Am I getting locked in?",
    title: "Independence and maturity",
    xLabel: "Vendor independence",
    yLabel: "Government market maturity",
    xDesc: "Proprietary and hard to leave, toward portable data and alternatives.",
    yDesc: "Emerging toward established at state and local scale.",
    quads: {
      tl: { name: "Established but locked", desc: "Proven, expensive to unwind." },
      tr: { name: "Open and proven", desc: "Mature with a realistic exit." },
      bl: { name: "Risky bets", desc: "New and proprietary." },
      br: { name: "Flexible but unproven", desc: "Open, thin state and local history." },
    },
  },
];

export const QUAD_ORDER: QuadKey[] = ["tl", "tr", "bl", "br"];

export type ChangeCard = {
  title: string;
  body: string;
  links: { href: string; label: string }[];
};

export const CHANGES: ChangeCard[] = [
  {
    title: "Three products joined the map",
    body: "Grok for Government, ElevenLabs for Government, and Bland are on the list for the first time. Their positions on the three lenses are not approved yet, so they show in the lists as not yet plotted.",
    links: [
      { href: "https://www.fedramp.gov/marketplace/products/FR2618542150/", label: "Grok for Government source" },
      { href: "https://www.fedramp.gov/marketplace/products/FR2628647238/", label: "ElevenLabs source" },
      { href: "https://www.fedramp.gov/marketplace/products/FR2628647242/", label: "Bland source" },
    ],
  },
  {
    title: "ChatGPT Gov is discontinued",
    body: "OpenAI's January 2025 announcement now says the ChatGPT Gov offering has been discontinued and is no longer available. It is removed from this map. The certified offering here is ChatGPT Enterprise and the OpenAI API.",
    links: [
      { href: "https://openai.com/global-affairs/introducing-chatgpt-gov/", label: "OpenAI discontinuation notice" },
    ],
  },
  {
    title: "Claude for Government is generally available",
    body: "Claude for Government is generally available as of 2026-09-30 inside a FedRAMP High boundary. An October 2026 GSA agreement extends a 40% discount to state, local, tribal and territorial governments.",
    links: [
      { href: "https://www.anthropic.com/news/expanding-partnership-gsa", label: "Anthropic GSA announcement" },
    ],
  },
  {
    title: "Perplexity is now Moderate",
    body: "Perplexity Enterprise for Government moved from FedRAMP 20x Class B (Low) to Class C (Moderate). The marketplace status was updated on 2026-10-28.",
    links: [
      { href: "https://www.fedramp.gov/marketplace/products/FR2604643715/", label: "Perplexity FedRAMP listing" },
    ],
  },
  {
    title: "Mark43 now includes ForceMetrics",
    body: "Mark43 acquired ForceMetrics on 2026-09-28. ReportAI and BriefAI are generally available, and the public safety platform holds FedRAMP Class D (High) and GovRAMP Authorized High.",
    links: [
      { href: "https://mark43.com/press/mark43-acquires-forcemetrics/", label: "Mark43 acquisition announcement" },
      { href: "https://mark43.com/press/mark43-sets-the-standard-for-responsible-ai-in-public-safety-with-reportai-and-briefai/", label: "ReportAI and BriefAI announcement" },
      { href: "https://www.fedramp.gov/marketplace/products/FR2235965777/", label: "Mark43 FedRAMP listing" },
    ],
  },
  {
    title: "Compliance corrections worth a second look",
    body: "Gemini for Government is FedRAMP Class B (Low), not High. Flock Safety has its own FedRAMP 20x Class B (Low) certification. Tyler Federal Cloud Platform is FedRAMP Class C as of 2026-08-25, and Tyler has not stated that Tyler AI runs inside it. Esri lists ArcGIS AI assistants as beta and outside the FedRAMP authorization. Laserfiche is GovRAMP Pending, still not Authorized.",
    links: [
      { href: "https://www.fedramp.gov/marketplace/products/FR2604952026/", label: "Gemini FedRAMP listing" },
      { href: "https://www.fedramp.gov/marketplace/products/FR2527955211/", label: "Flock Safety FedRAMP listing" },
      { href: "https://www.fedramp.gov/marketplace/products/FR2220654178/", label: "Tyler FedRAMP listing" },
      { href: "https://content.esri.com/resources/enterprisegis/esri_fedramp_authorized_services.pdf", label: "Esri FedRAMP services list" },
      { href: "https://govramp.org/product-list/", label: "GovRAMP product list" },
    ],
  },
];

export const SHAPES = [
  "circle",
  "square",
  "diamond",
  "triangle",
  "ring",
  "hex",
  "plus",
  "bars",
] as const;

export type ShapeName = (typeof SHAPES)[number];
