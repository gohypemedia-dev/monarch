// Server-side Razorpay helpers. Never import this from a client component:
// it reads the secret key.

import { createHmac, timingSafeEqual } from "node:crypto";

const API = "https://api.razorpay.com/v1";

export function razorpayKeys() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) return null;
  return { keyId, keySecret };
}

export interface RazorpayOrder {
  id: string;
  amount: number;
  currency: string;
  receipt: string;
  status: string;
}

export async function createRazorpayOrder(input: {
  amountPaise: number;
  receipt: string;
  notes: Record<string, string>;
}): Promise<RazorpayOrder> {
  const keys = razorpayKeys();
  if (!keys) throw new Error("Razorpay keys are not configured");
  const response = await fetch(`${API}/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${Buffer.from(`${keys.keyId}:${keys.keySecret}`).toString("base64")}`,
    },
    body: JSON.stringify({
      amount: input.amountPaise,
      currency: "INR",
      receipt: input.receipt,
      notes: input.notes,
    }),
    cache: "no-store",
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`Razorpay order failed (${response.status}): ${detail.slice(0, 300)}`);
  }
  return (await response.json()) as RazorpayOrder;
}

/** Checks the signature Razorpay returns to the browser after payment. */
export function verifyPaymentSignature(orderId: string, paymentId: string, signature: string): boolean {
  const keys = razorpayKeys();
  if (!keys) return false;
  const expected = createHmac("sha256", keys.keySecret).update(`${orderId}|${paymentId}`).digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(signature, "utf8");
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Razorpay allows 15 notes of up to 256 characters each. */
export function toNotes(entries: Record<string, string>, itemsText: string): Record<string, string> {
  const notes: Record<string, string> = {};
  for (const [key, value] of Object.entries(entries)) notes[key] = value.slice(0, 250);
  const room = 15 - Object.keys(notes).length;
  for (let i = 0; i < room && i * 250 < itemsText.length; i++) {
    notes[`items_${i + 1}`] = itemsText.slice(i * 250, (i + 1) * 250);
  }
  return notes;
}
