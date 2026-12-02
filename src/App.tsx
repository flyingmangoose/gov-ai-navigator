import { useEffect, useState } from "react";
import raw from "./data/products.json";
import { track } from "./analytics";
import {
  BOOK_URL,
  BUYER_REVIEW_URL,
  CALIBER_BODY,
  CALIBER_URL,
  CHANGES,
  FEDRAMP_LIST,
  GOVRAMP_LIST,
  HERO_LEDE,
  HOME_URL,
  HOW_WE_RANK,
  LENSES,
  PHASE_ZERO,
  READOUT,
  SPEAKING_URL,
  SUBSTACK_URL,
} from "./copy";
import type { Catalog, LensId, Product } from "./types";
import { ScatterChart } from "./components/Chart";
import { ProductDetail } from "./components/Detail";
import { ExtLink } from "./components/ExtLink";
import { Marker } from "./components/Marker";
import { ReportForm } from "./components/ReportForm";
import { matches, quadrantGroups, tieText } from "./select";

const catalog = raw as Catalog;
const products = catalog.products;
const categories = catalog.categories;

function useWide(query = "(min-width: 960px)"): boolean {
  const [wide, setWide] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const onChange = () => setWide(media.matches);
    onChange();
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [query]);
  return wide;
}

function BuyerReview({ className, location }: { className: string; location: string }) {
  return (
    <a
      className={className}
      href={BUYER_REVIEW_URL}
      onClick={() => track("buyer_review_click", { location })}
    >
      Book a 30-minute decision review
    </a>
  );
}

export function App() {
  const wide = useWide();
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [lensId, setLensId] = useState<LensId>("readiness");
  const [selected, setSelected] = useState<string | null>(null);
  const [detailHost, setDetailHost] = useState<"top" | "explore" | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);

  const lens = LENSES.find((item) => item.id === lensId) ?? LENSES[0];
  const visible = products.filter((product) => matches(product, category, query));
  const selectedProduct = products.find((product) => product.name === selected) ?? null;
  const top = products
    .filter((product) => product.top10Rank != null)
    .sort((a, b) => (a.top10Rank ?? 0) - (b.top10Rank ?? 0));

  useEffect(() => {
    const handle = window.setTimeout(() => {
      if (query.trim()) track("navigator_filter", { filter_type: "search", filter_value: query.trim().slice(0, 80) });
    }, 400);
    return () => window.clearTimeout(handle);
  }, [query]);

  useEffect(() => {
    if (selected) track("navigator_product_open", { product_name: selected });
  }, [selected]);

  useEffect(() => {
    if (!wide || detailHost !== "top" || !selected) return;
    document.getElementById("product-detail")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [wide, detailHost, selected]);

  function chooseCategory(next: string) {
    setCategory(next);
    track("navigator_filter", { filter_type: "category", filter_value: next });
  }

  function chooseLens(next: LensId) {
    setLensId(next);
    track("navigator_filter", { filter_type: "lens", filter_value: next });
  }

  function openProduct(name: string, host: "top" | "explore") {
    if (selected === name && detailHost === host) {
      setSelected(null);
      setDetailHost(null);
      return;
    }
    setSelected(name);
    setDetailHost(host);
  }

  const unplotted = visible.filter((product) => !product.plotted);

  return (
    <>
      <a className="skip" href="#top-10">Skip to the top 10</a>
      <div id="masthead">
      <header className="site-header">
        <a className="logo-link" href={HOME_URL}>
          <img src="/avero-logo.png" alt="Avero Advisors" width={84} height={52} />
        </a>
        <div className="header-id">
          <p className="header-title">Government AI Navigator</p>
          <p className="pill">December 2026 edition</p>
          <p className="reviewed">Last reviewed: December 2026</p>
        </div>
        <a className="book-card" href={BOOK_URL}>
          <picture>
            <source srcSet="/assets/start-at-zero-cover.webp" type="image/webp" />
            <img src="/assets/start-at-zero-cover.jpg" alt="Start at Zero book cover" width={88} height={136} />
          </picture>
          <span>
            <span className="book-kicker">Start at Zero</span>
            <span className="book-action">Get the book</span>
          </span>
        </a>
      </header>

      <section className="hero" id="hero">
        <div className="wrap">
          <p className="kicker">December 2026 edition · Last reviewed: December 2026</p>
          <h1>Government AI Navigator</h1>
          <p className="lede">{HERO_LEDE}</p>
          <div className="hero-actions">
            <a className="btn-secondary" href="#top-10">See the top 10</a>
            <BuyerReview className="btn-secondary" location="hero" />
          </div>
        </div>
      </section>
      </div>

      <main>
      <section className="band" id="changes" aria-labelledby="changes-heading">
        <div className="wrap">
          <h2 id="changes-heading">What changed in this edition</h2>
          <div className="change-grid">
            {CHANGES.map((card) => (
              <article key={card.title} className="card">
                <h3>{card.title}</h3>
                <p>{card.body}</p>
                <ul className="link-list">
                  {card.links.map((link) => (
                    <li key={link.href}>
                      <ExtLink href={link.href}>{link.label}</ExtLink>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="band" id="top-10" aria-labelledby="top-heading">
        <div className="wrap">
          <h2 id="top-heading">Top 10 for state and local buyers</h2>
          <details className="how" open>
            <summary>How we rank</summary>
            <p>{HOW_WE_RANK}</p>
          </details>
          <ol className="top-list">
            {top.map((product) => {
              const tie = tieText(product, products);
              const open = !wide && selected === product.name && detailHost === "top";
              return (
                <li key={product.name} className="rank-card" data-product={product.name}>
                  <button
                    type="button"
                    className="rank-btn"
                    aria-expanded={selected === product.name}
                    aria-controls={wide ? "product-detail" : undefined}
                    onClick={() => openProduct(product.name, "top")}
                  >
                    <span className="rank-num">{product.top10Rank}</span>
                    <span>
                      <strong className="product-name">{product.name}</strong>
                      <span className="meta">{product.vendor} · {product.category}</span>
                      <span className="meta">{product.complianceShort}</span>
                      <span className="score-line">
                        Score {product.score.total} out of 10{tie ? `, ${tie}` : ""}
                      </span>
                    </span>
                  </button>
                  {product.buyerNote && <p className="one-line">{product.buyerNote}</p>}
                  <p className="source-line">
                    <ExtLink href={product.sourceUrl}>Source</ExtLink>
                  </p>
                  {open && <ProductDetail product={product} tie={tie} />}
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section className="band" id="explore" aria-labelledby="explore-heading">
        <div className="wrap">
          <h2 id="explore-heading">Explore all {catalog.productCount}</h2>
          <div className="lenses" role="tablist" aria-label="Decision lenses">
            {LENSES.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={item.id === lensId}
                className={item.id === lensId ? "lens on" : "lens"}
                onClick={() => chooseLens(item.id)}
              >
                {item.question}
                <span className="lens-title">{item.title}</span>
              </button>
            ))}
          </div>
          <div className="toolbar">
            <label className="sr-only" htmlFor="product-search">Search products</label>
            <input
              id="product-search"
              className="search"
              type="search"
              placeholder="Search products, vendors, or compliance"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <div className="chips" role="group" aria-label="Categories">
              <button type="button" className="chip" aria-pressed={category === "All"} onClick={() => chooseCategory("All")}>
                All
              </button>
              {categories.map((item) => (
                <button
                  key={item}
                  type="button"
                  className="chip"
                  aria-pressed={category === item}
                  onClick={() => chooseCategory(item)}
                >
                  <Marker category={item} categories={categories} />
                  {item}
                </button>
              ))}
            </div>
          </div>
          <p className="meta">Showing {visible.length} of {catalog.productCount}.</p>

          <div className="chart-layout">
            <div>
              <ScatterChart
                products={visible}
                categories={categories}
                lens={lens}
                selected={selected}
                hovered={hovered}
                onSelect={(name) => openProduct(name, "explore")}
                onHover={setHovered}
              />
              <div className="quad-legend">
                {(["tl", "tr", "bl", "br"] as const).map((key) => (
                  <div key={key}>
                    <h3>{lens.quads[key].name}</h3>
                    <p>{lens.quads[key].desc}</p>
                  </div>
                ))}
              </div>
              {unplotted.length > 0 && (
                <p className="flag">
                  Not yet plotted: {unplotted.map((product) => product.name).join(", ")}.
                </p>
              )}
              <p className="disclaimer">
                {READOUT}{" "}
                <ExtLink href={FEDRAMP_LIST}>FedRAMP Marketplace</ExtLink>
                {" · "}
                <ExtLink href={GOVRAMP_LIST}>GovRAMP product list</ExtLink>
              </p>
              <div className="callout">
                <h3>Before you buy</h3>
                <p>
                  {PHASE_ZERO.split("Start at Zero")[0]}
                  <ExtLink href={BOOK_URL}>Start at Zero</ExtLink>.
                </p>
              </div>

              <div className="mobile-groups">
                {visible.length === 0 && <p>No products match that search.</p>}
                {quadrantGroups(visible, lensId).map((group) => (
                  <div key={group.key}>
                    <h3 className="group-title">
                      {group.key === "unplotted" ? "Not yet plotted" : lens.quads[group.key].name}
                    </h3>
                    {group.items.map((product) => (
                      <ProductRow
                        key={product.name}
                        product={product}
                        categories={categories}
                        open={!wide && selected === product.name && detailHost === "explore"}
                        tie={tieText(product, products)}
                        onOpen={() => openProduct(product.name, "explore")}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>

            <aside className="side" id="product-detail">
              {selectedProduct ? (
                <ProductDetail product={selectedProduct} tie={tieText(selectedProduct, products)} />
              ) : (
                <div className="detail">
                  <h3>Product detail</h3>
                  <p>Select a product in the top 10, on the chart, or in the list.</p>
                </div>
              )}
              <div className="directory">
                <h3>All matching products</h3>
                {categories.map((item) => {
                  const rows = visible
                    .filter((product) => product.category === item)
                    .sort((a, b) => a.rankOverall - b.rankOverall);
                  if (rows.length === 0) return null;
                  return (
                    <div key={item}>
                      <p className="group-title">{item}</p>
                      {rows.map((product) => (
                        <button
                          key={product.name}
                          type="button"
                          className="dir-btn"
                          data-product={product.name}
                          aria-pressed={selected === product.name}
                          onClick={() => openProduct(product.name, "explore")}
                          onMouseEnter={() => setHovered(product.name)}
                          onMouseLeave={() => setHovered(null)}
                        >
                          <Marker category={product.category} categories={categories} />
                          <span>
                            <strong>{product.name}</strong>
                            <span className="meta">
                              {product.score.total} out of 10
                              {product.plotted ? "" : " · Not yet plotted"}
                            </span>
                          </span>
                        </button>
                      ))}
                    </div>
                  );
                })}
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className="band" id="caliber" aria-labelledby="caliber-heading">
        <div className="wrap">
          <article className="caliber">
            <p className="caliber-kicker">How I evaluate these tools for clients</p>
            <h2 id="caliber-heading">Caliber is the evidence behind every recommendation</h2>
            <p>{CALIBER_BODY}</p>
            <p>
              <ExtLink href={CALIBER_URL}>See how Caliber works</ExtLink>
            </p>
          </article>
        </div>
      </section>

      <ReportForm />

      <section className="paper contact" id="contact" aria-labelledby="contact-heading">
        <div className="wrap narrow">
          <h2 id="contact-heading">Talk to me before you buy</h2>
          <p className="contact-name">Abhijit Verekar, CEO, Avero Advisors</p>
          <p>
            <a href="mailto:av@averoadvisors.com">av@averoadvisors.com</a>
          </p>
          <p>
            <a href="tel:+18654153848">865-415-3848</a>
          </p>
          <ul className="link-list plain">
            <li>
              <ExtLink href={BOOK_URL}>Read Start at Zero, my playbook for government AI</ExtLink>
            </li>
            <li>
              <ExtLink href={SPEAKING_URL}>Book me to speak to your leadership team or conference</ExtLink>
            </li>
          </ul>
          <BuyerReview className="btn-primary" location="contact" />
        </div>
      </section>
      </main>

      <footer className="footer">
        <div className="wrap footer-row">
          <p>© 2026 Avero Advisors. Independent analysis. Not affiliated with any vendor listed.</p>
          <p className="footer-links">
            <ExtLink href={SUBSTACK_URL}>Start at Zero on Substack</ExtLink>
            {" · "}
            <ExtLink href={BOOK_URL}>The book</ExtLink>
            {" · "}
            <a href={HOME_URL}>averoadvisors.com</a>
          </p>
          <p>Data checked {catalog.checkedLabel} · {catalog.productCount} products</p>
        </div>
      </footer>
    </>
  );
}

function ProductRow({
  product,
  categories,
  open,
  tie,
  onOpen,
}: {
  product: Product;
  categories: string[];
  open: boolean;
  tie: string | null;
  onOpen: () => void;
}) {
  return (
    <div className="m-row" data-product={product.name}>
      <button type="button" className="rank-btn" aria-expanded={open} onClick={onOpen}>
        <Marker category={product.category} categories={categories} />
        <span>
          <strong className="product-name">{product.name}</strong>
          <span className="meta">
            {product.vendor} · {product.score.total} out of 10{tie ? `, ${tie}` : ""}
            {product.plotted ? "" : " · Not yet plotted"}
          </span>
        </span>
      </button>
      {open && <ProductDetail product={product} tie={tie} />}
    </div>
  );
}
