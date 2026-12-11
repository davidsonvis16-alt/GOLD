import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Lock, CreditCard, Landmark, Wallet, Store, Check, X, Copy, ShieldCheck, Timer, RefreshCcw } from "lucide-react";
import { useStore } from "../store";
import { IMG, STORE } from "../data";
import { naira, DELIVERY } from "../pricing";
import { livePayments, payWithPaystack } from "../payments";
import { Modal } from "../components/Chrome";

const STATES = ["Lagos", "Abia", "Abuja (FCT)", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno", "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "Gombe", "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi", "Kwara", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara"];
const PAY = [
  { key: "card", name: "Card", note: "Verve, Mastercard, Visa. Secured by Paystack.", I: CreditCard },
  { key: "transfer", name: "Bank transfer", note: "Pay into a one-time account. Confirmed in seconds.", I: Landmark },
  { key: "layaway", name: "Pay small small", note: "40% today, the rest in two parts over 60 days. We hold the piece.", I: Wallet },
  { key: "store", name: "Pay at the showroom", note: "Reserve now, pay when you collect within 48 hours.", I: Store },
];
const certNo = () => `ABG-26-0${Math.floor(1500 + Math.random() * 8400)}`;

export default function Checkout() {
  const { lines, subtotal, user, swap, setSwap, setCart, setOrders, setLayaways } = useStore();
  const [f, setF] = useState({ name: user?.name || "", email: user?.email || "", phone: user?.phone || "", address: "", area: "", state: "Lagos", note: "" });
  const [del, setDel] = useState("lagos");
  const [pay, setPay] = useState("card");
  const [errs, setErrs] = useState({});
  const [sheet, setSheet] = useState(false);
  const [done, setDone] = useState(null);
  const [left, setLeft] = useState(30 * 60);
  useEffect(() => { const t = setInterval(() => setLeft((x) => Math.max(0, x - 1)), 1000); return () => clearInterval(t); }, []);
  useEffect(() => { if (del !== "lagos" && f.state === "Lagos" && del === "nation") setF((x) => ({ ...x, state: "Abuja (FCT)" })); }, [del]);
  useEffect(() => { if (pay === "store") setDel("pickup"); }, [pay]);

  const fee = DELIVERY.find((d) => d.key === del).fee;
  const credit = Math.min(swap?.credit || 0, subtotal);
  const total = Math.max(0, subtotal + fee - credit);
  const dueNow = pay === "layaway" ? Math.round(total * 0.4) : pay === "store" ? 0 : total;

  if (done) return <Success order={done} />;
  if (!lines.length) return <div className="wrap empty" style={{ padding: "120px 0" }}><p className="h2">Your bag is empty</p><Link to="/shop" className="btn">Shop jewellery</Link></div>;

  const validate = () => {
    const e = {};
    if (!f.name.trim()) e.name = "Your full name, as on your ID";
    if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = "A valid email for your receipt";
    if (f.phone.replace(/\D/g, "").length < 10) e.phone = "A Nigerian number we can call";
    if (del !== "pickup" && !f.address.trim()) e.address = "Street address for the rider";
    setErrs(e); return !Object.keys(e).length;
  };

  const place = async () => {
    if (!validate()) { window.scrollTo({ top: 200, behavior: "smooth" }); return; }
    if (pay === "store") return finish("Pay at showroom");
    if (livePayments) {
      try { await payWithPaystack({ email: f.email, amount: dueNow, phone: f.phone, reference: "ABG" + Date.now(), channels: pay === "transfer" ? ["bank_transfer"] : ["card", "bank", "ussd", "bank_transfer"] }); finish(pay === "layaway" ? "Pay small small" : pay === "card" ? "Card" : "Transfer"); }
      catch { /* closed */ }
    } else setSheet(true);
  };

  const finish = (method) => {
    const id = "ABG-" + Math.floor(41000 + Math.random() * 8999);
    const order = { id, date: new Date().toISOString(), items: lines.map((l) => ({ id: l.id, opt: l.opt, qty: l.qty, size: l.size, cert: l.p.usd ? null : certNo() })),
      total, paid: dueNow, credit, fee, status: method === "Pay at showroom" ? 0 : 1, pay: method, delivery: del, ...f };
    setOrders((o) => [order, ...o]);
    if (pay === "layaway") setLayaways((l) => [{ order: id, total, paid: dueNow, items: lines.map((x) => x.p.name).join(", "), img: lines[0].p.img[0], due: [30, 60].map((d) => new Date(Date.now() + d * 864e5).toISOString()) }, ...l]);
    setCart([]); setSwap(null); setSheet(false); setDone(order); window.scrollTo(0, 0);
  };

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const Err = ({ k }) => errs[k] ? <span className="err">{errs[k]}</span> : null;
  const mm = String(Math.floor(left / 60)).padStart(2, "0"), ss = String(left % 60).padStart(2, "0");

  return (
    <div className="wrap">
      <div className="co">
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap", marginBottom: 26 }}>
            <h1 className="h2">Checkout</h1>
            <span className="num" style={{ display: "inline-flex", gap: 8, alignItems: "center", fontSize: 13, background: "var(--green-soft)", padding: "10px 14px", color: "var(--green)" }}><Timer size={16} />Today's price locked for {mm}:{ss}</span>
          </div>

          <div className="co-step">
            <h3><span>01</span>Your details</h3>
            {!user && <p className="muted" style={{ fontSize: 13 }}>Have an account? <Link to="/account" style={{ textDecoration: "underline" }}>Sign in</Link> to track orders and keep your certificates.</p>}
            <div className="row2">
              <div className="field"><label>Full name</label><input className="input" value={f.name} onChange={set("name")} autoComplete="name" /><Err k="name" /></div>
              <div className="field"><label>Phone</label><input className="input" inputMode="tel" placeholder="0803 000 0000" value={f.phone} onChange={set("phone")} autoComplete="tel" /><Err k="phone" /></div>
            </div>
            <div className="field"><label>Email</label><input className="input" type="email" value={f.email} onChange={set("email")} autoComplete="email" /><Err k="email" /></div>
          </div>

          <div className="co-step">
            <h3><span>02</span>Delivery</h3>
            <div style={{ display: "grid", gap: 10 }}>
              {DELIVERY.map((d) => (
                <button key={d.key} className={"opt" + (del === d.key ? " on" : "")} onClick={() => setDel(d.key)}>
                  <span className="radio" /><span><b>{d.name}</b><small>{d.note}</small></span><b className="num">{d.fee ? naira(d.fee) : "Free"}</b>
                </button>
              ))}
            </div>
            {del !== "pickup" && <>
              <div className="field"><label>Street address</label><input className="input" placeholder="House number and street" value={f.address} onChange={set("address")} autoComplete="street-address" /><Err k="address" /></div>
              <div className="row2">
                <div className="field"><label>Area / LGA</label><input className="input" placeholder="Lekki Phase 1" value={f.area} onChange={set("area")} /></div>
                <div className="field"><label>State</label><select className="select input" value={f.state} onChange={set("state")} disabled={del === "lagos"}>{STATES.map((s) => <option key={s}>{s}</option>)}</select></div>
              </div>
              <p className="muted" style={{ fontSize: 12.5 }}>The rider carries a scale. Open and weigh it before you sign.</p>
            </>}
          </div>

          <div className="co-step">
            <h3><span>03</span>Payment</h3>
            <div style={{ display: "grid", gap: 10 }}>
              {PAY.map(({ key, name, note, I }) => (
                <button key={key} className={"opt" + (pay === key ? " on" : "")} onClick={() => setPay(key)}>
                  <span className="radio" /><span><b>{name}</b><small>{note}</small></span><I size={20} strokeWidth={1.4} />
                </button>
              ))}
            </div>
            {pay === "layaway" && <div className="panel num" style={{ display: "grid", gap: 8, fontSize: 14 }}>
              <div className="sumrow"><span>Today (40%)</span><b>{naira(total * .4)}</b></div>
              <div className="sumrow"><span>In 30 days</span><span>{naira(total * .3)}</span></div>
              <div className="sumrow"><span>In 60 days</span><span>{naira(total * .3)}</span></div>
              <span className="muted" style={{ fontSize: 12 }}>No interest. Price frozen today. Cancel any time and get back everything except a ₦25,000 holding fee.</span>
            </div>}
          </div>
        </div>

        <aside className="summary">
          <span className="eyebrow">Order summary</span>
          {lines.map((l, i) => (
            <div key={i} style={{ display: "grid", gridTemplateColumns: "60px 1fr auto", gap: 12, alignItems: "center" }}>
              <img src={IMG(l.p.img[0], 1)} alt="" style={{ width: 60, height: 72, objectFit: "cover" }} />
              <div><div style={{ font: "500 17px/1.15 var(--serif)" }}>{l.p.name}</div><div className="muted" style={{ fontSize: 12 }}>{[l.p.options?.[l.opt]?.label, l.size && `Size ${l.size}`, `× ${l.qty}`].filter(Boolean).join(" · ")}</div></div>
              <b className="num" style={{ fontSize: 13.5 }}>{naira(l.sum)}</b>
            </div>
          ))}
          <div style={{ borderTop: "1px solid var(--line)", paddingTop: 14, display: "grid", gap: 9 }} className="num">
            <div className="sumrow"><span>Subtotal</span><span>{naira(subtotal)}</span></div>
            <div className="sumrow"><span>Delivery</span><span>{fee ? naira(fee) : "Free"}</span></div>
            {swap && <div className="sumrow" style={{ color: "var(--green)" }}><span style={{ display: "flex", gap: 6, alignItems: "center" }}><RefreshCcw size={14} />Swap credit · {swap.grams}g {swap.karat}k <button onClick={() => setSwap(null)} aria-label="Remove credit"><X size={13} /></button></span><span>−{naira(credit)}</span></div>}
            <div className="sumrow total"><span>Total</span><span>{naira(total)}</span></div>
            {pay === "layaway" && <div className="sumrow" style={{ fontWeight: 700 }}><span>Due today</span><span>{naira(dueNow)}</span></div>}
          </div>
          {!swap && <Link to="/sell" className="muted" style={{ fontSize: 12.5, textDecoration: "underline" }}>Have old gold? Get swap credit</Link>}
          <button className="btn green block" onClick={place} disabled={left === 0}><Lock size={15} />{pay === "store" ? "Reserve for collection" : `Pay ${naira(dueNow)}`}</button>
          {left === 0 && <p className="err">Price lock expired. Refresh to get today's latest rate.</p>}
          <p className="muted" style={{ fontSize: 12, display: "flex", gap: 8 }}><ShieldCheck size={15} style={{ flex: "none" }} />Every gold piece ships with a numbered certificate. If the weight is short on delivery, we refund the difference.</p>
        </aside>
      </div>
      <PaySheet open={sheet} onClose={() => setSheet(false)} amount={dueNow} method={pay} email={f.email} onPaid={() => finish(pay === "layaway" ? "Pay small small" : pay === "card" ? "Card" : "Transfer")} />
    </div>
  );
}

function PaySheet({ open, onClose, amount, method, email, onPaid }) {
  const [step, setStep] = useState("form");
  const [card, setCard] = useState({ no: "", exp: "", cvv: "" });
  const [otp, setOtp] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => { if (open) { setStep("form"); setOtp(""); } }, [open]);
  const transfer = method === "transfer";
  const wait = (next, ms = 1400) => { setStep("busy"); setTimeout(() => setStep(next), ms); };
  const fmtCard = (v) => v.replace(/\D/g, "").slice(0, 19).replace(/(\d{4})(?=\d)/g, "$1 ");
  const ok = card.no.replace(/\s/g, "").length >= 16 && /^\d{2}\/\d{2}$/.test(card.exp) && card.cvv.length === 3;

  return (
    <Modal open={open} onClose={step === "busy" ? undefined : onClose} width={420} pad={0}>
      <div style={{ padding: "20px 24px", borderBottom: "1px solid var(--line)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div><div className="muted" style={{ fontSize: 12 }}>{email}</div><div className="num" style={{ fontWeight: 700 }}>Pay <span style={{ color: "var(--green)" }}>{naira(amount)}</span></div></div>
        <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
      </div>
      <div style={{ padding: 24, minHeight: 280, display: "grid", alignContent: "start", gap: 16 }}>
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: .2 }} style={{ display: "grid", gap: 16 }}>
            {step === "form" && !transfer && <>
              <div className="field"><label>Card number</label><input className="input num" inputMode="numeric" placeholder="5061 0000 0000 0000" value={card.no} onChange={(e) => setCard({ ...card, no: fmtCard(e.target.value) })} /></div>
              <div className="row2" style={{ gridTemplateColumns: "1fr 1fr" }}>
                <div className="field"><label>Expiry</label><input className="input num" placeholder="MM/YY" value={card.exp} onChange={(e) => { let v = e.target.value.replace(/\D/g, "").slice(0, 4); if (v.length > 2) v = v.slice(0, 2) + "/" + v.slice(2); setCard({ ...card, exp: v }); }} /></div>
                <div className="field"><label>CVV</label><input className="input num" inputMode="numeric" placeholder="123" value={card.cvv} onChange={(e) => setCard({ ...card, cvv: e.target.value.replace(/\D/g, "").slice(0, 3) })} /></div>
              </div>
              <button className="btn green" disabled={!ok} onClick={() => wait("otp")}>Pay {naira(amount)}</button>
              <button className="muted" style={{ fontSize: 12.5, textDecoration: "underline" }} onClick={() => setCard({ no: "5061 4604 1012 0223 210", exp: "12/28", cvv: "123" })}>Use test card</button>
            </>}
            {step === "form" && transfer && <>
              <p style={{ fontSize: 14 }}>Transfer exactly <b className="num">{naira(amount)}</b> to:</p>
              <div style={{ background: "var(--paper)", padding: 18, display: "grid", gap: 10 }} className="num">
                <div className="sumrow"><span className="muted">Bank</span><b>Titan Trust Bank</b></div>
                <div className="sumrow"><span className="muted">Account</span><b style={{ display: "flex", gap: 8, alignItems: "center", letterSpacing: ".06em" }}>9912 440 751 <button onClick={() => { try { navigator.clipboard.writeText("9912440751"); } catch { /* ignore */ } setCopied(true); }} aria-label="Copy">{copied ? <Check size={15} /> : <Copy size={15} />}</button></b></div>
                <div className="sumrow"><span className="muted">Name</span><b>Abdulbaqee Gold Checkout</b></div>
              </div>
              <p className="muted" style={{ fontSize: 12.5 }}>This account is for this order only and expires in 30 minutes.</p>
              <button className="btn green" onClick={() => wait("ok", 2200)}>I've sent the money</button>
            </>}
            {step === "otp" && <>
              <p style={{ fontSize: 14 }}>Enter the OTP your bank sent to the phone ending in **10.</p>
              <input className="input num" inputMode="numeric" placeholder="123456" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))} style={{ letterSpacing: ".4em", fontSize: 20, textAlign: "center" }} autoFocus />
              <button className="btn green" disabled={otp.length < 4} onClick={() => wait("ok")}>Authorise</button>
            </>}
            {step === "busy" && <div style={{ display: "grid", justifyItems: "center", gap: 16, padding: "50px 0" }}>
              <motion.span animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} style={{ width: 34, height: 34, border: "2px solid var(--line)", borderTopColor: "var(--green)", borderRadius: "50%" }} />
              <span className="muted">{transfer ? "Waiting for your transfer…" : "Processing…"}</span>
            </div>}
            {step === "ok" && <div style={{ display: "grid", justifyItems: "center", gap: 14, padding: "30px 0", textAlign: "center" }}>
              <span style={{ width: 56, height: 56, borderRadius: "50%", background: "var(--green)", color: "#fff", display: "grid", placeItems: "center" }}><Check size={26} /></span>
              <b style={{ font: "500 26px var(--serif)" }}>Payment received</b>
              <button className="btn block" onClick={onPaid}>Continue</button>
            </div>}
          </motion.div>
        </AnimatePresence>
      </div>
      <div style={{ padding: "14px 24px", borderTop: "1px solid var(--line)", fontSize: 11.5, color: "var(--muted)", display: "flex", gap: 6, alignItems: "center", justifyContent: "center" }}><Lock size={12} />Secured by Paystack</div>
    </Modal>
  );
}

function Success({ order }) {
  const { byId } = useStore();
  return (
    <section className="section">
      <div className="wrap" style={{ maxWidth: 760, display: "grid", gap: 26 }}>
        <span style={{ width: 60, height: 60, borderRadius: "50%", background: "var(--green)", color: "#fff", display: "grid", placeItems: "center" }}><Check size={28} /></span>
        <h1 className="h2">Thank you, {order.name.split(" ")[0]}. <em>It's yours.</em></h1>
        <p className="lead">Order <b>{order.id}</b>. {order.pay === "Pay at showroom" ? "Your pieces are reserved for 48 hours at Tejuosho." : order.pay === "Pay small small" ? "Your piece is weighed, tagged with your name and going into the vault." : order.delivery === "pickup" ? "We'll message you on WhatsApp when it's ready to collect." : "We'll weigh, seal and send it. You'll get the rider's name and number on WhatsApp."}</p>
        <div className="panel" style={{ display: "grid", gap: 14 }}>
          {order.items.map((it, i) => { const p = byId[it.id]; return (
            <div key={i} style={{ display: "grid", gridTemplateColumns: "56px 1fr auto", gap: 14, alignItems: "center" }}>
              <img src={IMG(p.img[0], 1)} alt="" style={{ width: 56, height: 66, objectFit: "cover" }} />
              <span style={{ font: "500 18px var(--serif)" }}>{p.name}</span>
              {it.cert ? <Link to={`/verify?no=${it.cert}`} className="num" style={{ fontSize: 12.5, textDecoration: "underline" }}>Cert {it.cert}</Link> : <span className="muted" style={{ fontSize: 12.5 }}>Warranty card</span>}
            </div>); })}
        </div>
        <p className="muted" style={{ fontSize: 13.5 }}>Receipt sent to {order.email}. Questions about this order? Email <a href={`mailto:${STORE.email}?subject=Order ${order.id}`} style={{ textDecoration: "underline", color: "var(--ink)" }}>{STORE.email}</a> with your order number.</p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}><Link to="/account" className="btn">Track order</Link><Link to="/shop" className="btn ghost">Keep shopping</Link></div>
      </div>
    </section>
  );
}
