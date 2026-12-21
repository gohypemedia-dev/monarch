"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "./CartProvider";
import { ROLES, SHIPPING, maxQty, packWord } from "@/data/shop";

const FREE_OVER = SHIPPING.standard.freeOver ?? 0;

export default function CartDrawer() {
  const cart = useCart();
  const { money, role } = cart;
  const buyer = ROLES[role];
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!cart.isOpen) {
      if (dialog.open) dialog.close();
      return;
    }
    const previousOverflow = document.body.style.overflow;
    if (!dialog.open) dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [cart.isOpen]);

  const remaining = Math.max(0, FREE_OVER - cart.subtotal);
  const progress = FREE_OVER ? Math.min(100, (cart.subtotal / FREE_OVER) * 100) : 100;
  const noun = buyer.quote ? "quote" : "cart";

  return (
    <dialog
      ref={dialogRef}
      aria-label={`Your ${noun}`}
      className="cart-drawer"
      onClose={cart.close}
      onCancel={cart.close}
      onClick={event => {
        if (event.target === event.currentTarget) cart.close();
      }}
    >
      <div className="cart-drawer__panel">
        <header className="flex items-center justify-between gap-4 px-6 py-5 border-b border-[#dedad3]">
          <div>
            <h2 className="font-serif text-[28px] leading-none font-medium text-[#1f1a16] lining-nums">
              Your {noun}
            </h2>
            <p className="mt-2 text-sm text-[#75675d]">{cart.lines.length} {cart.lines.length === 1 ? "item" : "items"}</p>
          </div>
          <button
            type="button"
            onClick={cart.close}
            aria-label={`Close ${noun}`}
            className="grid place-items-center w-11 h-11 rounded-full border border-[#812b44]/15 text-[#812b44] hover:bg-[#812b44]/5 transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </header>

        {cart.lines.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center gap-4 px-8">
            <span className="grid place-items-center w-16 h-16 rounded-full bg-[#812b44]/8 text-[#812b44]">
              <ShoppingBag size={26} />
            </span>
            <p className="font-serif text-2xl text-[#1f1a16]">Your {noun} is empty.</p>
            <p className="text-sm text-[#75675d] max-w-[280px]">{buyer.blurb}</p>
            <Link href="/shop" onClick={cart.close} className="mt-2 px-6 py-3 rounded-[var(--radius)] shadow-[var(--shadow-card)] bg-[#812b44] hover:bg-[#5f1c30] text-white text-sm font-semibold transition-colors">
              Browse spices
            </Link>
          </div>
        ) : (
          <>
            <div className="px-6 pt-4">
              {role === "customer" ? (
                <>
                  <p className="text-[13px] text-[#5d5148]">
                    {remaining > 0 ? (
                      <>Add <strong className="text-[#812b44]">{money(remaining)}</strong> more for free standard delivery.</>
                    ) : (
                      <strong className="text-[#812b44]">You have free standard delivery.</strong>
                    )}
                  </p>
                  <div className="mt-2 h-1.5 rounded-full bg-[#e7e4df] overflow-hidden" aria-hidden="true">
                    <div className="h-full rounded-full bg-[#812b44] transition-[width] duration-500" style={{ width: `${progress}%` }} />
                  </div>
                </>
              ) : (
                <p className="text-[13px] text-[#5d5148]">{buyer.moq}. {buyer.delivery}.</p>
              )}
            </div>

            <ul className="flex-1 overflow-y-auto px-6 py-4 space-y-3" data-lenis-prevent>
              {cart.lines.map(line => (
                <li key={line.key} className="flex gap-4 p-3 rounded-[var(--radius-lg)] bg-white border border-[#ece8e2] shadow-[var(--shadow-xs)]">
                  <Link href={`/shop/${line.slug}`} onClick={cart.close} className="relative shrink-0 w-20 h-20 overflow-hidden rounded-[var(--radius)] bg-gradient-to-b from-[#f8f6f2] to-[#ebe9e5]">
                    <Image src={line.image} alt="" fill sizes="80px" className="object-contain p-1.5" />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <Link href={`/shop/${line.slug}`} onClick={cart.close} className="font-serif text-lg leading-tight text-[#1f1a16] hover:text-[#812b44] transition-colors">
                          {line.name}
                        </Link>
                        <p className="text-xs text-[#75675d] mt-0.5">{line.variant}</p>
                        {line.discount > 0 && <p className="text-xs text-[#812b44] mt-0.5">{Math.round(line.discount * 100)}% volume discount</p>}
                      </div>
                      <p className="text-sm font-semibold text-[#1f1a16] tabular-nums lining-nums whitespace-nowrap">{money(line.lineTotal)}</p>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-[var(--radius-sm)] border border-[#d9d4cc] bg-white">
                        <button type="button" aria-label={`Decrease ${line.name}`} onClick={() => cart.setQty(line.key, line.qty - 1)} className="grid place-items-center w-9 h-9 text-[#812b44] hover:bg-[#812b44]/5 rounded-[var(--radius-sm)] cursor-pointer">
                          <Minus size={14} />
                        </button>
                        <span className="min-w-7 px-1 text-center text-sm tabular-nums lining-nums" aria-live="polite">{line.qty}</span>
                        <button type="button" aria-label={`Increase ${line.name}`} disabled={line.qty >= maxQty(role)} onClick={() => cart.setQty(line.key, line.qty + 1)} className="grid place-items-center w-9 h-9 text-[#812b44] hover:bg-[#812b44]/5 rounded-[var(--radius-sm)] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed">
                          <Plus size={14} />
                        </button>
                      </div>
                      <button type="button" onClick={() => cart.remove(line.key)} className="inline-flex items-center gap-1.5 text-xs text-[#75675d] hover:text-[#812b44] transition-colors cursor-pointer">
                        <Trash2 size={14} /> Remove
                      </button>
                    </div>
                    {line.belowMin && (
                      <p className="mt-2 text-xs text-[#b42318]">
                        Minimum {line.min} {packWord(line.pack, line.min)} for this item.{" "}
                        <button type="button" className="underline underline-offset-2 cursor-pointer" onClick={() => cart.setQty(line.key, line.min)}>Set to {line.min}</button>
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>

            <footer className="px-6 py-5 border-t border-[#dedad3] bg-[#fdfcfa]">
              <div className="flex items-baseline justify-between">
                <span className="text-sm text-[#5d5148]">{buyer.quote ? "Indicative total" : "Subtotal"}</span>
                <span className="font-serif text-2xl text-[#1f1a16] tabular-nums lining-nums">{money(cart.subtotal)}</span>
              </div>
              <p className="text-xs text-[#75675d] mt-1">
                {role === "customer" ? "MRP, inclusive of all taxes. Delivery is calculated at checkout." : buyer.quote ? "Final pricing is confirmed in your quotation." : "Trade prices before GST. Freight is confirmed with your invoice."}
              </p>
              {cart.belowMinimum ? (
                <p className="mt-4 text-center text-sm text-[#b42318]">Raise items to their minimum to continue.</p>
              ) : (
                <Link
                  href="/checkout"
                  onClick={cart.close}
                  className="mt-4 flex items-center justify-center w-full py-3.5 rounded-[var(--radius)] shadow-[var(--shadow-card)] bg-[#812b44] hover:bg-[#5f1c30] text-white text-[15px] font-semibold transition-colors"
                >
                  {buyer.quote ? "Request a quotation" : `Checkout · ${money(cart.subtotal)}`}
                </Link>
              )}
              <button type="button" onClick={cart.close} className="mt-2 w-full py-2.5 text-sm text-[#812b44] hover:underline underline-offset-4 cursor-pointer">
                Continue shopping
              </button>
            </footer>
          </>
        )}
      </div>
    </dialog>
  );
}
