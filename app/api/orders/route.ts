import { PAY_METHODS, ROLES } from "@/data/shop";
import { BRAND } from "@/data/spices";
import { emailConfigured, ownerAddress, sendEmail } from "@/lib/notify";
import { newReceipt, orderProblem, orderText, parseOrder } from "@/lib/orders";

// Orders that are not paid online: cash on delivery, bank transfer, and
// export quotation requests. They are emailed to the team and the buyer.
export async function POST(request: Request) {
  if (!emailConfigured()) {
    return Response.json(
      { error: `This option isn't available yet. Please pay online, or email ${BRAND.email} to place your order.` },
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

  const buyer = ROLES[order.role];
  if (!buyer.quote && PAY_METHODS[order.payment].online) {
    return Response.json({ error: "Please complete online payments through the secure payment window." }, { status: 400 });
  }

  const receipt = newReceipt();
  const kind = buyer.quote ? "Quotation request" : order.payment === "cod" ? "Cash on delivery order" : "Bank transfer order";
  const text = orderText(order, receipt);

  const sentToTeam = await sendEmail({
    to: ownerAddress(),
    subject: `${kind} ${receipt} · ${order.customer.name}`,
    text,
    replyTo: order.customer.email,
  });
  if (!sentToTeam) {
    return Response.json({ error: "We couldn't send your order. Please try again in a moment." }, { status: 502 });
  }

  const next = buyer.quote
    ? "Our export team will reply with a quotation, documentation details and payment terms."
    : order.payment === "cod"
      ? "We'll call to confirm, then deliver. Please keep the exact amount ready."
      : "We'll email an invoice with our bank details. Your order ships once payment is received.";
  await sendEmail({
    to: order.customer.email,
    subject: `${BRAND.name}: we've received your ${buyer.quote ? "quotation request" : "order"} ${receipt}`,
    text: `Thank you, ${order.customer.name.split(" ")[0]}.\n\n${next}\n\n${text}`,
    replyTo: ownerAddress(),
  }).catch(() => false);

  return Response.json({ ok: true, receipt, totals: order.totals, method: order.method, payment: order.payment, next });
}
