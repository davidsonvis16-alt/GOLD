/* Paystack. Set VITE_PAYSTACK_PUBLIC_KEY in .env to take real payments (card, transfer, USSD).
   Without a key, checkout runs the built-in simulated sheet so the full flow works without a key. */
const KEY = import.meta.env.VITE_PAYSTACK_PUBLIC_KEY;
export const livePayments = !!KEY;

function loadScript() {
  return new Promise((res, rej) => {
    if (window.PaystackPop) return res(window.PaystackPop);
    const s = document.createElement("script");
    s.src = "https://js.paystack.co/v2/inline.js"; s.onload = () => res(window.PaystackPop); s.onerror = rej;
    document.head.appendChild(s);
  });
}

export async function payWithPaystack({ email, amount, reference, phone, channels }) {
  const Pop = await loadScript();
  return new Promise((resolve, reject) => {
    new Pop().newTransaction({
      key: KEY, email, amount: Math.round(amount * 100), currency: "NGN", reference, channels,
      metadata: { custom_fields: [{ display_name: "Phone", variable_name: "phone", value: phone }] },
      onSuccess: (t) => resolve(t.reference), onCancel: () => reject(new Error("cancelled")),
    });
  });
}
