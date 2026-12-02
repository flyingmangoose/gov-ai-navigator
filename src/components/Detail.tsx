import type { Product } from "../types";
import { ExtLink } from "./ExtLink";

export function ProductDetail({ product, tie }: { product: Product; tie: string | null }) {
  const seen = new Set(product.registryLinks.map((link) => link.url));
  const sources = product.sources.filter((link) => !seen.has(link.url));
  return (
    <div className="detail">
      <h3>{product.name}</h3>
      <p className="meta">
        {product.vendor} · {product.category}
        {product.newThisEdition ? " · New this edition" : ""}
      </p>
      <p className="score-line">
        Score {product.score.total} out of 10{tie ? `, ${tie}` : ""}. Buyability {product.score.buyability} of 3.
        State and local access {product.score.sledAccess} of 3. Verified scale {product.score.verifiedScale} of 2.
        AI in production {product.score.aiInProduction} of 2.
      </p>
      {!product.plotted && <p className="flag">Not yet plotted</p>}
      <h4>Compliance</h4>
      <p>{product.compliance}</p>
      {product.registryLinks.length > 0 && (
        <ul className="link-list">
          {product.registryLinks.map((link) => (
            <li key={link.url}>
              <ExtLink href={link.url}>{link.label}</ExtLink>
            </li>
          ))}
        </ul>
      )}
      <h4>Price or availability</h4>
      <p>{product.price}</p>
      {product.releaseDate && (
        <>
          <h4>Key dates</h4>
          <p>{product.releaseDate}</p>
        </>
      )}
      {product.buyerNote && (
        <>
          <h4>Buyer note</h4>
          <p>{product.buyerNote}</p>
        </>
      )}
      {product.alsoIncludes && <p>{product.alsoIncludes}</p>}
      {product.discontinuedNote && <p>{product.discontinuedNote}</p>}
      {product.newThisEdition && (
        <p>
          New this edition.{" "}
          <ExtLink href={product.sourceUrl}>Source</ExtLink>
        </p>
      )}
      {sources.length > 0 && (
        <>
          <h4>Sources</h4>
          <ul className="link-list">
            {sources.map((link) => (
              <li key={link.url}>
                <ExtLink href={link.url}>{link.label}</ExtLink>
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="meta">Checked {product.checkedLabel}</p>
    </div>
  );
}
