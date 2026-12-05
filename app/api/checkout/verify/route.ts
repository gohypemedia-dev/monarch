import { BRAND } from "@/data/spices";
import { verifyPaymentSignature, razorpayKeys } from "@/lib/razorpay";
import { emailConfigured, ownerAddress, sendEmail } from "@/lib/notify";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const orderId = typeof body.razorpay_order_id === "string" ? body.razorpay_order_id : "";
  const paymentId = typeof body.razorpay_payment_id === "string" ? body.razorpay_payment_id : "";
  const signature = typeof body.razorpay_signature === "string" ? body.razorpay_signature : "";

  if (!orderId || !paymentId || !signature || !verifyPaymentSignature(orderId, paymentId, signature)) {
    return Response.json({ ok: false, error: "We couldn't verify this payment." }, { status: 400 });
  }

  // Best effort: email the paid order to the team and the buyer.
  if (emailConfigured()) {
    try {
      const keys = razorpayKeys()!;
      const response = await fetch(`https://api.razorpay.com/v1/orders/${encodeURIComponent(orderId)}`, {
        headers: { Authorization: `Basic ${Buffer.from(`${keys.keyId}:${keys.keySecret}`).toString("base64")}` },
        cache: "no-store",
      });
      if (response.ok) {
        const order = (await response.json()) as { receipt?: string; amount?: number; notes?: Record<string, string> };
        const notes = order.notes ?? {};
        const items = Object.keys(notes).filter(key => key.startsWith("items_")).sort().map(key => notes[key]).join("").split("; ").join("\n");
        const text = [
          `Paid order ${order.receipt} · ${notes.buyer ?? "Customer"}`,
          `Payment ID: ${paymentId}`,
          `Amount: ₹${((order.amount ?? 0) / 100).toLocaleString("en-IN")}`,
          "",
          items,
          "",
          notes.totals ?? "",
          notes.shipping ?? "",
          "",
          notes.name, notes.phone, notes.email, notes.address, notes.gstin ? `GSTIN: ${notes.gstin}` : "", notes.notes ? `Notes: ${notes.notes}` : "",
        ].filter(line => line !== undefined).join("\n");
        await sendEmail({ to: ownerAddress(), subject: `Paid order ${order.receipt} · ${notes.name ?? ""}`, text, replyTo: notes.email });
        if (notes.email) {
          await sendEmail({ to: notes.email, subject: `${BRAND.name}: order ${order.receipt} confirmed`, text: `Thank you for your order. We'll pack it fresh and send it your way.\n\n${text}`, replyTo: ownerAddress() });
        }
      }
    } catch (error) {
      console.error("Order email failed", error);
    }
  }

  return Response.json({ ok: true, orderId, paymentId });
}
