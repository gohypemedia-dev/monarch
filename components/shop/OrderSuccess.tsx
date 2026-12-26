"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { PAY_METHODS, SHIPPING, formatMoney } from "@/data/shop";
import { BRAND } from "@/data/spices";
import { LAST_ORDER_KEY } from "./CheckoutView";
import type { SavedOrder } from "../account/useAccount";

export default function OrderSuccess() {
  const [order, setOrder] = useState<SavedOrder | null>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(window.sessionStorage.getItem(LAST_ORDER_KEY) ?? "null");
      if (saved?.receipt) setOrder(saved);
    } catch {
      /* Show the generic confirmation. */
    }
  }, []);

  const quote = order?.status === "quote";
  const label = !order ? "Order confirmed" : quote ? "Quotation requested" : order.status === "paid" ? "Paid" : "Order placed";
  const firstName = order?.customer.name.split(" ")[0];
  const next = !order
    ? "We'll pack your order fresh and email you updates."
    : order.next ?? (order.role === "customer" ? `We'll pack your order fresh and send updates to ${order.customer.email}. ${SHIPPING[order.method].label}: ${SHIPPING[order.method].eta}.` : `We'll send your GST invoice and dispatch details to ${order.customer.email}.`);

  return (
    <section className="section-space">
      <div className="site-container max-w-[720px]">
        <div className="text-center">
          <span className="inline-grid place-items-center w-16 h-16 rounded-full bg-[#902d50]/10 text-[#902d50]"><CheckCircle2 size={32} /></span>
          <h1 className="section-title !mt-6">{label}</h1>
          <p className="section-lead mx-auto">Thank you{firstName ? ", " + firstName : ""}. {next}</p>
        </div>

        {order && (
          <div className="mt-10 rounded-[var(--radius-lg)] bg-white border border-[#dedad3] p-5 shadow-[var(--shadow-card)] sm:p-7">
            <dl className="grid grid-cols-2 gap-4 text-sm pb-5 border-b border-[#e7e4e0]">
              <div><dt className="text-[#75675d]">{quote ? "Reference" : "Order number"}</dt><dd className="font-semibold text-[#30241e] mt-0.5">{order.receipt}</dd></div>
              <div>
                <dt className="text-[#75675d]">{order.paymentId ? "Payment ID" : "Payment"}</dt>
                <dd className="font-semibold text-[#30241e] mt-0.5 break-all">{order.paymentId ?? (order.payment === "quote" ? "By quotation" : PAY_METHODS[order.payment].label)}</dd>
              </div>
            </dl>
            <ul className="divide-y divide-[#e7e4e0]">
              {order.totals.lines.map(line => (
                <li key={line.key} className="flex justify-between gap-4 py-3 text-sm">
                  <span><span className="text-[#30241e] font-semibold">{line.qty} × {line.name}</span> <span className="text-[#75675d]">· {line.variant}</span></span>
                  <span className="tabular-nums lining-nums">{formatMoney(line.lineTotal)}</span>
                </li>
              ))}
            </ul>
            <dl className="pt-4 border-t border-[#e7e4e0] space-y-1.5 text-sm">
              {order.role === "customer" && <div className="flex justify-between"><dt className="text-[#5d5148]">Delivery</dt><dd className="tabular-nums lining-nums">{order.totals.shipping === 0 ? "Free" : formatMoney(order.totals.shipping)}</dd></div>}
              <div className="flex justify-between items-baseline">
                <dt className="font-semibold">{quote ? "Indicative total" : order.status === "paid" ? "Total paid" : "Total"}</dt>
                <dd className="font-serif text-2xl tabular-nums lining-nums">{formatMoney(order.totals.total)}</dd>
              </div>
            </dl>
          </div>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/shop" className="px-6 py-3 rounded-[var(--radius)] bg-[#902d50] hover:bg-[#72213e] text-white text-sm font-semibold transition-colors">Continue shopping</Link>
          <Link href="/account" className="px-6 py-3 rounded-[var(--radius)] border border-[#902d50] text-[#902d50] hover:bg-[#902d50]/5 text-sm font-semibold transition-colors">View my orders</Link>
          <a href={`mailto:${BRAND.email}${order ? `?subject=Order ${order.receipt}` : ""}`} className="px-6 py-3 text-sm font-semibold text-[#902d50] hover:underline underline-offset-4">Questions? Email us</a>
        </div>
      </div>
    </section>
  );
}
