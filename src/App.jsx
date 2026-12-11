import { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Header, Footer, CartDrawer, Toast, WaFloat } from "./components/Chrome";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import Product from "./pages/Product";
import Sell from "./pages/Sell";
import Verify from "./pages/Verify";
import Checkout from "./pages/Checkout";
import Account from "./pages/Account";

export default function App() {
  const loc = useLocation();
  useEffect(() => { if (!loc.hash) window.scrollTo(0, 0); else setTimeout(() => document.querySelector(loc.hash)?.scrollIntoView(), 300); }, [loc.pathname, loc.hash]);
  return (
    <>
      <Header />
      <AnimatePresence mode="wait">
        <motion.main key={loc.pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .25 }}>
          <Routes location={loc}>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/shop/:cat" element={<Shop />} />
            <Route path="/p/:id" element={<Product />} />
            <Route path="/sell" element={<Sell />} />
            <Route path="/verify" element={<Verify />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/account" element={<Account />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </motion.main>
      </AnimatePresence>
      <Footer />
      <CartDrawer />
      <Toast />
      <WaFloat />
    </>
  );
}
