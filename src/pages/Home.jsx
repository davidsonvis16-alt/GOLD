import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useStore } from "../store";
import { CATEGORIES, products, IMG, STORE } from "../data";
import { perGram, naira, PURITY, WORK } from "../pricing";
import { ProductCard, waLink } from "../components/Chrome";

const pick = (ids) => ids.map((id) => products.find((p) => p.id === id));

export default function Home() {
  const { rates } = useStore();
  return (
    <>
      <section className="hero2">
        <div className="img"><img src={IMG("hero-cuban")} alt="18k Miami Cuban link chain" /></div>
        <div className="txt">
          <h1 className="h1">Gold, priced <em>by the gram.</em></h1>
          <p className="lead">Solid gold chains, bangles and Swiss watches from Tejuosho. Weighed in front of you and certified in your name.</p>
          <Link to="/shop" className="link">Shop jewellery</Link>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2 className="h2" style={{ textAlign: "center", marginBottom: 48 }}>Shop by category</h2>
          <div className="cats">
            {CATEGORIES.map((c) => (
              <Link key={c.key} to={`/shop/${c.key}`} className="cat">
                <div className="ph"><img src={IMG(c.img)} alt={c.name} loading="lazy" /></div>
                <div className="meta"><div><b>{c.name}</b><span>{c.blurb}</span></div><ArrowRight size={16} strokeWidth={1.25} /></div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="sec-head"><h2 className="h2">The heavy ones</h2><Link to="/shop/chains" className="link">All chains</Link></div>
          <div className="grid">{pick(["c1", "c2", "b3", "c4"]).map((p) => <ProductCard key={p.id} p={p} />)}</div>
        </div>
      </section>

      <section className="split" style={{ borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)" }}>
        <div className="media"><img src={IMG("moonphase")} alt="Gold perpetual calendar watch in its box" loading="lazy" /></div>
        <div className="copy">
          <h2 className="h2">Swiss watches</h2>
          <p className="lead">Serial numbers checked with the maker, movements opened and timed. Box, papers and warranty are listed on every watch, new or pre-owned.</p>
          <Link to="/shop/watches" className="link" style={{ justifySelf: "start", alignSelf: "start" }}>Shop watches</Link>
        </div>
      </section>

      <section className="section">
        <div className="wrap"><div className="grid">{pick(["w1", "w2", "w3", "w4"]).map((p) => <ProductCard key={p.id} p={p} />)}</div></div>
      </section>

      <RateBoard />

      <section className="section">
        <div className="wrap" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "56px 32px" }}>
          {[["bullion-pile", "Sell or swap your gold", "Old, broken or unworn. Get a quote online, then take cash or put it towards something new.", "/sell", "Get a quote"],
            ["display-tray", "Verify a certificate", "Every piece has a numbered certificate. Check the karat, weight and date of sale here.", "/verify", "Check a number"],
            ["heritage-bangles", "Pay small small", "40% today, the rest over 60 days. The price is frozen and the piece is kept in your name.", "/shop", "Choose a piece"]].map(([img, t, d, to, cta]) => (
            <Link key={t} to={to} style={{ display: "grid", gap: 16, alignContent: "start" }}>
              <div style={{ aspectRatio: "4/3", overflow: "hidden", background: "var(--paper-2)" }}><img src={IMG(img, 1)} alt="" loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div>
              <h3 className="h3">{t}</h3>
              <p className="muted">{d}</p>
              <span className="link" style={{ justifySelf: "start" }}>{cta}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="split" style={{ borderTop: "1px solid var(--line)" }}>
        <div className="media"><img src={IMG("store-interior")} alt="Inside the showroom" loading="lazy" /></div>
        <div className="copy">
          <h2 className="h2">Visit the showroom</h2>
          <p className="lead">{STORE.address}</p>
          <div className="muted" style={{ display: "grid", gap: 4 }}>
            {STORE.hours.map(([d, h]) => <span key={d}>{d}: {h}</span>)}
            <a href={`mailto:${STORE.email}`} style={{ color: "var(--ink)", textDecoration: "underline", marginTop: 8 }}>{STORE.email}</a>
          </div>
          <div style={{ display: "flex", gap: 28, flexWrap: "wrap", marginTop: 8 }}>
            <a className="link" href={waLink("Hello, I'd like to book a private viewing at the Tejuosho showroom.")} target="_blank" rel="noreferrer">Book a viewing</a>
            <a className="link" href="https://maps.google.com/?q=Tejuosho+Shopping+Complex+Surulere+Lagos" target="_blank" rel="noreferrer">Get directions</a>
          </div>
        </div>
      </section>
    </>
  );
}

function RateBoard() {
  const { rates } = useStore();
  const [k, setK] = useState(18);
  const [g, setG] = useState(50);
  const cost = g * (perGram(rates, k) + WORK.chains);
  return (
    <section className="section green-sec board-light" id="rate">
      <div className="wrap board">
        <div style={{ display: "grid", gap: 22 }}>
          <h2 className="h2">Today's gold rate</h2>
          <p className="muted" style={{ maxWidth: 460 }}>Set each morning from the world gold price and the naira. Every price on this site follows it.</p>
          <div className="board-table num">
            {[24, 22, 21, 18].map((kk) => (
              <div className="board-row" key={kk}>
                <span className="k">{kk}k<small>{(PURITY[kk] * 100).toFixed(1)}% pure</small></span>
                <span className="v">{naira(perGram(rates, kk))}<small style={{ fontSize: 13, color: "var(--muted)" }}>/g</small></span>
                <span className="b">We buy at {naira(perGram(rates, kk) * rates.buyback)}</span>
              </div>
            ))}
          </div>
        </div>
        <div style={{ background: "#fff", border: "1px solid var(--line)", padding: "clamp(24px, 4vw, 44px)", display: "grid", gap: 22 }}>
          <h3 className="h3">What would it cost?</h3>
          <div className="chips">{[18, 21, 22, 24].map((x) => <button key={x} className={"chip" + (x === k ? " on" : "")} onClick={() => setK(x)}>{x}k</button>)}</div>
          <div style={{ display: "grid", gap: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}><span className="muted">Weight</span><b className="num">{g}g</b></div>
            <input type="range" min="5" max="300" value={g} onChange={(e) => setG(+e.target.value)} style={{ accentColor: "#16130F", width: "100%" }} />
          </div>
          <div style={{ borderTop: "1px solid var(--line)", paddingTop: 18 }}>
            <span className="muted" style={{ fontSize: 13 }}>A {g}g {k}k chain today</span>
            <div className="num" style={{ font: "500 clamp(34px, 4vw, 46px)/1.15 var(--serif)" }}>{naira(cost)}</div>
            <span className="muted" style={{ fontSize: 12.5 }}>Gold {naira(g * perGram(rates, k))}, workmanship {naira(g * WORK.chains)}</span>
          </div>
          <Link to="/shop/chains" className="btn">See chains</Link>
        </div>
      </div>
    </section>
  );
}
