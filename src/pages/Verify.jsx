import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ShieldCheck, ShieldAlert, Search } from "lucide-react";
import { useStore } from "../store";
import { CERTS, IMG, STORE } from "../data";
import { Seal, Wordmark } from "../components/Logo";

export function findCert(no, orders, byId) {
  const n = no.trim().toUpperCase();
  if (CERTS[n]) return { no: n, ...CERTS[n] };
  for (const o of orders) for (const it of o.items) if (it.cert === n) {
    const p = byId[it.id]; const opt = p.options?.[it.opt];
    return { no: n, piece: p.name + (opt ? `, ${opt.label}` : ""), karat: p.karat || "—", weight: opt?.weight || "—", issued: new Date(o.date).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }), owner: o.name ? o.name.split(" ").map((x) => x[0] + ".").join(" ") : "You", status: "Valid", img: p.img[0] };
  }
  return null;
}

export default function Verify() {
  const [sp] = useSearchParams();
  const { orders, byId } = useStore();
  const [no, setNo] = useState(sp.get("no") || "");
  const [res, setRes] = useState(() => (sp.get("no") ? findCert(sp.get("no"), orders, byId) || "none" : null));
  const check = (e) => { e?.preventDefault(); if (!no.trim()) return; setRes(findCert(no, orders, byId) || "none"); };

  return (
    <section className="section">
      <div className="wrap" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "clamp(32px, 6vw, 90px)", alignItems: "start" }}>
        <div style={{ display: "grid", gap: 24 }}>
          <span className="eyebrow">Certificate check</span>
          <h1 className="h1" style={{ fontSize: "clamp(44px, 6vw, 84px)" }}>Is it <em>really</em><br />ours?</h1>
          <p className="lead">Every piece we sell is registered with its karat, weight and date of sale. Buying second-hand, or just want peace of mind? Enter the number printed on the certificate.</p>
          <form onSubmit={check} style={{ display: "flex", gap: 10 }}>
            <input className="input num" style={{ textTransform: "uppercase", letterSpacing: ".06em" }} placeholder="ABG-26-01482" value={no} onChange={(e) => setNo(e.target.value)} aria-label="Certificate number" />
            <button className="btn" style={{ height: 50 }}><Search size={16} />Check</button>
          </form>
          <div style={{ fontSize: 13 }} className="muted">Try a sample: {Object.keys(CERTS).slice(0, 3).map((k) => <button key={k} className="num" onClick={() => { setNo(k); setRes(findCert(k, orders, byId)); }} style={{ textDecoration: "underline", marginRight: 12 }}>{k}</button>)}</div>
        </div>

        <AnimatePresence mode="wait">
          {res && res !== "none" && (
            <motion.div key={res.no} className="cert" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .45 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", color: "var(--green)", marginBottom: 26 }}>
                <Wordmark height={34} /><Seal size={62} id="cert" />
              </div>
              <span className="eyebrow">Certificate of authenticity</span>
              <h2 className="h3" style={{ margin: "10px 0 22px", fontSize: 32 }}>{res.piece}</h2>
              <div className="facts num" style={{ marginBottom: 22 }}>
                <div><span>Number</span>{res.no}</div><div><span>Purity</span>{res.karat}k</div>
                <div><span>Weight</span>{res.weight}g</div><div><span>Issued</span>{res.issued}</div>
                <div><span>Registered to</span>{res.owner}</div><div><span>Status</span>{res.status}</div>
              </div>
              <p style={{ display: "flex", gap: 10, alignItems: "center", color: res.status === "Valid" ? "var(--green)" : "var(--gold)", fontWeight: 600 }}>
                <ShieldCheck size={20} />{res.status === "Valid" ? "Genuine. This piece was sold by Abdulbaqee Gold." : "Genuine, but this piece has been sold back to us."}
              </p>
            </motion.div>
          )}
          {res === "none" && (
            <motion.div key="none" className="panel" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} style={{ display: "grid", gap: 14, padding: 36 }}>
              <ShieldAlert size={28} color="var(--red)" strokeWidth={1.4} />
              <h2 className="h3">We can't find that number</h2>
              <p className="muted">Check for typos. Our numbers look like ABG-26-01482. If someone sold you this piece as ours, do not pay until we have seen it. Bring it in and we test it free, or email a photo of the certificate to <a href={`mailto:${STORE.email}`} style={{ textDecoration: "underline", color: "var(--ink)" }}>{STORE.email}</a>.</p>
            </motion.div>
          )}
          {!res && (
            <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ position: "relative", aspectRatio: "4/3.6", overflow: "hidden" }}>
              <img src={IMG("display-tray")} alt="Gold jewellery on a display tray" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
