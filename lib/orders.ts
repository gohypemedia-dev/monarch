// Shared server-side order helpers: parsing the request, and the plain-text
// summary used in emails and payment notes.

import { PAY_METHODS, ROLES, SHIPPING, formatINR, isRole, priceCart, type OrderTotals, type PayMethod, type Role, type ShippingMethod } from "@/data/shop";
import { addressLines, validateCustomer, type Customer, type CustomerErrors } from "@/data/checkout";
import { BRAND } from "@/data/spices";

export interface ParsedOrder {
  role: Role;
  method: ShippingMethod;
  payment: PayMethod;
  totals: OrderTotals;
  customer: Customer;
  errors: CustomerErrors;
}

export function parseOrder(body: Record<string, unknown>): ParsedOrder {
  const role: Role = isRole(body.role) ? body.role : "customer";
  const method: ShippingMethod = body.shipping === "express" ? "express" : "standard";
  const allowed = ROLES[role].pay;
  const payment = (allowed as string[]).includes(String(body.payment)) ? (body.payment as PayMethod) : allowed[0];
  // Prices come only from the catalogue on the server, never from the browser.
  const totals = priceCart(role, body.items, method);
  const { customer, errors } = validateCustomer(body.customer, role);
  return { role, method, payment, totals, customer, errors };
}

/** Basic request checks shared by every order route. Returns an error message or null. */
export function orderProblem(order: ParsedOrder): { status: number; error: string; fields?: CustomerErrors } | null {
  if (order.totals.lines.length === 0) return { status: 400, error: "Your cart is empty." };
  if (order.totals.belowMinimum) {
    const line = order.totals.lines.find(item => item.belowMin)!;
    return { status: 400, error: `${line.name} needs at least ${line.min} per order.` };
  }
  if (Object.keys(order.errors).length > 0) return { status: 422, error: "Please check your details.", fields: order.errors };
  return null;
}

export function newReceipt(): string {
  return `MF-${Date.now().toString(36).toUpperCase()}`;
}

export function orderText(order: ParsedOrder, receipt: string, extra: string[] = []): string {
  const { role, totals, customer, method, payment } = order;
  const buyer = ROLES[role];
  return [
    `${buyer.quote ? "Quotation request" : "Order"} ${receipt} · ${buyer.name}`,
    "",
    ...totals.lines.map(line => `${line.qty} × ${line.name} — ${line.variant} @ ${formatINR(line.unitPrice)}${line.discount ? ` (−${Math.round(line.discount * 100)}%)` : ""} = ${formatINR(line.lineTotal)}`),
    "",
    `Items: ${formatINR(totals.subtotal)}${buyer.quote ? " (indicative)" : ""}`,
    role === "customer" ? `Delivery: ${SHIPPING[method].label}, ${totals.shipping ? formatINR(totals.shipping) : "free"}` : `Total weight: ${Math.round(totals.kg * 100) / 100} kg`,
    `Total: ${formatINR(totals.total)}`,
    `Payment: ${buyer.quote ? "By quotation (bank transfer)" : PAY_METHODS[payment].label}`,
    ...extra,
    "",
    customer.name,
    customer.phone,
    customer.email,
    ...addressLines(customer),
    customer.gstin ? `GSTIN: ${customer.gstin}` : "",
    customer.notes ? `Notes: ${customer.notes}` : "",
    "",
    `${BRAND.legalName} · ${BRAND.email}`,
  ].filter((line, index, all) => line !== "" || all[index - 1] !== "").join("\n");
}
