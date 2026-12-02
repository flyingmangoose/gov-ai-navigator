import { useEffect, useMemo, useRef, useState } from "react";
import raw from "./data/products.json";
import { track } from "./analytics";
import {
  BOOK_URL,
  BUYER_REVIEW_URL,
  CALIBER_URL,
  HOME_URL,
  LENSES,
  SUBSTACK_URL,
} from "./copy";
import type { Catalog, LensId } from "./types";
import { QuadrantChart } from "./components/QuadrantChart";
import { ProductDetail } from "./components/Detail";
import { ExtLink } from "./components/ExtLink";
import { Marker } from "./components/Marker";
import { ReportForm } from "./components/ReportForm";
import { matches, tieText } from "./select";
import type { ChartPoint } from "./chart/renderNavigatorChart";

const catalog = raw as Catalog;
const products = catalog.products;
const categories = catalog.categories;
const PIP_MAX = [3, 3, 2, 2] as const;

function BuyerReview({ className, location }: { className?: string; location: string }) {
  return (
    <a className={className ?? "btn solid"} href={BUYER_REVIEW_URL} onClick={() => track("buyer_review_click", { location })}>
      Book a 30-minute decision review
    </a>
  );
}

function Pips({ score }: { score: { buyability: number; sledAccess: number; verifiedScale: number; aiInProduction: number } }) {
  const values = [score.buyability, score.sledAccess, score.verifiedScale, score.aiInProduction];
  return (
    <div className="pips" aria-hidden="true">
      {values.map((value, index) => (
        <span key={index}>
          {Array.from({ length: PIP_MAX[index] }, (_, mark) => (
            <i key={mark} className={mark < value ? "on" : ""} />
          ))}
        </span>
      ))}
    </div>
  );
}

export function App() {
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [lensId, setLensId] = useState<LensId>("readiness");
  const [selected, setSelected] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const opened = useRef(false);
  const lens = LENSES.find((item) => item.id === lensId) ?? LENSES[0];
  const visible = products.filter((product) => matches(product, category, query));
  const selectedProduct = products.find((product) => product.name === selected) ?? null;
  const rankOne = products.find((product) => product.top10Rank === 1)?.name ?? null;
  const highlight = selected ?? rankOne;
  const top = products.filter((product) => product.top10Rank != null).sort((a, b) => (a.top10Rank ?? 0) - (b.top10Rank ?? 0));
  const plottedCount = products.filter((product) => product.plotted).length;
  const freshCount = products.filter((product) => !product.plotted).length;

  const points = useMemo<ChartPoint[]>(() => (
    visible
      .filter((product) => product.plotted && product.pos)
      .map((product) => ({
        name: product.name,
        short: product.shortName,
        rank: product.top10Rank,
        pos: product.pos![lens.id],
      }))
  ), [visible, lens.id]);

  useEffect(() => {
    const handle = window.setTimeout(() => {
      if (query.trim()) track("navigator_filter", { filter_type: "search", filter_value: query.trim().slice(0, 80) });
    }, 400);
    return () => window.clearTimeout(handle);
  }, [query]);

  useEffect(() => {
    if (!opened.current) return;
    if (selected) track("navigator_product_open", { product_name: selected });
  }, [selected]);

  function chooseCategory(next: string) {
    setCategory(next);
    track("navigator_filter", { filter_type: "category", filter_value: next });
  }

  function chooseLens(next: LensId) {
    setLensId(next);
    track("navigator_filter", { filter_type: "lens", filter_value: next });
  }

  function chooseProduct(name: string) {
    opened.current = true;
    setSelected(name);
    window.requestAnimationFrame(() => {
      document.getElementById("detail")?.scrollIntoView({ block: "nearest" });
    });
  }

  return (
    <>
      <a className="skip" href="#map">Skip to the map</a>
      <header className="top">
        <div className="wrap">
          <a href={HOME_URL}><img src="/avero-logo.png" alt="Avero Advisors" /></a>
          <div className="site">Start at Zero Government AI Navigator</div>
          <nav aria-label="Page">
            <a href="#map">Map</a>
            <a href="#top10">Top 10</a>
            <a href="#report">Report</a>
            <a href="#caliber">Caliber</a>
            <a href="#book">The book</a>
          </nav>
          <BuyerReview className="btn solid desk" location="nav" />
          <button className="menu" type="button" aria-expanded={menuOpen} aria-controls="nav-pop" onClick={() => setMenuOpen((open) => !open)}>
            <span aria-hidden="true" />
            <span className="sr-only">{menuOpen ? "Close menu" : "Open menu"}</span>
          </button>
        </div>
        <div id="nav-pop" className={menuOpen ? "nav-pop open" : "nav-pop"}>
          <a href="#map" onClick={() => setMenuOpen(false)}>Map</a>
          <a href="#top10" onClick={() => setMenuOpen(false)}>Top 10</a>
          <a href="#report" onClick={() => setMenuOpen(false)}>Report</a>
          <a href="#caliber" onClick={() => setMenuOpen(false)}>Caliber</a>
          <a href="#book" onClick={() => setMenuOpen(false)}>The book</a>
          <BuyerReview location="nav" />
        </div>
      </header>

      <section className="hero" id="map">
        <div className="wrap">
          <div className="left">
            <div className="intro">
              <div className="kicker">December 2026 edition <span>Last reviewed December 2, 2026</span></div>
              <h1>Start at Zero Government AI Navigator</h1>
              <p className="lede">
                I rechecked all 44 products against the FedRAMP and GovRAMP registries and the vendors' own pages. <b>The ten numbered points are the ones a state or local agency can most readily buy and use today.</b><span className="long"> Switch the lens to see what each will take and where you might get locked in.</span>
              </p>
            </div>
            <div className="after">
              <div className="ctas">
                <BuyerReview location="hero" />
                <a className="btn ghost" href="#top10">See the top 10</a>
              </div>
              <div className="stats">
                <div><b>{products.length}</b><span>products reviewed</span></div>
                <div><b>{plottedCount}</b><span>plotted on the map</span></div>
                <div><b>{freshCount}</b><span>new, not yet plotted</span></div>
              </div>
              <div className="byline">
                <img src="/assets/start-at-zero-book.jpg" alt="Start at Zero book cover" width={44} height={68} />
                <div>From the playbook in my book, <i>Start at Zero</i>.<br /><a href={BOOK_URL}>Get the book</a></div>
              </div>
            </div>
          </div>
          <div className="right">
            <div className="tabs" role="tablist" aria-label="Decision lenses">
              {LENSES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  className={item.id === lensId ? "tab on" : "tab"}
                  aria-selected={item.id === lensId}
                  onClick={() => chooseLens(item.id)}
                >
                  <b>{item.title}</b>
                  <span>{item.question}</span>
                </button>
              ))}
            </div>
            <QuadrantChart points={points} lens={lens} highlightName={highlight} onSelect={chooseProduct} />
            <div className="legend">
              <span><i className="k1" />Top 10, numbered by rank</span>
              <span><i className="k2" />Other plotted products</span>
              <span className="dsk"><i className="k3" />Selected</span>
              <span className="nyp">Not yet plotted: <b>Grok for Government, ElevenLabs for Government, Bland</b></span>
            </div>
            <ol className="mkey">
              {top.map((product) => (
                <li key={product.name}>
                  <button type="button" className={highlight === product.name ? "hl" : ""} onClick={() => chooseProduct(product.name)}>
                    <i>{product.top10Rank}</i>{product.shortName}
                  </button>
                </li>
              ))}
            </ol>
            {selectedProduct && (
              <div id="detail">
                <ProductDetail product={selectedProduct} tie={tieText(selectedProduct, products)} />
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="band" id="top10">
        <div className="wrap sec">
          <div className="sechead">
            <h2>The top 10 to buy and use today</h2>
            <p>Ranked on public evidence only: buyability, state and local access, verified scale and AI in production. No vendor pays to be here.</p>
          </div>
          <div className="t10">
            {top.map((product) => (
              <button key={product.name} type="button" className="row" data-product={product.name} onClick={() => chooseProduct(product.name)}>
                <div className="rk">{product.top10Rank}</div>
                <div>
                  <h3>{product.shortName}</h3>
                  <div className="m">{product.vendor} · {product.category}</div>
                  <div className="c">{product.complianceShort}</div>
                </div>
                <div className="sc">
                  <b>{product.score.total}<small> of 10</small></b>
                  <Pips score={product.score} />
                </div>
              </button>
            ))}
          </div>
          <p className="pipkey">Bars, left to right: buyability, state and local access, verified scale, AI in production.</p>
        </div>
      </section>

      <section className="band" id="all">
        <div className="wrap sec">
          <div className="sechead">
            <h2>All {catalog.productCount} products</h2>
            <p>Search or filter the same set that is on the map. Products without an approved position stay off the chart.</p>
          </div>
          <div className="toolbar">
            <label className="sr-only" htmlFor="product-search">Search products</label>
            <input id="product-search" className="search" type="search" placeholder="Search products, vendors, or compliance" value={query} onChange={(event) => setQuery(event.target.value)} />
            <div className="chips" role="group" aria-label="Categories">
              <button type="button" className="chip" aria-pressed={category === "All"} onClick={() => chooseCategory("All")}>All</button>
              {categories.map((item) => (
                <button key={item} type="button" className="chip" aria-pressed={category === item} onClick={() => chooseCategory(item)}>
                  <Marker category={item} categories={categories} />{item}
                </button>
              ))}
            </div>
          </div>
          <p className="meta">Showing {visible.length} of {catalog.productCount}.</p>
          {categories.map((item) => {
            const rows = visible.filter((product) => product.category === item).sort((a, b) => a.rankOverall - b.rankOverall);
            if (rows.length === 0) return null;
            return (
              <div key={item}>
                <h3 className="group-title">{item}</h3>
                {rows.map((product) => (
                  <button key={product.name} type="button" className="dir-btn" data-product={product.name} aria-pressed={selected === product.name} onClick={() => chooseProduct(product.name)}>
                    <Marker category={product.category} categories={categories} />
                    <span>
                      <strong>{product.name}</strong>
                      <span className="meta">{product.score.total} out of 10{product.plotted ? "" : " · Not yet plotted"}</span>
                    </span>
                  </button>
                ))}
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <div className="wrap sec">
          <div className="trio">
            <div id="caliber">
              <div className="eyebrow">How I evaluate these tools for clients</div>
              <h3>Caliber is the evidence behind every recommendation</h3>
              <p>When an agency asks me which of these to buy, I run the decision through Caliber. It starts from a library of more than 1,400 government requirements across 25 functional modules, so every score traces back to the requirement that produced it.</p>
              <p><ExtLink href={CALIBER_URL}>See how Caliber works</ExtLink></p>
            </div>
            <ReportForm />
            <div id="book">
              <div className="eyebrow">The book</div>
              <div className="book">
                <img src="/assets/start-at-zero-book.jpg" alt="Start at Zero book cover" width={104} height={160} />
                <div>
                  <h3>Start at Zero</h3>
                  <p>My playbook for leading high-stakes modernization in the age of AI.</p>
                  <p><a className="link" href={BOOK_URL}>Read Start at Zero</a></p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="cta" id="contact">
        <div className="wrap">
          <div>
            <h2>Talk to me before you buy</h2>
            <p>Bring the products you are weighing and the decision in front of you. I will walk you through what the map says.</p>
          </div>
          <div>
            <BuyerReview className="btn" location="contact" />
            <div className="contact">Abhijit Verekar, CEO, Avero Advisors</div>
          </div>
        </div>
      </section>
      <footer className="foot">
        <div className="wrap">
          <span>Positions are my independent December 2026 read. Confirm compliance status before you buy.</span>
          <span>
            <a href={HOME_URL}>Avero Advisors</a>
            {" · "}
            <a href={SUBSTACK_URL}>Start at Zero on Substack</a>
          </span>
        </div>
      </footer>
    </>
  );
}
