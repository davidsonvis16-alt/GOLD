import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, MessageCircle, Scale, ShieldCheck, Truck, RefreshCcw, ChevronDown, Ruler, X, Wallet } from "lucide-react";
import { useStore } from "../store";
import { products, IMG, CATEGORIES } from "../data";
import { priceOf, naira, perGram } from "../pricing";
import { ProductCard, waLink, fmtDate, Modal } from "../components/Chrome";

const SIZES = ["J", "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z"];
const MM = { J: 15.3, K: 15.7, L: 16.1, M: 16.5, N: 16.9, O: 17.3, P: 17.7, Q: 18.1, R: 18.5, S: 18.9, T: 19.4, U: 19.8, V: 20.2, W: 20.6, X: 21.0, Y: 21.4, Z: 21.8 };

export default function Product() {
  const { id } = useParams();
  const p = products.find((x) => x.id === id);
  const { rates, add, wish, toggleWish } = useStore();
  const [opt, setOpt] = useState(0);
  const [img, setImg] = useState(0);
  const [size, setSize] = useState(null);
  const [zoom, setZoom] = useState(null);
  const [guide, setGuide] = useState(false);
  const [sizeErr, setSizeErr] = useState(false);
  useEffect(() => { setOpt(0); setImg(0); setSize(null); window.scrollTo(0, 0); }, [id]);
  if (!p) return <div className="wrap empty" style={{ padding: "120px 0" }}><p className="h2">This piece has found a home</p><Link to="/shop" className="btn">Back to the shop</Link></div>;

  const pr = priceOf(p, rates, opt);
  const cat = CATEGORIES.find((c) => c.key === p.cat);
  const related = products.filter((x) => x.cat === p.cat && x.id !== p.id).slice(0, 4);
  const o = p.options?.[opt];
  const inches = o && (o.label.match(/(\d+)"/) || [])[1];
  const onAdd = () => { if (p.sized && !size) { setSizeErr(true); return; } add(p.id, opt, size); };

  return (
    <>
      <div className="wrap">
        <div className="crumbs"><Link to="/">Home</Link>/<Link to={`/shop/${p.cat}`}>{cat.name}</Link>/<span>{p.name}</span></div>
        <div className="pdp">
          <div className="gallery">
            <div className="thumbs">{p.img.map((k, i) => <button key={k} className={i === img ? "on" : ""} onClick={() => setImg(i)}><img src={IMG(k, 1)} alt="" /></button>)}</div>
            <div className="main" onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setZoom(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`); }} onMouseLeave={() => setZoom(null)}>
              <AnimatePresence mode="wait">
                <motion.img key={img} src={IMG(p.img[img])} alt={p.name} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .3 }}
                  style={{ transformOrigin: zoom || "center", transform: zoom ? "scale(1.8)" : "none", transition: "transform .3s" }} />
              </AnimatePresence>
            </div>
          </div>

          <div className="buy">
            <div style={{ display: "grid", gap: 12 }}>
              <span className="eyebrow">{p.usd ? `${p.brand}, ${p.condition.toLowerCase()}` : `${p.karat}k ${p.tone ? p.tone.toLowerCase() : "yellow"} gold`}</span>
              <h1 className="h2">{p.name}</h1>
              <div style={{ display: "flex", alignItems: "baseline", gap: 14, flexWrap: "wrap" }}>
                <span className="price num">{naira(pr.total)}</span>
                <span className="muted" style={{ fontSize: 12.5 }}>at today's rate, {fmtDate(rates.updated)}</span>
              </div>
              <details className="breakdown">
                <summary>How this price is made <ChevronDown size={16} /></summary>
                <div className="lines num">
                  {pr.lines.map(([a, b]) => <div key={a}><span>{a}</span><span>{b}</span></div>)}
                  <div style={{ borderTop: "1px solid var(--line)", paddingTop: 8, fontWeight: 700, color: "var(--ink)" }}><span>Total</span><span>{naira(pr.total)}</span></div>
                </div>
              </details>
            </div>
            <p style={{ color: "var(--ink-2)" }}>{p.desc}</p>

            {p.options && p.options.length > 0 && (
              <div className="field">
                <label>{p.cat === "chains" ? "Size & length" : "Option"}, <span className="muted" style={{ textTransform: "none", letterSpacing: 0 }}>{o.weight}g</span></label>
                <div className="chips">{p.options.map((x, i) => <button key={x.label} className={"chip" + (i === opt ? " on" : "")} onClick={() => setOpt(i)}>{x.label}</button>)}</div>
              </div>
            )}

            {p.lengthable && inches && <NeckGuide inches={+inches} />}

            {p.sized && (
              <div className="field">
                <label style={{ display: "flex", justifyContent: "space-between" }}>Ring size <button className="link" style={{ fontSize: 10.5 }} onClick={() => setGuide(true)}><Ruler size={13} />Size guide</button></label>
                <select className="select" value={size || ""} onChange={(e) => { setSize(e.target.value); setSizeErr(false); }}>
                  <option value="" disabled>Choose a size</option>
                  {SIZES.map((s) => <option key={s} value={s}>{s}, {MM[s]}mm inside</option>)}
                  <option value="Fitting">Not sure, fit me in store</option>
                </select>
                {sizeErr && <span className="err">Please choose a size, or pick "fit me in store".</span>}
              </div>
            )}

            <div style={{ display: "grid", gap: 10 }}>
              <div style={{ display: "flex", gap: 10 }}>
                <button className="btn" style={{ flex: 1 }} onClick={onAdd}>Add to bag</button>
                <button className="btn ghost" style={{ width: 52, padding: 0 }} onClick={() => toggleWish(p.id)} aria-label="Save"><Heart size={18} fill={wish.includes(p.id) ? "currentColor" : "none"} /></button>
              </div>
              <a className="btn ghost" href={waLink(`Hello Abdulbaqee Gold, I'm interested in the ${p.name}${o ? ` (${o.label}, ${p.karat}k)` : ""} at ${naira(pr.total)}. Is it available?`)} target="_blank" rel="noreferrer"><MessageCircle size={16} />Ask on WhatsApp</a>
              <p style={{ display: "flex", gap: 10, alignItems: "center", fontSize: 13, background: "var(--paper-2)", padding: "12px 14px" }}><Wallet size={16} strokeWidth={1.25} />Or pay small small: <b className="num">{naira(pr.total * .4)}</b> today, then 2 × <b className="num">{naira(pr.total * .3)}</b></p>
            </div>

            <div className="facts">
              {p.usd ? <>
                <div><span>Case</span>{p.case}</div><div><span>Movement</span>{p.movement}</div>
                <div><span>Year</span>{p.year}</div><div><span>Comes with</span>{p.papers}</div>
              </> : <>
                <div><span>Purity</span>{p.karat}k, stamped</div><div><span>Weight</span>{o.weight}g</div>
                <div><span>Rate</span>{naira(perGram(rates, p.karat))}/g</div><div><span>We buy back at</span>{naira(o.weight * perGram(rates, p.karat) * rates.buyback)}</div>
              </>}
            </div>

            <div className="perks">
              <div><Scale size={18} strokeWidth={1.5} /><span>Weighed on a certified scale on delivery or in store. If it is under, we refund the difference.</span></div>
              <div><ShieldCheck size={18} strokeWidth={1.5} /><span>Numbered certificate registered in your name. <Link to="/verify" style={{ textDecoration: "underline" }}>Verify one</Link>.</span></div>
              <div><Truck size={18} strokeWidth={1.5} /><span>Same-day insured delivery in Lagos, 1 to 3 days nationwide.</span></div>
              <div><RefreshCcw size={18} strokeWidth={1.5} /><span>Swap it later. Credit is always more than cash.</span></div>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section style={{ paddingBottom: 110 }}>
            <div className="sec-head"><div><span className="eyebrow">Also in {cat.name}</span><h2 className="h2">Pairs well <em>with</em></h2></div></div>
            <div className="grid">{related.map((x, i) => <ProductCard key={x.id} p={x} i={i} />)}</div>
          </section>
        )}
      </div>

      <Modal open={guide} onClose={() => setGuide(false)}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><h3 className="h3">Find your ring size</h3><button className="icon-btn" onClick={() => setGuide(false)} aria-label="Close"><X size={20} /></button></div>
              <ol style={{ display: "grid", gap: 10, margin: "18px 0 18px 18px", fontSize: 14, color: "var(--ink-2)" }}>
                <li>Take a ring that fits the finger you want.</li>
                <li>Measure straight across the inside, edge to edge, in millimetres.</li>
                <li>Match it below. Between two sizes, go up one.</li>
              </ol>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6, fontSize: 13 }} className="num">
                {SIZES.map((s) => <button key={s} onClick={() => { setSize(s); setSizeErr(false); setGuide(false); }} className="chip" style={{ height: 44 }}><b>{s}</b> {MM[s]}mm</button>)}
              </div>
              <p className="muted" style={{ fontSize: 12.5, marginTop: 14 }}>Still unsure? Every ring is resized free within 30 days.</p>
      </Modal>
    </>
  );
}

function NeckGuide({ inches }) {
  const lens = [16, 18, 20, 22, 24, 26];
  const y = (l) => 70 + (l - 16) * 9;
  const where = { 16: "Sits at the base of the neck", 18: "Falls on the collarbone", 20: "Just below the collarbone", 22: "Upper chest, over a shirt", 24: "Mid chest, the statement length", 26: "Lower chest, for pendants" }[inches] || "";
  return (
    <div className="neck">
      <svg viewBox="0 0 150 180" aria-hidden="true">
        <path d="M58 0 v34 c0 10 -30 14 -50 24 c-6 3 -8 10 -8 18 V180 M92 0 v34 c0 10 30 14 50 24 c6 3 8 10 8 18 V180" fill="none" stroke="#CFC3AF" strokeWidth="1.5" />
        {lens.map((l) => <path key={l} d={`M54 36 Q75 ${y(l) + 24} 96 36`} fill="none" stroke={l === inches ? "#9C7A36" : "#E2D9CA"} strokeWidth={l === inches ? 3 : 1} />)}
      </svg>
      <div style={{ display: "grid", gap: 6 }}>
        <span className="eyebrow">Length guide</span>
        <b style={{ font: "500 24px/1.1 var(--serif)" }}>{inches} inches</b>
        <span className="muted" style={{ fontSize: 13 }}>{where}. Shown on an average chest.</span>
      </div>
    </div>
  );
}
