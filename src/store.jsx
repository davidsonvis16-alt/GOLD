import { createContext, useContext, useEffect, useMemo, useState, useCallback } from "react";
import { DEFAULT_RATES, priceOf } from "./pricing";
import { products } from "./data";

const Ctx = createContext(null);
const load = (k, d) => { try { const v = localStorage.getItem("abg." + k); return v ? JSON.parse(v) : d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem("abg." + k, JSON.stringify(v)); } catch { /* private mode */ } };
function usePersist(k, d) {
  const [v, setV] = useState(() => load(k, d));
  useEffect(() => save(k, v), [k, v]);
  return [v, setV];
}

const SEED_ORDERS = [
  { id: "ABG-40917", date: "2026-11-28", items: [{ id: "e3", opt: 0, qty: 1, size: null }], total: 1022500, status: 4, pay: "Card", delivery: "lagos", cert: "ABG-26-01391" },
];

export function StoreProvider({ children }) {
  const [rates, setRates] = usePersist("rates", DEFAULT_RATES);
  const [cart, setCart] = usePersist("cart", []);
  const [wish, setWish] = usePersist("wish", []);
  const [user, setUser] = usePersist("user", null);
  const [orders, setOrders] = usePersist("orders", SEED_ORDERS);
  const [layaways, setLayaways] = usePersist("layaways", []);
  const [bookings, setBookings] = usePersist("bookings", []);
  const [swap, setSwap] = usePersist("swap", null);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const notify = useCallback((msg) => { setToast({ msg, t: Date.now() }); }, []);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 2600); return () => clearTimeout(t); }, [toast]);

  const byId = useMemo(() => Object.fromEntries(products.map((p) => [p.id, p])), []);
  const lines = cart.map((l) => { const p = byId[l.id]; const pr = priceOf(p, rates, l.opt); return { ...l, p, unit: pr.total, sum: pr.total * l.qty }; });
  const subtotal = lines.reduce((s, l) => s + l.sum, 0);

  const add = (id, opt = 0, size = null, qty = 1) => {
    setCart((c) => {
      const i = c.findIndex((l) => l.id === id && l.opt === opt && l.size === size);
      if (i > -1) { const n = [...c]; n[i] = { ...n[i], qty: n[i].qty + qty }; return n; }
      return [...c, { id, opt, size, qty }];
    });
    setCartOpen(true);
  };
  const setQty = (i, q) => setCart((c) => q < 1 ? c.filter((_, j) => j !== i) : c.map((l, j) => (j === i ? { ...l, qty: q } : l)));
  const toggleWish = (id) => { setWish((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id])); notify(wish.includes(id) ? "Removed from your wishlist" : "Saved to your wishlist"); };

  const value = { rates, setRates, cart, setCart, lines, subtotal, add, bookings, setBookings, swap, setSwap, setQty, wish, toggleWish, user, setUser,
    orders, setOrders, layaways, setLayaways, cartOpen, setCartOpen, toast, notify, byId };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useStore = () => useContext(Ctx);
