import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { LogOut, Package, Heart, Wallet, ShieldCheck, Gauge, Inbox, CalendarCheck, Check } from "lucide-react";
import { useStore } from "../store";
import { IMG, products } from "../data";
import { naira, perGram, DEFAULT_RATES, priceOf } from "../pricing";
import { ProductCard, fmtDate } from "../components/Chrome";
import { Seal } from "../components/Logo";

const STEPS = ["Paid", "Weighed & certified", "Sealed", "On the way", "Delivered"];
const OWNER = "owner@abdulbaqee.ng";

export default function Account() {
  const { user, setUser, notify } = useStore();
  const [sp, setSp] = useSearchParams();
  const owner = user?.email === OWNER;
  const tab = sp.get("tab") || (owner ? "desk" : "orders");
  if (!user) return <Auth onIn={(u) => { setUser(u); notify(`Welcome, ${u.name.split(" ")[0]}`); }} />;
  const TABS = [
    ...(owner ? [["desk", "Rate desk", Gauge], ["inbox", "All orders", Inbox], ["bookings", "Appraisals", CalendarCheck]] : []),
    ["orders", "My orders", Package], ["wishlist", "Wishlist", Heart], ["layaway", "Pay small small", Wallet], ["certs", "Certificates", ShieldCheck],
  ];
  return (
    <div className="wrap">
      <div style={{ paddingTop: 46, display: "flex", justifyContent: "space-between", alignItems: "end", gap: 20, flexWrap: "wrap" }}>
        <div><span className="eyebrow">{owner ? "Owner" : "Your account"}</span><h1 className="h2" style={{ marginTop: 10 }}>Hello, <em>{user.name.split(" ")[0]}</em></h1></div>
        <button className="link" onClick={() => setUser(null)}><LogOut size={14} />Sign out</button>
      </div>
      <div className="acct">
        <aside>{TABS.map(([k, l, I]) => <button key={k} className={tab === k ? "on" : ""} onClick={() => setSp({ tab: k })}><span style={{ display: "flex", gap: 10, alignItems: "center" }}><I size={16} strokeWidth={1.5} />{l}</span></button>)}</aside>
        <div>
          {tab === "orders" && <Orders />}
          {tab === "wishlist" && <Wish />}
          {tab === "layaway" && <Layaway />}
          {tab === "certs" && <Certs />}
          {owner && tab === "desk" && <Desk />}
          {owner && tab === "inbox" && <Orders all />}
          {owner && tab === "bookings" && <Bookings />}
        </div>
      </div>
    </div>
  );
}

function Auth({ onIn }) {
  const [mode, setMode] = useState("in");
  const [f, setF] = useState({ name: "", email: "", phone: "", pass: "" });
  const [err, setErr] = useState("");
  const submit = (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(f.email) || f.pass.length < 6) return setErr("Use a valid email and a password of 6 or more characters.");
    if (mode === "up" && (!f.name.trim() || f.phone.replace(/\D/g, "").length < 10)) return setErr("Add your name and phone number.");
    const name = f.name.trim() || f.email.split("@")[0].replace(/[._]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    onIn({ name, email: f.email.toLowerCase(), phone: f.phone });
  };
  const set = (k) => (e) => { setErr(""); setF({ ...f, [k]: e.target.value }); };
  return (
    <section className="split" style={{ minHeight: 680 }}>
      <div className="media"><img src={IMG("store-display")} alt="Gold jewellery in a display case" /></div>
      <div className="copy">
        <div style={{ color: "var(--green)" }}><Seal size={58} id="auth" /></div>
        <h1 className="h2">{mode === "in" ? <>Welcome <em>back</em></> : <>Open an <em>account</em></>}</h1>
        <p className="muted">Track deliveries, pay instalments and keep every certificate in one place.</p>
        <form onSubmit={submit} style={{ display: "grid", gap: 16, maxWidth: 440 }}>
          {mode === "up" && <div className="row2"><div className="field"><label>Full name</label><input className="input" value={f.name} onChange={set("name")} /></div><div className="field"><label>Phone</label><input className="input" inputMode="tel" value={f.phone} onChange={set("phone")} /></div></div>}
          <div className="field"><label>Email</label><input className="input" type="email" value={f.email} onChange={set("email")} autoComplete="email" /></div>
          <div className="field"><label>Password</label><input className="input" type="password" value={f.pass} onChange={set("pass")} autoComplete={mode === "in" ? "current-password" : "new-password"} /></div>
          {err && <span className="err">{err}</span>}
          <button className="btn">{mode === "in" ? "Sign in" : "Create account"}</button>
          <button type="button" className="muted" style={{ fontSize: 13, textAlign: "left" }} onClick={() => setMode(mode === "in" ? "up" : "in")}>{mode === "in" ? "New here? Create an account" : "Already have one? Sign in"}</button>
        </form>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", borderTop: "1px solid var(--line)", paddingTop: 18, maxWidth: 440 }}>
          <button className="btn ghost sm" onClick={() => onIn({ name: "Tunde Adebayo", email: "tunde@gmail.com", phone: "08031234567" })}>Sign in as customer</button>
          <button className="btn ghost sm" onClick={() => onIn({ name: "Abdul Baqee", email: OWNER, phone: "" })}>Sign in as owner</button>
        </div>
      </div>
    </section>
  );
}

function Orders({ all }) {
  const { orders, setOrders, byId, user } = useStore();
  const list = all ? orders : orders.filter((o) => !o.email || o.email === user.email);
  if (!list.length) return <Empty t="No orders yet" />;
  const advance = (id) => setOrders((os) => os.map((o) => (o.id === id ? { ...o, status: Math.min(4, o.status + 1) } : o)));
  return (
    <div style={{ display: "grid", gap: 16 }}>
      {list.map((o) => (
        <div key={o.id} className="panel" style={{ display: "grid", gap: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
            <div><b>{o.id}</b> <span className="muted" style={{ fontSize: 13 }}>· {new Date(o.date).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })} · {o.pay}{all && o.name ? ` · ${o.name}, ${o.phone}` : ""}</span></div>
            <b className="num">{naira(o.total)}</b>
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>{o.items.map((it, i) => <Link key={i} to={`/p/${it.id}`} title={byId[it.id].name}><img src={IMG(byId[it.id].img[0], 1)} alt={byId[it.id].name} style={{ width: 64, height: 76, objectFit: "cover" }} /></Link>)}</div>
          <div className="track">{STEPS.map((s, i) => <div key={s} className={i <= o.status && !(i === 0 && o.status === 0 && o.pay === "Pay at showroom") ? "done" : ""}>{o.delivery === "pickup" && i === 3 ? "Ready to collect" : o.delivery === "pickup" && i === 4 ? "Collected" : s}</div>)}</div>
          {all && o.status < 4 && <button className="btn sm ghost" style={{ justifySelf: "start" }} onClick={() => advance(o.id)}>Mark as {STEPS[o.status + 1].toLowerCase()}</button>}
        </div>
      ))}
    </div>
  );
}

function Wish() {
  const { wish } = useStore();
  const list = products.filter((p) => wish.includes(p.id));
  if (!list.length) return <Empty t="Nothing saved yet" sub="Tap the heart on any piece to keep it here. We'll show you when its price drops with the gold rate." />;
  return <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))" }}>{list.map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}</div>;
}

function Layaway() {
  const { layaways, setLayaways, notify } = useStore();
  if (!layaways.length) return <Empty t="No instalment plans" sub="Choose 'Pay small small' at checkout: 40% today, the rest over 60 days, price frozen." />;
  const pay = (i) => { setLayaways((l) => l.map((x, j) => (j === i ? { ...x, paid: Math.min(x.total, x.paid + Math.round(x.total * .3)) } : x))); notify("Instalment received. Thank you."); };
  return (
    <div style={{ display: "grid", gap: 16 }}>
      {layaways.map((l, i) => { const pct = Math.round((l.paid / l.total) * 100); const done = l.paid >= l.total; return (
        <div key={l.order} className="panel" style={{ display: "grid", gridTemplateColumns: "80px 1fr", gap: 18 }}>
          <img src={IMG(l.img, 1)} alt="" style={{ width: 80, height: 96, objectFit: "cover" }} />
          <div style={{ display: "grid", gap: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}><b style={{ font: "500 20px var(--serif)" }}>{l.items}</b><span className="muted" style={{ fontSize: 13 }}>{l.order}</span></div>
            <div className="bar"><i style={{ width: pct + "%" }} /></div>
            <div className="num" style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}><span>{naira(l.paid)} paid · {pct}%</span><span>{done ? "Fully paid" : `${naira(l.total - l.paid)} left`}</span></div>
            {!done && <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}><button className="btn sm green" onClick={() => pay(i)}>Pay {naira(Math.min(l.total - l.paid, l.total * .3))}</button><span className="muted" style={{ fontSize: 12.5 }}>Next due {new Date(l.due[l.paid >= l.total * .7 ? 1 : 0]).toLocaleDateString("en-NG", { day: "numeric", month: "short" })}</span></div>}
            {done && <span style={{ color: "var(--green)", display: "flex", gap: 6, alignItems: "center", fontSize: 13, fontWeight: 600 }}><Check size={15} />Ready for delivery or collection</span>}
          </div>
        </div>); })}
    </div>
  );
}

function Certs() {
  const { orders, byId, user } = useStore();
  const certs = orders.filter((o) => !o.email || o.email === user.email).flatMap((o) => o.items.filter((i) => i.cert).map((i) => ({ ...i, date: o.date })));
  if (!certs.length) return <Empty t="No certificates yet" />;
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 16 }}>
      {certs.map((c) => { const p = byId[c.id]; return (
        <Link key={c.cert} to={`/verify?no=${c.cert}`} className="cert" style={{ padding: 24, display: "grid", gap: 8 }}>
          <span className="eyebrow">{c.cert}</span><b style={{ font: "500 21px var(--serif)" }}>{p.name}</b>
          <span className="muted num" style={{ fontSize: 13 }}>{p.karat}k · {p.options[c.opt].weight}g · {new Date(c.date).toLocaleDateString("en-GB")}</span>
        </Link>); })}
    </div>
  );
}

function Desk() {
  const { rates, setRates, notify } = useStore();
  const [d, setD] = useState({ spot: rates.spot, fx: rates.fx, buyback: Math.round(rates.buyback * 100) });
  const preview = { ...rates, spot: +d.spot || 0, fx: +d.fx || 0, buyback: (+d.buyback || 0) / 100 };
  const sample = products.find((p) => p.id === "c1");
  const save = () => { setRates({ ...preview, updated: new Date().toISOString() }); notify("Rates published. Every price on the site has updated."); };
  return (
    <div style={{ display: "grid", gap: 20 }}>
      <div className="panel" style={{ display: "grid", gap: 20 }}>
        <div><h2 className="h3">This morning's rate</h2><p className="muted" style={{ fontSize: 13.5, marginTop: 6 }}>Set two numbers. All {products.length} prices, the rate bar and buy-back quotes follow. Last published {fmtDate(rates.updated)}.</p></div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14 }}>
          <div className="field"><label>Gold, 24k, $ per gram</label><input className="input num" type="number" step="0.01" value={d.spot} onChange={(e) => setD({ ...d, spot: e.target.value })} /></div>
          <div className="field"><label>Naira per dollar</label><input className="input num" type="number" value={d.fx} onChange={(e) => setD({ ...d, fx: e.target.value })} /></div>
          <div className="field"><label>Buy-back, % of rate</label><input className="input num" type="number" value={d.buyback} onChange={(e) => setD({ ...d, buyback: e.target.value })} /></div>
        </div>
        <div className="num" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 1, background: "var(--line)", border: "1px solid var(--line)" }}>
          {[24, 22, 21, 18].map((k) => <div key={k} style={{ background: "var(--paper)", padding: 16 }}><span className="muted" style={{ fontSize: 12 }}>{k}k per gram</span><div style={{ font: "500 22px var(--serif)" }}>{naira(perGram(preview, k))}</div><span className={perGram(preview, k) >= perGram(rates, k) ? "" : "err"} style={{ fontSize: 11.5, color: perGram(preview, k) >= perGram(rates, k) ? "var(--green)" : undefined }}>{perGram(preview, k) === perGram(rates, k) ? "no change" : (perGram(preview, k) > perGram(rates, k) ? "+" : "") + naira(perGram(preview, k) - perGram(rates, k))}</span></div>)}
        </div>
        <p style={{ fontSize: 13.5 }}>Example: the 8mm Miami Cuban goes from <b className="num">{naira(priceOf(sample, rates, 1).total)}</b> to <b className="num">{naira(priceOf(sample, preview, 1).total)}</b>.</p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button className="btn green" onClick={save}>Publish rates</button>
          <button className="btn ghost" onClick={() => setD({ spot: DEFAULT_RATES.spot, fx: DEFAULT_RATES.fx, buyback: DEFAULT_RATES.buyback * 100 })}>Reset to market</button>
        </div>
      </div>
      <Stats />
    </div>
  );
}

function Stats() {
  const { orders, bookings, layaways } = useStore();
  const sales = orders.reduce((s, o) => s + (o.paid ?? o.total), 0);
  const owed = layaways.reduce((s, l) => s + (l.total - l.paid), 0);
  return (
    <div className="num" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 16 }}>
      {[["Orders", orders.length], ["Collected", naira(sales)], ["Instalments owed", naira(owed)], ["Appraisals booked", bookings.length]].map(([k, v]) => <div key={k} className="panel"><span className="muted" style={{ fontSize: 12 }}>{k}</span><div style={{ font: "500 26px var(--serif)", marginTop: 6 }}>{v}</div></div>)}
    </div>
  );
}

function Bookings() {
  const { bookings } = useStore();
  if (!bookings.length) return <Empty t="No appraisals booked" sub="Bookings from the Sell & Swap page land here." />;
  return (
    <div className="panel" style={{ padding: 0, overflowX: "auto" }}>
      <table className="num" style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5, minWidth: 620 }}>
        <thead><tr style={{ textAlign: "left", borderBottom: "1px solid var(--line)" }}>{["Ref", "Customer", "When", "Gold", "Quote", "Wants"].map((h) => <th key={h} style={{ padding: 14, fontSize: 11, letterSpacing: ".12em", textTransform: "uppercase", color: "var(--muted)" }}>{h}</th>)}</tr></thead>
        <tbody>{bookings.map((b) => <tr key={b.ref} style={{ borderBottom: "1px solid var(--line)" }}><td style={{ padding: 14 }}>{b.ref}</td><td style={{ padding: 14 }}>{b.name}<br /><span className="muted">{b.phone}</span></td><td style={{ padding: 14 }}>{b.date}<br /><span className="muted">{b.slot}</span></td><td style={{ padding: 14 }}>{b.grams}g {b.karat}k<br /><span className="muted">{b.cond}</span></td><td style={{ padding: 14 }}>{naira(b.quote)}</td><td style={{ padding: 14 }}>{b.mode}</td></tr>)}</tbody>
      </table>
    </div>
  );
}

const Empty = ({ t, sub }) => <div className="panel empty"><p className="h3">{t}</p>{sub && <p className="muted" style={{ maxWidth: 420 }}>{sub}</p>}<Link to="/shop" className="btn ghost sm">Browse the shop</Link></div>;
