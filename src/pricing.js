/* One source of truth for money. Everything is derived from two numbers the owner sets daily:
   the 24k spot price in USD per gram and the naira street rate. */
export const PURITY = { 24: 0.999, 22: 0.916, 21: 0.875, 18: 0.75 };
export const WORK = { chains: 16000, bracelets: 18000, rings: 22000, earrings: 22000, bullion: 0 }; // ₦ per gram workmanship
export const DEFAULT_RATES = { spot: 119.62, fx: 1505, updated: "2026-12-11T09:00:00+01:00", buyback: 0.9 };

export const perGram = (rates, k) => Math.round(rates.spot * PURITY[k] * rates.fx);
const round = (n, to = 500) => Math.round(n / to) * to;

export function priceOf(p, rates, optIndex = 0) {
  if (p.usd) return { total: round(p.usd * rates.fx, 1000), lines: [["Street price", `$${p.usd.toLocaleString()}`], ["Rate", `₦${rates.fx.toLocaleString()}/$`]] };
  const o = p.options[optIndex] || p.options[0];
  const gold = o.weight * perGram(rates, p.karat);
  const work = p.bullion ? Math.round(gold * 0.035) : o.weight * WORK[p.cat];
  const stones = (o.stonesUsd || 0) * rates.fx;
  const total = round(gold + work + stones);
  const lines = [[`Gold, ${o.weight}g × ₦${perGram(rates, p.karat).toLocaleString()}`, naira(gold)],
    [p.bullion ? "Minting & assay (3.5%)" : `Workmanship at ₦${WORK[p.cat].toLocaleString()}/g`, naira(work)]];
  if (stones) lines.push([`Diamonds / stones`, naira(stones)]);
  return { total, lines, weight: o.weight };
}

export const fromPrice = (p, rates) => priceOf(p, rates, 0).total;
export const naira = (n) => "₦" + Math.round(n).toLocaleString("en-NG");
export const short = (n) => n >= 1e6 ? "₦" + (n / 1e6).toFixed(n >= 1e7 ? 1 : 2).replace(/\.?0+$/, "") + "m" : naira(n);

export function buybackQuote(rates, karat, grams, condition) {
  const melt = grams * perGram(rates, karat);
  const factor = { "Like new": rates.buyback + 0.03, Worn: rates.buyback, "Broken / scrap": rates.buyback - 0.04 }[condition] ?? rates.buyback;
  return { cash: round(melt * factor), swap: round(melt * (factor + 0.05)), melt };
}

/* Delivery */
export const DELIVERY = [
  { key: "lagos", name: "Lagos same-day", note: "Dispatch rider with ID, before 7pm if ordered by 2pm", fee: 7500 },
  { key: "nation", name: "Insured nationwide", note: "Sealed and insured, 1–3 working days to any state", fee: 15000 },
  { key: "pickup", name: "Collect at Tejuosho", note: "Weigh it in front of you, free", fee: 0 },
];
