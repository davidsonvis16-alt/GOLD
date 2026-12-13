import { useEffect, useMemo, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Search, User, Heart, ShoppingBag, Menu, X, ChevronLeft, ChevronRight, Minus, Plus, MessageCircle, Check, MapPin, Phone, Mail, ShieldCheck } from "lucide-react";
const Instagram = ({ size = 16 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" /></svg>;
import { useStore } from "../store";
import { perGram, naira, short, fromPrice } from "../pricing";
import { products, IMG, STORE } from "../data";
import { Seal, Wordmark } from "./Logo";

export const fmtDate = (iso) => new Date(iso).toLocaleString("en-NG", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export function RateBar() {
  const { rates } = useStore();
  return (
    <div className="ratebar">
      <Link to="/#rate" className="num">
        Today's gold rate&ensp; {[24, 21, 18].map((k) => <span key={k}>{k}k <b>{naira(perGram(rates, k))}</b>/g</span>)}
      </Link>
    </div>
  );
}

const NAV = [["/shop", "Jewellery"], ["/shop/chains", "Chains"], ["/shop/watches", "Watches"], ["/shop/bullion", "Gold Bars"], ["/sell", "Sell & Swap"], ["/verify", "Verify"]];

export function Header() {
  const { lines, setCartOpen, wish } = useStore();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const loc = useLocation();
  useEffect(() => { setMenu(false); setSearch(false); }, [loc.pathname]);
  const count = lines.reduce((s, l) => s + l.qty, 0);
  // Tiffany-style: slim bar once you scroll down, menu row comes back when you scroll up
  const [compact, setCompact] = useState(false);
  const [navHidden, setNavHidden] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const on = () => {
      const y = window.scrollY;
      setCompact(y > 120);
      if (Math.abs(y - last) > 6) { setNavHidden(y > 120 && y > last); last = y; }
    };
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <>
      <RateBar />
      <header className={"header" + (compact ? " compact" : "") + (navHidden ? " nav-hidden" : "")}>
        <div className="wrap top">
          <div className="left">
            <button className="icon-btn burger" onClick={() => setMenu(true)} aria-label="Menu"><Menu size={22} strokeWidth={1.25} /></button>
            <a className="util" href={waLink("Hello, I'd like to book a viewing at the Tejuosho showroom.")} target="_blank" rel="noreferrer">Book a viewing</a>
            <a className="util" href={`mailto:${STORE.email}`}>Contact us</a>
          </div>
          <Link to="/" className="brand" aria-label="Abdulbaqee Gold home">
            <span className="seal"><Seal size={46} id="hdr" /></span>
            <span className="wm"><Wordmark height={34} /></span>
          </Link>
          <div className="tools">
            <button className="icon-btn" onClick={() => setSearch(true)} aria-label="Search"><Search size={19} strokeWidth={1.25} /></button>
            <Link className="icon-btn hide-sm" to="/account" aria-label="Account"><User size={19} strokeWidth={1.25} /></Link>
            <Link className="icon-btn hide-sm" to="/account?tab=wishlist" aria-label="Wishlist"><Heart size={19} strokeWidth={1.25} />{wish.length > 0 && <span className="count">{wish.length}</span>}</Link>
            <button className="icon-btn" onClick={() => setCartOpen(true)} aria-label="Bag"><ShoppingBag size={19} strokeWidth={1.25} />{count > 0 && <span className="count">{count}</span>}</button>
          </div>
        </div>
        <nav className="mainnav">{NAV.map(([to, l]) => <NavLink key={to} to={to} end>{l}</NavLink>)}</nav>
      </header>
      <AnimatePresence>
        {menu && (
          <motion.div className="mobile-nav" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 30 }}>
              <Wordmark height={34} /><button className="icon-btn" onClick={() => setMenu(false)} aria-label="Close"><X size={24} strokeWidth={1.5} /></button>
            </div>
            {[["/", "Home"], ...NAV, ["/account", "Account"], ["/account?tab=wishlist", "Wishlist"]].map(([to, l]) => <Link key={to} to={to}>{l}</Link>)}
            <p className="muted" style={{ marginTop: "auto", fontSize: 13 }}>{STORE.address}</p>
          </motion.div>
        )}
        {search && <SearchOverlay onClose={() => setSearch(false)} />}
      </AnimatePresence>
    </>
  );
}

function SearchOverlay({ onClose }) {
  const [q, setQ] = useState("");
  const { rates } = useStore();
  const nav = useNavigate();
  const hits = useMemo(() => {
    const s = q.trim().toLowerCase(); if (!s) return [];
    return products.filter((p) => (p.name + " " + p.cat + " " + (p.brand || "") + " " + (p.karat ? p.karat + "k" : "")).toLowerCase().includes(s)).slice(0, 6);
  }, [q]);
  useEffect(() => { const k = (e) => e.key === "Escape" && onClose(); addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, [onClose]);
  return (
    <>
      <motion.div className="scrim" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.div className="search" initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -30, opacity: 0 }} transition={{ duration: .3 }}>
        <div className="wrap" style={{ padding: 0 }}>
          <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
            <input autoFocus placeholder="Cuban, rope, Hublot, 21k…" value={q} onChange={(e) => setQ(e.target.value)} />
            <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={24} strokeWidth={1.5} /></button>
          </div>
          <div style={{ display: "grid", gap: 4, marginTop: 18 }}>
            {hits.map((p) => (
              <button key={p.id} onClick={() => nav(`/p/${p.id}`)} style={{ display: "flex", gap: 14, alignItems: "center", padding: "8px 0", textAlign: "left" }}>
                <img src={IMG(p.img[0], 1)} alt="" style={{ width: 52, height: 52, objectFit: "cover" }} />
                <span style={{ flex: 1, font: "500 20px var(--serif)" }}>{p.name}</span>
                <span className="num" style={{ fontWeight: 600, fontSize: 14 }}>{short(fromPrice(p, rates))}</span>
              </button>
            ))}
            {q && !hits.length && <p className="muted">Nothing yet for "{q}". Message us on WhatsApp and we will source it.</p>}
            {!q && <div className="chips">{["Cuban", "Rope", "Bangle", "Hublot", "Gold bar", "Hoops"].map((t) => <button key={t} className="chip" onClick={() => setQ(t)}>{t}</button>)}</div>}
          </div>
        </div>
      </motion.div>
    </>
  );
}

export function CartDrawer() {
  const { cartOpen, setCartOpen, lines, setQty, subtotal } = useStore();
  const nav = useNavigate();
  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.div className="scrim" onClick={() => setCartOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside className="drawer" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "tween", duration: .42, ease: [.2, .7, .2, 1] }}>
            <div className="drawer-head"><span className="h3">Your bag</span><button className="icon-btn" onClick={() => setCartOpen(false)} aria-label="Close"><X size={22} strokeWidth={1.5} /></button></div>
            <div className="drawer-body">
              {!lines.length && <div className="empty"><ShoppingBag size={30} strokeWidth={1.2} /><p className="h3">Your bag is empty</p><p className="muted">Prices follow today's gold rate.</p><button className="btn ghost sm" onClick={() => { setCartOpen(false); nav("/shop"); }}>Shop jewellery</button></div>}
              {lines.map((l, i) => (
                <div className="line" key={i}>
                  <img src={IMG(l.p.img[0], 1)} alt={l.p.name} />
                  <div style={{ display: "grid", gap: 6 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}><span className="t">{l.p.name}</span><button onClick={() => setQty(i, 0)} aria-label="Remove" className="muted"><X size={16} /></button></div>
                    <span className="muted" style={{ fontSize: 12.5 }}>{[l.p.karat && `${l.p.karat}k`, l.p.options?.[l.opt]?.label, l.size && `Size ${l.size}`, l.p.condition].filter(Boolean).join(", ")}</span>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 4 }}>
                      <div className="qty"><button onClick={() => setQty(i, l.qty - 1)} aria-label="Less"><Minus size={13} /></button><span>{l.qty}</span><button onClick={() => setQty(i, l.qty + 1)} aria-label="More"><Plus size={13} /></button></div>
                      <b className="num">{naira(l.sum)}</b>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {lines.length > 0 && (
              <div className="drawer-foot">
                <div className="sumrow"><span>Subtotal</span><b className="num">{naira(subtotal)}</b></div>
                <p className="muted" style={{ fontSize: 12.5 }}>Price is locked for 30 minutes at checkout. Old gold can be swapped against this order.</p>
                <button className="btn block" onClick={() => { setCartOpen(false); nav("/checkout"); }}>Checkout</button>
                <a className="btn ghost block" href={waLink(`Hello Abdulbaqee Gold, I want to order:\n${lines.map((l) => `• ${l.p.name}${l.p.options ? " (" + l.p.options[l.opt].label + ")" : ""} × ${l.qty} = ${naira(l.sum)}`).join("\n")}\nTotal: ${naira(subtotal)}`)} target="_blank" rel="noreferrer"><MessageCircle size={16} /> Order on WhatsApp</a>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

export const waLink = (text) => STORE.whatsappNumber ? `https://wa.me/${STORE.whatsappNumber}?text=${encodeURIComponent(text)}` : STORE.whatsappLink;

export function ProductCard({ p, i = 0 }) {
  const { rates, wish, toggleWish, add } = useStore();
  const on = wish.includes(p.id);
  const from = fromPrice(p, rates);
  return (
    <div className="card">
      <div className="ph">
        <Link to={`/p/${p.id}`} aria-label={p.name}>
          <img className="main" src={IMG(p.img[0], 1)} alt={p.name} loading="lazy" />
          {p.img[1] && <img className="alt" src={IMG(p.img[1], 1)} alt="" loading="lazy" />}
        </Link>
        <button className={"icon-btn heart" + (on ? " on" : "")} onClick={() => toggleWish(p.id)} aria-label="Save"><Heart size={17} strokeWidth={1.25} fill={on ? "currentColor" : "none"} /></button>
      </div>
      <Link to={`/p/${p.id}`} style={{ display: "grid", gap: 4 }}>
        <span className="tag">{p.badge || "\u00a0"}</span>
        <span className="t">{p.name}</span>
        <span className="s">{p.usd ? `${p.brand}, ${p.condition.toLowerCase()}` : `${p.karat}k ${p.tone ? p.tone.toLowerCase() : "yellow"} gold, from ${p.options[0].weight}g`}</span>
        <span className="p num">{p.options && p.options.length > 1 && <small>From </small>}{naira(from)}</span>
      </Link>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="cols">
          <div style={{ display: "grid", gap: 20, alignContent: "start" }}>
            <div style={{ display: "grid", justifyItems: "start", gap: 18, color: "var(--green)" }}><Seal size={96} id="ft" /><Wordmark height={40} /></div>
            <p style={{ maxWidth: 340, lineHeight: 1.7 }}>We sell, we buy, we swap. Solid gold and Swiss watches from Tejuosho, priced by the gram and backed by a certificate you can check online.</p>
          </div>
          <div><h4>Shop</h4><Link to="/shop/chains">Chains</Link><Link to="/shop/bracelets">Bracelets & Bangles</Link><Link to="/shop/rings">Rings</Link><Link to="/shop/watches">Watches</Link><Link to="/shop/bullion">Gold Bars</Link></div>
          <div><h4>Services</h4><Link to="/sell">Sell your gold</Link><Link to="/sell#swap">Swap old for new</Link><Link to="/verify">Verify a certificate</Link><Link to="/account?tab=layaway">Pay small small</Link><Link to="/account">Track an order</Link></div>
          <div><h4>Showroom</h4>
            <p style={{ display: "flex", gap: 8 }}><MapPin size={16} style={{ marginTop: 7, flex: "none" }} />{STORE.address}</p>
            {STORE.hours.map(([d, h]) => <p key={d}>{d}: {h}</p>)}
            <a href={STORE.instagram} target="_blank" rel="noreferrer" style={{ display: "flex", gap: 8, alignItems: "center" }}><Instagram size={16} />@abdul_baqee_gold</a>
            <a href={STORE.whatsappLink} target="_blank" rel="noreferrer" style={{ display: "flex", gap: 8, alignItems: "center" }}><Phone size={16} />WhatsApp us</a>
            <a href={`mailto:${STORE.email}`} style={{ display: "flex", gap: 8, alignItems: "center" }}><Mail size={16} />{STORE.email}</a>
          </div>
        </div>
        <div className="base"><span>© 2026 {STORE.legal}. · Created by <a href="https://tessy.co.ke" target="_blank" rel="noopener noreferrer" style={{ color: "inherit" }}>Tessy</a></span><span style={{ display: "flex", gap: 8, alignItems: "center" }}><ShieldCheck size={14} />Card, transfer and USSD payments secured by Paystack</span></div>
      </div>
    </footer>
  );
}

export function Toast() {
  const { toast } = useStore();
  return <AnimatePresence>{toast && <motion.div key={toast.t} className="toast" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }}><Check size={16} />{toast.msg}</motion.div>}</AnimatePresence>;
}

export function WaFloat() { return null; }

// eslint-disable-next-line no-unused-vars
export const Reveal = ({ children, delay, ...r }) => <div {...r}>{children}</div>;

export function Modal({ open, onClose, children, width = 460, pad = 30 }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="scrim" style={{ zIndex: 79 }} onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <div className="modal-wrap">
            <motion.div className="modal" style={{ width: `min(${width}px, 100%)`, padding: pad }} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }} transition={{ duration: .3 }}>{children}</motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}

/* A row you swipe sideways (finger on phones, arrows or trackpad on desktop). Never moves on its own. */
export function Rail({ title, link, items }) {
  const ref = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const update = () => { const el = ref.current; if (!el) return; setEdge({ start: el.scrollLeft < 4, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 4 }); };
  useEffect(() => { update(); addEventListener("resize", update); return () => removeEventListener("resize", update); }, []);
  const go = (dir) => { const el = ref.current; el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" }); };
  return (
    <div className="rail-wrap">
      <div className="sec-head wrap">
        <h2 className="h2">{title}</h2>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          {link}
          <div className="rail-arrows">
            <button className="icon-btn" onClick={() => go(-1)} disabled={edge.start} aria-label="Previous"><ChevronLeft size={20} strokeWidth={1.25} /></button>
            <button className="icon-btn" onClick={() => go(1)} disabled={edge.end} aria-label="Next"><ChevronRight size={20} strokeWidth={1.25} /></button>
          </div>
        </div>
      </div>
      <div className="rail" ref={ref} onScroll={update}>
        {items.map((p) => <div className="rail-item" key={p.id}><ProductCard p={p} /></div>)}
      </div>
    </div>
  );
}
