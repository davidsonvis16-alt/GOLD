import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Banknote, RefreshCcw, Scale, CalendarCheck, Check, ArrowRight } from "lucide-react";
import { useStore } from "../store";
import { IMG, STORE } from "../data";
import { buybackQuote, naira, perGram } from "../pricing";
import { Reveal, Modal } from "../components/Chrome";

const CONDS = ["Like new", "Worn", "Broken / scrap"];
const SLOTS = ["10:00am", "12:00pm", "2:00pm", "4:00pm", "6:00pm"];
const nextDays = () => Array.from({ length: 6 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i + 1); return d; }).filter((d) => d.getDay() !== 0).slice(0, 5);

export default function Sell() {
  const { rates, setBookings, setSwap, user, notify } = useStore();
  const nav = useNavigate();
  const [karat, setKarat] = useState(18);
  const [grams, setGrams] = useState(20);
  const [cond, setCond] = useState("Worn");
  const [book, setBook] = useState(false);
  const [done, setDone] = useState(null);
  const [form, setForm] = useState({ name: user?.name || "", phone: user?.phone || "", day: 0, slot: SLOTS[1], what: "", mode: "Cash" });
  const q = useMemo(() => buybackQuote(rates, karat, +grams || 0, cond), [rates, karat, grams, cond]);
  const days = nextDays();

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !/^0?\d{10}$/.test(form.phone.replace(/\D/g, "").replace(/^234/, "0"))) { notify("Add your name and a valid phone number"); return; }
    const ref = "APR-" + Math.floor(10000 + Math.random() * 89999);
    const b = { ref, ...form, date: days[form.day].toDateString(), karat, grams: +grams, cond, quote: form.mode === "Cash" ? q.cash : q.swap, created: new Date().toISOString() };
    setBookings((x) => [b, ...x]); setBook(false); setDone(b);
  };
  const useAsCredit = () => { setSwap({ karat, grams: +grams, cond, credit: q.swap }); notify("Swap credit added to your next order"); nav("/shop"); };

  return (
    <>
      <section className="split" style={{ minHeight: 560, borderBottom: "1px solid var(--line)" }}>
        <div className="copy">
          <Reveal><span className="eyebrow">We buy · We swap</span></Reveal>
          <Reveal delay={.06}><h1 className="h1" style={{ fontSize: "clamp(44px, 6vw, 88px)" }}>Your old gold,<br /><em>priced honestly.</em></h1></Reveal>
          <Reveal delay={.12}><p className="lead">No haggling at the counter. Enter the weight and karat, see what we pay, and book a time. We test it with you watching and pay by transfer before you leave.</p></Reveal>
        </div>
        <div className="media"><img className="top" src={IMG("man-kaftan")} alt="Customer at the showroom" /></div>
      </section>

      <section className="section">
        <div className="wrap" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "clamp(28px, 5vw, 70px)", alignItems: "start" }}>
          <div style={{ display: "grid", gap: 26 }}>
            <div><span className="eyebrow">Instant quote</span><h2 className="h2" style={{ marginTop: 12 }}>What is it <em>worth?</em></h2></div>
            <div className="field"><label>Karat</label><div className="chips">{[18, 21, 22, 24].map((k) => <button key={k} className={"chip" + (k === karat ? " on" : "")} onClick={() => setKarat(k)}>{k}k</button>)}</div>
              <span className="muted" style={{ fontSize: 12.5 }}>Look for 750 (18k), 875 (21k), 916 (22k) or 999 (24k) stamped near the clasp.</span></div>
            <div className="field"><label>Weight in grams</label><input className="input num" type="number" min="0" step="0.1" value={grams} onChange={(e) => setGrams(e.target.value)} />
              <span className="muted" style={{ fontSize: 12.5 }}>No scale? Guess. We weigh it properly when you come in.</span></div>
            <div className="field"><label>Condition</label><div className="chips">{CONDS.map((c) => <button key={c} className={"chip" + (c === cond ? " on" : "")} onClick={() => setCond(c)}>{c}</button>)}</div></div>
          </div>

          <div className="panel" style={{ padding: "clamp(24px, 4vw, 40px)", display: "grid", gap: 22, position: "sticky", top: 100 }}>
            <div style={{ display: "grid", gap: 6 }}>
              <span className="eyebrow">Cash today</span>
              <span className="num" style={{ font: "500 48px/1 var(--serif)" }}>{naira(q.cash)}</span>
              <span className="muted" style={{ fontSize: 13 }}>{grams || 0}g × {naira(perGram(rates, karat))} {karat}k rate, {cond.toLowerCase()}</span>
            </div>
            <div style={{ display: "grid", gap: 6, padding: "18px 0", borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)" }}>
              <span className="eyebrow" style={{ color: "var(--green)" }}>Or as swap credit</span>
              <span className="num" style={{ font: "500 36px/1 var(--serif)", color: "var(--green)" }}>{naira(q.swap)}</span>
              <span className="muted" style={{ fontSize: 13 }}>{naira(q.swap - q.cash)} more when you put it towards a new piece.</span>
            </div>
            <div style={{ display: "grid", gap: 10 }}>
              <button className="btn" onClick={() => setBook(true)}><CalendarCheck size={16} />Book an appraisal</button>
              <button className="btn ghost" onClick={useAsCredit}><RefreshCcw size={16} />Use as credit and shop</button>
            </div>
            <p className="muted" style={{ fontSize: 12 }}>Quote holds for 24 hours. Final price is set after testing in store.</p>
          </div>
        </div>
      </section>

      <section className="section green-sec" id="swap">
        <div className="wrap" style={{ display: "grid", gap: 50 }}>
          <div className="sec-head" style={{ marginBottom: 0 }}><div><span className="eyebrow light">How it works</span><h2 className="h2">Three steps, <em>one visit.</em></h2></div></div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 1, background: "rgba(255,255,255,.14)" }}>
            {[[Scale, "Weigh and test", "We weigh on a certified scale and test with acid and an XRF reader, at the counter, in front of you."],
              [Banknote, "Take the cash", `Paid by bank transfer before you leave. ${Math.round(rates.buyback * 100)}% of the day's rate for worn pieces.`],
              [RefreshCcw, "Or swap it up", "Put the value towards any piece in the shop. Credit pays 5% more than cash, and the difference is all you pay."]].map(([I, t, d], i) => (
              <Reveal key={t} delay={i * .08} style={{ background: "var(--green)", padding: 32, display: "grid", gap: 14, alignContent: "start" }}>
                <span className="roman" style={{ color: "var(--gold-2)", fontSize: 13 }}>{["I", "II", "III"][i]}</span>
                <I size={24} strokeWidth={1.4} color="#D6B46E" />
                <b style={{ font: "500 26px/1.1 var(--serif)" }}>{t}</b>
                <p className="muted">{d}</p>
              </Reveal>
            ))}
          </div>
          <p className="muted" style={{ fontSize: 13 }}>Bring a valid ID. We do not buy pieces we cannot trace to their owner.</p>
        </div>
      </section>

      <Modal open={book} onClose={() => setBook(false)} width={500}>
        <form onSubmit={submit} style={{ display: "grid", gap: 18 }}>
          <div><span className="eyebrow">Book an appraisal</span><h3 className="h3" style={{ marginTop: 8 }}>{grams}g of {karat}k · about {naira(form.mode === "Cash" ? q.cash : q.swap)}</h3></div>
          <div className="row2">
            <div className="field"><label>Name</label><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div className="field"><label>Phone</label><input className="input" inputMode="tel" placeholder="0803 000 0000" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
          </div>
          <div className="field"><label>Day</label><div className="chips">{days.map((d, i) => <button type="button" key={i} className={"chip" + (form.day === i ? " on" : "")} onClick={() => setForm({ ...form, day: i })}>{d.toLocaleDateString("en-NG", { weekday: "short", day: "numeric" })}</button>)}</div></div>
          <div className="field"><label>Time</label><div className="chips">{SLOTS.map((s) => <button type="button" key={s} className={"chip" + (form.slot === s ? " on" : "")} onClick={() => setForm({ ...form, slot: s })}>{s}</button>)}</div></div>
          <div className="field"><label>I want</label><div className="chips">{["Cash", "Swap credit"].map((s) => <button type="button" key={s} className={"chip" + (form.mode === s ? " on" : "")} onClick={() => setForm({ ...form, mode: s })}>{s}</button>)}</div></div>
          <div className="field"><label>What are you bringing? (optional)</label><input className="input" placeholder="Broken rope chain and two rings" value={form.what} onChange={(e) => setForm({ ...form, what: e.target.value })} /></div>
          <button className="btn">Confirm booking</button>
        </form>
      </Modal>

      <Modal open={!!done} onClose={() => setDone(null)}>
        {done && <div style={{ display: "grid", gap: 16, justifyItems: "start" }}>
          <span style={{ width: 48, height: 48, borderRadius: "50%", background: "var(--green)", color: "#fff", display: "grid", placeItems: "center" }}><Check size={22} /></span>
          <h3 className="h3">You're booked, {done.name.split(" ")[0]}</h3>
          <p className="muted">{done.date} at {done.slot}. Reference <b style={{ color: "var(--ink)" }}>{done.ref}</b>. We will send a WhatsApp reminder the morning before.</p>
          <p style={{ fontSize: 13 }}>{STORE.address}</p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}><button className="btn sm" onClick={() => setDone(null)}>Done</button><Link to="/shop" className="btn ghost sm">Browse while you wait <ArrowRight size={14} /></Link></div>
        </div>}
      </Modal>
    </>
  );
}
