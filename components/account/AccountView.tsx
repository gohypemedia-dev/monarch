"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LogOut, Package, UserRound } from "lucide-react";
import SignInForm from "./SignInForm";
import ProductCard from "../shop/ProductCard";
import { useFavourites } from "../shop/useFavourites";
import { readOrders, useAccount, type SavedOrder } from "./useAccount";
import { useCart } from "../cart/CartProvider";
import { PAY_METHODS, ROLES, ROLE_ORDER, formatMoney } from "@/data/shop";
import { addressLines, EMPTY_CUSTOMER, type Customer } from "@/data/checkout";
import { BRAND } from "@/data/spices";

const STATUS_LABEL: Record<SavedOrder["status"], string> = { paid: "Paid", placed: "Placed", quote: "Quote requested" };

export default function AccountView() {
  const account = useAccount();
  const favourites = useFavourites();
  const { role, setRole, currency } = useCart();
  const [orders, setOrders] = useState<SavedOrder[]>([]);
  const [details, setDetails] = useState<Customer | null>(null);

  useEffect(() => {
    setOrders(readOrders());
    try {
      const saved = JSON.parse(window.localStorage.getItem("mf-checkout-customer") ?? "null");
      if (saved && typeof saved === "object") setDetails({ ...EMPTY_CUSTOMER, ...saved });
    } catch {
      /* No saved details. */
    }
  }, []);

  return (
    <section className="pt-10 sm:pt-14 pb-[var(--section-space)]">
      <div className="site-container">
        <h1 className="section-title">{account.user ? <>Welcome <em>back.</em></> : <>My <em>account.</em></>}</h1>

        {account.loading ? (
          <div className="mt-10 h-48 rounded-[var(--radius-lg)] bg-[#e7e4df] animate-pulse max-w-[520px]" aria-busy="true" aria-label="Loading account" />
        ) : !account.user ? (
          <div className="mt-8 grid lg:grid-cols-[minmax(0,520px)_minmax(0,1fr)] gap-10 items-start">
            <div>
              <p className="section-lead !mt-0 mb-6">Use your mobile number or email address. We send you a one-time code, so there is no password to remember.</p>
              <SignInForm account={account} onSignedIn={account.refresh} />
              <p className="mt-4 text-xs text-[#75675d]">By signing in you agree to be contacted by {BRAND.legalName} about your orders. You can always check out as a guest.</p>
            </div>
            {orders.length > 0 && <OrderList orders={orders} />}
          </div>
        ) : (
          <div className="mt-8 grid lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] gap-8 items-start">
            <aside className="space-y-4">
              <div className="rounded-[var(--radius-lg)] bg-white border border-[#dedad3] p-6 shadow-[var(--shadow-card)]">
                <span className="grid place-items-center w-12 h-12 rounded-full bg-[#2b0711]/8 text-[#2b0711]"><UserRound size={22} /></span>
                <p className="mt-4 font-serif text-2xl text-[#1f1a16] break-all">{details?.name || account.user.id}</p>
                <p className="text-sm text-[#75675d] break-all">{account.user.id}</p>
                <button type="button" onClick={account.signOut} className="mt-5 inline-flex items-center gap-2 text-sm text-[#2b0711] hover:underline underline-offset-4 cursor-pointer">
                  <LogOut size={15} /> Sign out
                </button>
              </div>

              <div className="rounded-[var(--radius-lg)] bg-white border border-[#dedad3] p-6 shadow-[var(--shadow-card)]">
                <p className="font-serif text-xl text-[#1f1a16]">Buying as</p>
                <div className="mt-3 grid grid-cols-2 gap-1.5">
                  {ROLE_ORDER.map(option => (
                    <button key={option} type="button" aria-pressed={role === option} onClick={() => setRole(option)} className={`h-10 rounded-[var(--radius)] text-sm font-semibold transition-colors cursor-pointer ${role === option ? "bg-[#2b0711] text-white" : "border border-[#d9d4cc] text-[#3d342d] hover:border-[#2b0711]/50"}`}>
                      {ROLES[option].name}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-xs text-[#75675d]">Prices shown in {currency}. Change currency in the top bar.</p>
              </div>

              <div className="rounded-[var(--radius-lg)] bg-white border border-[#dedad3] p-6 shadow-[var(--shadow-card)]">
                <p className="font-serif text-xl text-[#1f1a16]">Delivery details</p>
                {details?.address1 || details?.city ? (
                  <address className="mt-2 not-italic text-sm leading-relaxed text-[#5d5148]">
                    {[details.name, details.phone, ...addressLines(details)].filter(Boolean).map(line => <span key={line} className="block">{line}</span>)}
                  </address>
                ) : (
                  <p className="mt-2 text-sm text-[#75675d]">Your details are saved on this device after your first order.</p>
                )}
              </div>
            </aside>

            {orders.length > 0 ? (
              <OrderList orders={orders} />
            ) : (
              <div className="rounded-[var(--radius-lg)] bg-white border border-[#dedad3] p-8 shadow-[var(--shadow-card)] text-center">
                <span className="inline-grid place-items-center w-14 h-14 rounded-full bg-[#2b0711]/8 text-[#2b0711]"><Package size={24} /></span>
                <p className="mt-4 font-serif text-2xl text-[#1f1a16]">No orders yet.</p>
                <p className="mt-1 text-sm text-[#75675d]">Orders you place on this device will appear here.</p>
                <Link href="/shop" className="mt-5 inline-flex px-6 py-3 rounded-[var(--radius)] bg-[#2b0711] hover:bg-[#1f050c] text-white text-sm font-semibold transition-colors">Shop spices</Link>
              </div>
            )}
          </div>
        )}

        {favourites.ids.length > 0 && (
          <div className="mt-14">
            <h2 className="font-serif text-3xl text-[#1f1a16]">Saved spices</h2>
            <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {favourites.ids.map(id => <ProductCard key={id} spiceId={id} />)}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function OrderList({ orders }: { orders: SavedOrder[] }) {
  return (
    <div className="rounded-[var(--radius-lg)] bg-white border border-[#dedad3] p-5 shadow-[var(--shadow-card)] sm:p-7">
      <h2 className="font-serif text-2xl text-[#1f1a16]">Recent orders</h2>
      <p className="text-xs text-[#75675d] mt-1">Orders placed on this device.</p>
      <ul className="mt-4 divide-y divide-[#e7e4e0]">
        {orders.map(order => (
          <li key={order.receipt} className="py-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-semibold text-[#30241e]">{order.receipt} <span className="font-normal text-[#75675d]">· {ROLES[order.role].name}</span></p>
              <p className="font-serif text-xl text-[#1f1a16] tabular-nums lining-nums">{formatMoney(order.totals.total)}</p>
            </div>
            <p className="text-xs text-[#75675d] mt-0.5">
              {new Date(order.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
              {" · "}{STATUS_LABEL[order.status]}
              {order.payment !== "quote" ? ` · ${PAY_METHODS[order.payment].label}` : ""}
            </p>
            <p className="text-sm text-[#5d5148] mt-1.5">{order.totals.lines.map(line => `${line.qty} × ${line.name}`).join(", ")}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
