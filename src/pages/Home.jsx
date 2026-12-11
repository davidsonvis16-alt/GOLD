import { useState } from "react";
import { Link } from "react-router-dom";
import { Scale, ShieldCheck, RefreshCcw, Truck, ArrowRight, MapPin, Clock, CalendarCheck, Wallet, Mail } from "lucide-react";
import { useStore } from "../store";
import { CATEGORIES, products, IMG, STORE } from "../data";
import { perGram, naira, priceOf, PURITY, WORK } from "../pricing";
import { ProductCard, Reveal, waLink } from "../components/Chrome";
import { Seal } from "../components/Logo";

export default function Home() {
  const { rates } = useStore();
  const cuban = products.find((p) => p.id === "c1");
  const heavy = ["c1", "c2", "b3", "c4"].map((id) => products.find((p) => p.id === id));
  const watches = ["w1", "w2", "w3", "w4"].map((id) => products.find((p) => p.id === id));
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <Reveal><span className="eyebrow">Tejuosho · Surulere · Lagos</span></Reveal>
          <Reveal delay={.08}><h1 className="h1">Gold, priced<br /><em>by the gram.</em></h1></Reveal>
          <Reveal delay={.16}><p className="lead">Solid chains, bangles and Swiss watches. Weighed in front of you, priced at today's rate, and certified with a number you can check online.</p></Reveal>
          <Reveal delay={.24} style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Link to="/shop" className="btn">Shop jewellery</Link>
            <Link to="/sell" className="btn ghost">Sell or swap gold</Link>
          </Reveal>
          <Reveal delay={.32} className="stats num">
            <div><b>{naira(perGram(rates, 18))}</b><span>18k per gram today</span></div>
            <div><b>{Math.round(rates.buyback * 100)}%</b><span>of rate paid on buy-back</span></div>
            <div><b>Same day</b><span>insured delivery in Lagos</span></div>
          </Reveal>
        </div>
        <div className="hero-media">
          <img src={IMG("rope-5")} alt="18k rope chain resting on its box" style={{ objectPosition: "center 35%" }} />
          <Link to="/p/c1" className="hero-tag">
            <img src={IMG("cuban-8", 1)} alt="" />
            <div style={{ display: "grid", gap: 3 }}>
              <span className="eyebrow">Most wanted</span>
              <b style={{ font: "500 20px/1.1 var(--serif)" }}>Miami Cuban, 8mm · 64g</b>
              <span className="num" style={{ fontSize: 13, fontWeight: 600 }}>{naira(priceOf(cuban, rates, 1).total)} today</span>
            </div>
          </Link>
        </div>
      </section>

      <section className="wrap">
        <div className="promises">
          <div><Scale size={22} strokeWidth={1.4} /><b>Weighed in front of you</b><p>Every piece lists its grams. On delivery or in store, we put it on the scale with you.</p></div>
          <div><ShieldCheck size={22} strokeWidth={1.4} /><b>A certificate you can check</b><p>Karat, weight and serial, registered to you. Verify it on this site any time.</p></div>
          <div><RefreshCcw size={22} strokeWidth={1.4} /><b>We buy it back</b><p>Bring any piece from us and get {Math.round(rates.buyback * 100)}% of the day's gold rate in cash, or more as swap credit.</p></div>
          <div><Truck size={22} strokeWidth={1.4} /><b>Insured to your door</b><p>Same day in Lagos. Sealed and insured to all 36 states and Abuja.</p></div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="sec-head"><div><span className="eyebrow">The collections</span><h2 className="h2">Find your <em>weight</em></h2></div><Link to="/shop" className="link">Everything <ArrowRight size={14} /></Link></div>
          <div className="cats">
            {CATEGORIES.map((c, i) => (
              <Reveal key={c.key} delay={(i % 3) * .06} className="cat">
                <Link to={`/shop/${c.key}`} className="ph"><img src={IMG(c.img)} alt={c.name} loading="lazy" /></Link>
                <Link to={`/shop/${c.key}`} className="meta"><div><b>{c.name}</b><span>{c.blurb}</span></div><ArrowRight size={18} strokeWidth={1.4} /></Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <RateBoard />

      <section className="section">
        <div className="wrap">
          <div className="sec-head"><div><span className="eyebrow">The heavy ones</span><h2 className="h2">Pieces people <em>notice</em></h2></div><Link to="/shop/chains" className="link">All chains <ArrowRight size={14} /></Link></div>
          <div className="grid">{heavy.map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}</div>
        </div>
      </section>

      <section className="split ivory-sec">
        <div className="media"><img src={IMG("moonphase")} alt="Gold moonphase watch in its box" loading="lazy" /></div>
        <div className="copy">
          <Reveal><span className="eyebrow">Watches</span></Reveal>
          <Reveal delay={.06}><h2 className="h2">Swiss watches,<br /><em>checked twice.</em></h2></Reveal>
          <Reveal delay={.12}><p className="lead">Serial numbers checked against the maker. Movement opened and timed. Box, papers and warranty listed honestly on every watch, brand new or pre-owned.</p></Reveal>
          <Reveal delay={.18} className="marquee-list"><span>Hublot</span> Omega <span>IWC</span> Corum <span>Rolex</span> Cartier</Reveal>
          <Reveal delay={.24}><Link to="/shop/watches" className="btn">Shop watches</Link></Reveal>
        </div>
      </section>

      <section className="section tight">
        <div className="wrap"><div className="grid">{watches.map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}</div></div>
      </section>

      <section className="split green-sec">
        <div className="copy">
          <Reveal><span className="eyebrow light">We buy · We swap</span></Reveal>
          <Reveal delay={.06}><h2 className="h2">Old gold is<br /><em>still gold.</em></h2></Reveal>
          <Reveal delay={.12}><p className="lead" style={{ color: "#CFC6B2" }}>Broken chain, one earring, a bangle you no longer wear. Get a quote in seconds, then take cash the same day or put it towards something new.</p></Reveal>
          <Reveal delay={.18} style={{ display: "flex", gap: 12, flexWrap: "wrap" }}><Link to="/sell" className="btn gold">Get a quote</Link><Link to="/sell#swap" className="btn light">How swap works</Link></Reveal>
        </div>
        <div className="media"><img src={IMG("bullion-pile")} alt="Gold bars and coins" loading="lazy" /></div>
      </section>

      <section className="section">
        <div className="wrap" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 22 }}>
          <Reveal className="panel" style={{ display: "grid", gap: 16, padding: 36 }}>
            <Wallet size={24} strokeWidth={1.4} color="var(--gold)" />
            <h3 className="h3">Pay small small</h3>
            <p className="muted">Pay 40% today and the balance in two parts over 60 days. Your piece is weighed, tagged with your name and kept in our vault until it is yours. The price does not move.</p>
            <Link to="/shop" className="link" style={{ justifySelf: "start" }}>Choose a piece <ArrowRight size={14} /></Link>
          </Reveal>
          <Reveal delay={.08} className="panel" style={{ display: "grid", gap: 16, padding: 36 }}>
            <ShieldCheck size={24} strokeWidth={1.4} color="var(--gold)" />
            <h3 className="h3">Is it really gold?</h3>
            <p className="muted">Every piece leaves with a numbered certificate. Type the number in and see the karat, the weight and the day it was sold. Buying second-hand from someone? Check it first.</p>
            <Link to="/verify" className="link" style={{ justifySelf: "start" }}>Verify a certificate <ArrowRight size={14} /></Link>
          </Reveal>
        </div>
      </section>

      <section className="split ivory-sec">
        <div className="media"><img src={IMG("store-interior")} alt="Inside the showroom" loading="lazy" /></div>
        <div className="copy">
          <Reveal><span className="eyebrow">The showroom</span></Reveal>
          <Reveal delay={.06}><h2 className="h2">Come and <em>hold it.</em></h2></Reveal>
          <Reveal delay={.12} style={{ display: "grid", gap: 14 }}>
            <p style={{ display: "flex", gap: 12 }}><MapPin size={18} color="var(--gold)" style={{ flex: "none", marginTop: 3 }} />{STORE.address}</p>
            <p style={{ display: "flex", gap: 12 }}><Clock size={18} color="var(--gold)" style={{ flex: "none", marginTop: 3 }} />{STORE.hours.map((h) => h.join(" ")).join(" · ")}</p>
            <p style={{ display: "flex", gap: 12 }}><Mail size={18} color="var(--gold)" style={{ flex: "none", marginTop: 3 }} /><a href={`mailto:${STORE.email}`} style={{ textDecoration: "underline" }}>{STORE.email}</a></p>
          </Reveal>
          <Reveal delay={.18}><iframe title="Map" src="https://maps.google.com/maps?q=Tejuosho%20Shopping%20Complex%20Ojuelegba%20Road%20Surulere%20Lagos&z=15&output=embed" style={{ width: "100%", height: 220, border: "1px solid var(--line)", filter: "grayscale(.6)" }} loading="lazy" /></Reveal>
          <Reveal delay={.24} style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <a className="btn" href={waLink("Hello, I'd like to book a private viewing at the Tejuosho showroom.")} target="_blank" rel="noreferrer"><CalendarCheck size={16} />Book a viewing</a>
            <a className="btn ghost" href="https://maps.google.com/?q=Tejuosho+Shopping+Complex+Surulere+Lagos" target="_blank" rel="noreferrer">Directions</a>
          </Reveal>
        </div>
      </section>

      <section className="section tight" style={{ textAlign: "center" }}>
        <div className="wrap" style={{ display: "grid", justifyItems: "center", gap: 20, color: "var(--green)" }}>
          <Seal size={96} id="home" />
          <p className="h3" style={{ maxWidth: 640, color: "var(--ink)" }}>"Legacy you can trust." <span className="muted" style={{ fontStyle: "italic" }}>Ask anyone in Tejuosho.</span></p>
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
    <section className="section green-sec" id="rate">
      <div className="wrap board">
        <div style={{ display: "grid", gap: 26 }}>
          <span className="eyebrow light">Today's rate</span>
          <h2 className="h2">One number moves<br /><em>every price here.</em></h2>
          <p className="muted" style={{ maxWidth: 460 }}>We set the rate each morning from the world gold price and the naira. Prices on the site update with it, so the price you see is the price you pay.</p>
          <div className="board-table num">
            {[24, 22, 21, 18].map((kk) => (
              <div className="board-row" key={kk}>
                <span className="k">{kk}k<small>{(PURITY[kk] * 100).toFixed(1)}% pure</small></span>
                <span className="v">{naira(perGram(rates, kk))}<small style={{ fontSize: 13, color: "#A9BEB5" }}>/g</small></span>
                <span className="b">We buy {naira(perGram(rates, kk) * rates.buyback)}</span>
              </div>
            ))}
          </div>
        </div>
        <div style={{ background: "var(--green-2)", padding: "clamp(24px, 4vw, 44px)", display: "grid", gap: 22 }}>
          <span className="eyebrow light">What will it cost?</span>
          <div className="chips">{[18, 21, 22, 24].map((x) => <button key={x} className={"chip" + (x === k ? " on" : "")} style={x === k ? { background: "var(--gold-2)", color: "var(--green-2)", borderColor: "var(--gold-2)" } : { background: "transparent", color: "#EFE7D6", borderColor: "rgba(255,255,255,.25)" }} onClick={() => setK(x)}>{x}k</button>)}</div>
          <div style={{ display: "grid", gap: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}><span>Weight</span><b className="num">{g}g</b></div>
            <input type="range" min="5" max="300" value={g} onChange={(e) => setG(+e.target.value)} style={{ accentColor: "#D6B46E", width: "100%" }} />
          </div>
          <div style={{ borderTop: "1px solid rgba(255,255,255,.18)", paddingTop: 18 }}>
            <span className="muted" style={{ fontSize: 13 }}>A {g}g {k}k chain today</span>
            <div className="num" style={{ font: "500 clamp(36px, 4vw, 52px)/1.1 var(--serif)", color: "var(--gold-2)" }}>{naira(cost)}</div>
            <span className="muted" style={{ fontSize: 12.5 }}>Gold {naira(g * perGram(rates, k))} + workmanship {naira(g * WORK.chains)}</span>
          </div>
          <Link to="/shop/chains" className="btn gold">See chains at this weight</Link>
        </div>
      </div>
    </section>
  );
}
