import { useLayoutEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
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
  // Each tap opens a fresh page at the top, no visible scrolling
  useLayoutEffect(() => { if (!loc.hash) window.scrollTo({ top: 0, behavior: "instant" }); else document.querySelector(loc.hash)?.scrollIntoView({ behavior: "instant" }); }, [loc.pathname, loc.hash]);
  return (
    <>
      <Header />
      <main>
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
      </main>
      <Footer />
      <CartDrawer />
      <Toast />
      <WaFloat />
    </>
  );
}
