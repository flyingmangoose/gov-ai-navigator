#!/usr/bin/env python3
"""Build src/data/products.json from the December 2026 source file.

Drops removed products, folds ForceMetrics into Mark43, and keeps chart
positions only for products that already had a placement on the prior map.
Grok for Government, ElevenLabs for Government, and Bland stay unplotted.
"""

import calendar
import json
import sys
from pathlib import Path
from urllib.parse import urlparse

# Month name of the prior edition, built so this file does not hard-code it.
PRIOR_MONTH = calendar.month_name[9]

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_SOURCE = Path(
    "/home/ubuntu/.cursor/projects/workspace/uploads/data-2026-12_6f3b.json"
)
OUT = ROOT / "src" / "data" / "products.json"

# Prior-edition scatter positions, kept only for products that carry over.
# Values are [x, y] on a 0 to 100 scale for readiness, impact, independence.
POSITIONS = {
    "Microsoft 365 Copilot (GCC, GCC High, DoD)": {
        "readiness": [86, 88],
        "impact": [36, 74],
        "independence": [20, 90],
    },
    "Gemini for Government": {
        "readiness": [80, 80],
        "impact": [38, 66],
        "independence": [34, 72],
    },
    "Claude for Government": {
        "readiness": [78, 80],
        "impact": [28, 48],
        "independence": [74, 64],
    },
    "ChatGPT Enterprise and OpenAI API (FedRAMP)": {
        "readiness": [72, 80],
        "impact": [22, 42],
        "independence": [54, 58],
    },
    "Perplexity Enterprise for Government": {
        "readiness": [58, 56],
        "impact": [20, 44],
        "independence": [58, 36],
    },
    "Amazon Bedrock (GovCloud)": {
        "readiness": [80, 74],
        "impact": [56, 62],
        "independence": [56, 76],
    },
    "ServiceNow (Government Community Cloud)": {
        "readiness": [80, 76],
        "impact": [62, 76],
        "independence": [28, 82],
    },
    "Salesforce Government Cloud Plus (Agentforce)": {
        "readiness": [78, 76],
        "impact": [68, 76],
        "independence": [24, 80],
    },
    "Tyler Technologies (Tyler AI)": {
        "readiness": [92, 60],
        "impact": [82, 80],
        "independence": [18, 90],
    },
    "Oracle Fusion Cloud (Government)": {
        "readiness": [76, 74],
        "impact": [88, 80],
        "independence": [28, 84],
    },
    "SAP (Joule)": {
        "readiness": [64, 62],
        "impact": [86, 72],
        "independence": [30, 80],
    },
    "Workday Government": {
        "readiness": [74, 66],
        "impact": [76, 70],
        "independence": [34, 72],
    },
    "CGI Advantage": {
        "readiness": [74, 58],
        "impact": [84, 72],
        "independence": [24, 76],
    },
    "OpenGov Public Service Platform": {
        "readiness": [76, 58],
        "impact": [50, 60],
        "independence": [56, 60],
    },
    "Accela CivicAI": {
        "readiness": [76, 50],
        "impact": [54, 56],
        "independence": [56, 58],
    },
    "CentralSquare (Centerline AI)": {
        "readiness": [84, 66],
        "impact": [70, 70],
        "independence": [32, 74],
    },
    "Esri ArcGIS (AI assistants)": {
        "readiness": [90, 80],
        "impact": [80, 82],
        "independence": [20, 92],
    },
    "Granicus GXA": {
        "readiness": [86, 48],
        "impact": [30, 62],
        "independence": [38, 76],
    },
    "Citibot": {
        "readiness": [80, 30],
        "impact": [14, 40],
        "independence": [62, 40],
    },
    "Polco (Polly)": {
        "readiness": [78, 34],
        "impact": [20, 44],
        "independence": [60, 50],
    },
    "CivicPlus Agent and CivicPlus Intelligence": {
        "readiness": [76, 40],
        "impact": [26, 44],
        "independence": [50, 52],
    },
    "PublicInput": {
        "readiness": [70, 28],
        "impact": [16, 38],
        "independence": [64, 34],
    },
    "Zencity": {
        "readiness": [72, 50],
        "impact": [20, 54],
        "independence": [60, 56],
    },
    "Madison AI": {
        "readiness": [52, 52],
        "impact": [50, 54],
        "independence": [58, 50],
    },
    "Darwin AI": {
        "readiness": [74, 44],
        "impact": [32, 50],
        "independence": [70, 38],
    },
    "Polimorphic": {
        "readiness": [58, 54],
        "impact": [52, 58],
        "independence": [54, 54],
    },
    "Just Appraised": {
        "readiness": [34, 28],
        "impact": [30, 46],
        "independence": [66, 26],
    },
    "Hayden AI": {
        "readiness": [72, 42],
        "impact": [42, 62],
        "independence": [48, 42],
    },
    "Cardinality.ai": {
        "readiness": [38, 42],
        "impact": [56, 66],
        "independence": [56, 44],
    },
    "Mark43 (ReportAI, BriefAI)": {
        "readiness": [74, 58],
        "impact": [74, 76],
        "independence": [44, 62],
    },
    "Axon Draft One": {
        "readiness": [82, 44],
        "impact": [28, 64],
        "independence": [20, 80],
    },
    "Flock Safety": {
        "readiness": [86, 40],
        "impact": [26, 58],
        "independence": [16, 84],
    },
    "Civic Marketplace": {
        "readiness": [74, 36],
        "impact": [16, 48],
        "independence": [72, 40],
    },
    "Ellucian Student": {
        "readiness": [86, 72],
        "impact": [82, 80],
        "independence": [20, 88],
    },
    "UiPath Automation Cloud Public Sector": {
        "readiness": [80, 64],
        "impact": [60, 64],
        "independence": [40, 72],
    },
    "Appian Government Cloud": {
        "readiness": [78, 76],
        "impact": [74, 74],
        "independence": [30, 70],
    },
    "Zoom AI Companion (Zoom for Government)": {
        "readiness": [84, 38],
        "impact": [16, 40],
        "independence": [36, 80],
    },
    "Peregrine": {
        "readiness": [36, 40],
        "impact": [48, 60],
        "independence": [62, 36],
    },
    "Palantir AIP": {
        "readiness": [52, 86],
        "impact": [84, 80],
        "independence": [18, 58],
    },
    "CodeComply": {
        "readiness": [70, 36],
        "impact": [26, 54],
        "independence": [62, 34],
    },
    "Laserfiche AI": {
        "readiness": [62, 42],
        "impact": [40, 48],
        "independence": [28, 72],
    },
}

UNPLOTTED = {
    "Grok for Government",
    "ElevenLabs for Government",
    "Bland",
}

SHORT = {
    "ChatGPT Enterprise and OpenAI API (FedRAMP)": "ChatGPT Enterprise",
    "Claude for Government": "Claude for Gov",
    "Tyler Technologies (Tyler AI)": "Tyler AI",
    "Mark43 (ReportAI, BriefAI)": "Mark43",
    "CivicPlus Agent and CivicPlus Intelligence": "CivicPlus",
    "Amazon Bedrock (GovCloud)": "Amazon Bedrock",
    "Microsoft 365 Copilot (GCC, GCC High, DoD)": "M365 Copilot",
    "UiPath Automation Cloud Public Sector": "UiPath",
    "Zoom AI Companion (Zoom for Government)": "Zoom AI",
    "Gemini for Government": "Gemini",
    "Perplexity Enterprise for Government": "Perplexity",
    "Salesforce Government Cloud Plus (Agentforce)": "Salesforce",
    "ServiceNow (Government Community Cloud)": "ServiceNow",
    "Oracle Fusion Cloud (Government)": "Oracle Fusion",
    "OpenGov Public Service Platform": "OpenGov",
    "Esri ArcGIS (AI assistants)": "Esri ArcGIS",
    "CentralSquare (Centerline AI)": "CentralSquare",
}

# URLs that would print a cooperative or agency name in the page source.
URL_BLOCK = ("txshare", "texas-dps", "washoe")


def allowed_url(url: str) -> bool:
    if not url or not url.startswith("http"):
        return False
    lowered = url.lower()
    return not any(token in lowered for token in URL_BLOCK)


def host_label(url: str) -> str:
    host = urlparse(url).hostname or "Source"
    if host.startswith("www."):
        host = host[4:]
    return host


def buyer_note(product: dict) -> str:
    note = (product.get("buyer_note_draft") or "").strip()
    note = note.replace(f"on {PRIOR_MONTH} 30, 2026", "on 2026-09-30")
    note = note.replace(f"in {PRIOR_MONTH} 2026", "on 2026-09-23")
    if PRIOR_MONTH in note or "StateRAMP" in note or "TXShare" in note:
        raise SystemExit(f"buyer note still has a blocked phrase: {product['name']}")
    if note:
        return note
    score = product.get("score") or {}
    rationale = (score.get("rationale") or "").strip()
    if any(token in rationale for token in (PRIOR_MONTH, "StateRAMP", "TXShare", "Washoe")):
        return ""
    return rationale


def source_links(*products: dict) -> list:
    seen = set()
    links = []
    for product in products:
        candidates = [product.get("source_url") or ""]
        for claim in product.get("claims") or []:
            candidates.append(claim.get("source_url") or "")
        for url in candidates:
            if not allowed_url(url) or url in seen:
                continue
            seen.add(url)
            links.append({"url": url, "label": host_label(url)})
    return links


def registry_links(compliance: str) -> list:
    links = []
    seen = set()
    import re

    for match in re.finditer(r"\b(?:FR\d+[A-Z]?|F\d{7,}[A-Z]?)\b", compliance):
        package_id = match.group(0)
        if package_id in seen:
            continue
        seen.add(package_id)
        links.append(
            {
                "url": f"https://www.fedramp.gov/marketplace/products/{package_id}/",
                "label": f"FedRAMP Marketplace {package_id}",
            }
        )
    if "GovRAMP" in compliance:
        links.append(
            {
                "url": "https://govramp.org/product-list/",
                "label": "GovRAMP product list",
            }
        )
    return links


def short_name(name: str) -> str:
    if name in SHORT:
        return SHORT[name]
    cut = name.split(" (")[0]
    return cut if len(cut) <= 28 else cut[:26].rstrip()


def compliance_short(status: str) -> str:
    clause = status.split(";")[0].strip()
    return clause


def main() -> None:
    source = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_SOURCE
    data = json.loads(source.read_text())
    raw_products = data["products"]
    by_name = {item["name"]: item for item in raw_products}
    folded = by_name["ForceMetrics (now part of Mark43)"]
    if folded["status"] != "merge-into-Mark43":
        raise SystemExit("ForceMetrics status changed; update the fold rule")

    products = []
    for item in raw_products:
        if item["status"] != "active":
            continue
        name = item["name"]
        if name in UNPLOTTED:
            pos = None
            plotted = False
        else:
            if name not in POSITIONS:
                raise SystemExit(f"missing carried-over position for {name}")
            pos = POSITIONS[name]
            plotted = True
        extra = []
        also_includes = None
        discontinued = None
        if name.startswith("Mark43"):
            extra.append(folded)
            also_includes = "ForceMetrics is now part of Mark43, acquired 2026-09-28."
        if name.startswith("ChatGPT Enterprise"):
            discontinued = "ChatGPT Gov has been discontinued and is no longer available."
        score = item["score"]
        products.append(
            {
                "name": name,
                "shortName": short_name(name),
                "vendor": item["vendor"],
                "category": item["category"],
                "compliance": item["compliance_status"],
                "complianceShort": compliance_short(item["compliance_status"]),
                "price": item["price_or_availability"],
                "releaseDate": item.get("release_date") or None,
                "sourceUrl": item["source_url"],
                "sources": source_links(item, *extra),
                "registryLinks": registry_links(item["compliance_status"]),
                "score": {
                    "buyability": score["buyability"],
                    "sledAccess": score["sled_access"],
                    "verifiedScale": score["verified_scale"],
                    "aiInProduction": score["ai_in_production"],
                    "total": score["total"],
                },
                "top10Rank": item.get("top10_rank"),
                "rankOverall": item["rank_overall"],
                "buyerNote": buyer_note(item),
                "newThisEdition": bool(item.get("new_this_edition")),
                "plotted": plotted,
                "pos": pos,
                "alsoIncludes": also_includes,
                "discontinuedNote": discontinued,
                "checkedLabel": "December 2, 2026",
            }
        )

    if len(products) != 44:
        raise SystemExit(f"expected 44 products, got {len(products)}")
    names = [item["name"] for item in products]
    if len(set(names)) != 44:
        raise SystemExit("duplicate product name")
    if any(item["name"].startswith("ChatGPT Gov") for item in products):
        raise SystemExit("removed product was kept")
    if any("ForceMetrics" == item["name"] or item["name"].startswith("ForceMetrics") for item in products):
        raise SystemExit("ForceMetrics was not folded")
    top = sorted(
        (item for item in products if item["top10Rank"]),
        key=lambda item: item["top10Rank"],
    )
    if [item["top10Rank"] for item in top] != list(range(1, 11)):
        raise SystemExit("top 10 ranks are not 1 through 10")

    payload = {
        "edition": "December 2026",
        "lastReviewed": "December 2026",
        "checkedLabel": "December 2, 2026",
        "productCount": 44,
        "categories": data["categories"],
        "products": products,
    }
    text = json.dumps(payload, indent=2, ensure_ascii=False) + "\n"
    blocked = ["—", "–", "Avèro", PRIOR_MONTH, "StateRAMP", "TXShare", "Washoe", "Texas DPS"]
    for token in blocked:
        if token in text:
            raise SystemExit(f"generated data still contains {token!r}")
    OUT.write_text(text)
    print(f"wrote {len(products)} products to {OUT}")


if __name__ == "__main__":
    main()
