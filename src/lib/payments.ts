/*
 * Payment configuration — UPI (Level 1 checkout).
 *
 * The VPA and price are read from public env vars so they can be changed
 * from Vercel without a redeploy of code. They are public by design:
 * the checkout page shows the payee VPA to buyers.
 *
 * SET THESE IN VERCEL (Project → Settings → Environment Variables):
 *   NEXT_PUBLIC_UPI_VPA      — the UPI ID that receives money (parent's GPay/Paytm UPI ID)
 *   NEXT_PUBLIC_UPI_PAYEE    — the name shown in the UPI app (e.g. "RCU Studios")
 *   NEXT_PUBLIC_COURSE_PRICE — price in whole rupees (default 499)
 */

export const PAYMENT = {
  vpa: process.env.NEXT_PUBLIC_UPI_VPA || "",
  payee: process.env.NEXT_PUBLIC_UPI_PAYEE || "RCU Studios",
  amount: Number(process.env.NEXT_PUBLIC_COURSE_PRICE) || 499,
  currency: "INR",
  productName: "The Cutting Room",
  productDescription: "RCU Studios — Cutting Room Annual Membership",
};

/** True while the real UPI ID has not been configured yet (shows owner warning). */
export function isVpaConfigured(): boolean {
  return /^[a-zA-Z0-9.\-_]{2,64}@[a-zA-Z]{2,32}$/.test(PAYMENT.vpa);
}

/**
 * Standard UPI deep link — opens GPay / Paytm / PhonePe / any UPI app
 * with the payee, amount and note pre-filled.
 */
export function buildUpiLink(reference: string): string {
  const params = new URLSearchParams({
    pa: PAYMENT.vpa,
    pn: PAYMENT.payee,
    am: String(PAYMENT.amount),
    cu: PAYMENT.currency,
    tn: `${PAYMENT.productName} · ${reference}`,
  });
  return `upi://pay?${params.toString()}`;
}

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}
