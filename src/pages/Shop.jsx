import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useStore } from "../store";
import { CATEGORIES, products } from "../data";
import { fromPrice } from "../pricing";
import { ProductCard } from "../components/Chrome";

const BANDS = [["Under ₦2m", 0, 2e6], ["₦2m – ₦10m", 2e6, 1e7], ["₦10m – ₦30m", 1e7, 3e7], ["₦30m+", 3e7, Infinity]];

export default function Shop() {
  const { cat } = useParams();
  const { rates } = useStore();
  const c = CATEGORIES.find((x) => x.key === cat);
  const [karat, setKarat] = useState(null);
  const [band, setBand] = useState(null);
  const [cond, setCond] = useState(null);
  const [sort, setSort] = useState("featured");

  const list = useMemo(() => {
    let l = products.filter((p) => (cat ? p.cat === cat : true));
    if (karat) l = l.filter((p) => p.karat === karat);
    if (cond) l = l.filter((p) => p.condition === cond);
    if (band) { const b = BANDS.find((x) => x[0] === band); l = l.filter((p) => { const v = fromPrice(p, rates); return v >= b[1] && v < b[2]; }); }
    const by = { low: (a, b) => fromPrice(a, rates) - fromPrice(b, rates), high: (a, b) => fromPrice(b, rates) - fromPrice(a, rates), heavy: (a, b) => (b.options?.at(-1).weight || 0) - (a.options?.at(-1).weight || 0) }[sort];
    return by ? [...l].sort(by) : l;
  }, [cat, karat, band, cond, sort, rates]);

  const isWatch = cat === "watches";
  return (
    <>
      <section className="shop-head">
        <div className="wrap">
          <div className="crumbs"><Link to="/">Home</Link>/<Link to="/shop">Shop</Link>{c && <>/<span>{c.name}</span></>}</div>
          <h1 className="h2" style={{ marginTop: 18 }}>{c ? c.name : <>All <em>jewellery</em></>}</h1>
          <p className="muted" style={{ marginTop: 10 }}>{c ? c.blurb : "Solid gold, priced at today's rate. Watches at today's naira rate."}</p>
          <nav className="tabs">
            <Link to="/shop" className={!cat ? "on" : ""}>All</Link>
            {CATEGORIES.map((x) => <Link key={x.key} to={`/shop/${x.key}`} className={cat === x.key ? "on" : ""}>{x.name}</Link>)}
          </nav>
        </div>
      </section>
      <section className="wrap">
        <div className="toolbar">
          <div className="chips">
            {!isWatch && [18, 21, 22, 24].map((k) => <button key={k} className={"chip" + (karat === k ? " on" : "")} onClick={() => setKarat(karat === k ? null : k)}>{k}k</button>)}
            {isWatch && ["Brand new", "Pre-owned"].map((k) => <button key={k} className={"chip" + (cond === k ? " on" : "")} onClick={() => setCond(cond === k ? null : k)}>{k}</button>)}
            {BANDS.map(([l]) => <button key={l} className={"chip" + (band === l ? " on" : "")} onClick={() => setBand(band === l ? null : l)}>{l}</button>)}
          </div>
          <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
            <span className="muted" style={{ fontSize: 13 }}>{list.length} pieces</span>
            <select className="select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
              <option value="featured">Featured</option><option value="low">Price, low to high</option><option value="high">Price, high to low</option>{!isWatch && <option value="heavy">Heaviest first</option>}
            </select>
          </div>
        </div>
        {list.length ? <div className="grid" style={{ paddingBottom: 110 }}>{list.map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}</div>
          : <div className="empty" style={{ paddingBottom: 110 }}><p className="h3">Nothing matches those filters</p><button className="btn ghost sm" onClick={() => { setKarat(null); setBand(null); setCond(null); }}>Clear filters</button></div>}
      </section>
    </>
  );
}
