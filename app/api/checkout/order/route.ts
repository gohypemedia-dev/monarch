import { PAY_METHODS, ROLES, SHIPPING } from "@/data/shop";
import { addressLines } from "@/data/checkout";
import { createRazorpayOrder, razorpayKeys, toNotes } from "@/lib/razorpay";
import { newReceipt, orderProblem, parseOrder } from "@/lib/orders";

// Starts an online (Razorpay) payment for UPI, card or net banking.
export async function POST(request: Request) {
  const keys = razorpayKeys();
  if (!keys) {
    return Response.json(
      { error: "Online payment is not set up yet. Please choose another payment option or contact us to place your order." },
      { status: 503 },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const order = parseOrder(body);
  const problem = orderProblem(order);
  if (problem) return Response.json(problem, { status: problem.status });
  if (ROLES[order.role].quote || !PAY_METHODS[order.payment].online) {
    return Response.json({ error: "This order can't be paid online. Please choose another option." }, { status: 400 });
  }

  const { role, totals, customer, method } = order;
  const receipt = newReceipt();
  const itemsText = totals.lines.map(line => `${line.qty}x ${line.name} ${line.variant} @${line.unitPrice}`).join("; ");

  try {
    const created = await createRazorpayOrder({
      amountPaise: totals.total * 100,
      receipt,
      notes: toNotes(
        {
          buyer: ROLES[role].name,
          name: customer.name,
          phone: customer.phone,
          email: customer.email,
          address: addressLines(customer).join(", "),
          gstin: customer.gstin,
          shipping: role === "customer" ? `${SHIPPING[method].label} (₹${totals.shipping})` : "Freight confirmed with invoice",
          totals: `items ₹${totals.subtotal} + delivery ₹${totals.shipping} = ₹${totals.total}`,
          ...(customer.notes ? { notes: customer.notes } : {}),
        },
        itemsText,
      ),
    });

    return Response.json({
      keyId: keys.keyId,
      orderId: created.id,
      amount: created.amount,
      currency: created.currency,
      receipt,
      totals,
      method,
    });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "We couldn't start the payment. Please try again in a moment." }, { status: 502 });
  }
}
