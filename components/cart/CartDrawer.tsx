"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Minus, Plus, X } from "lucide-react";
import { useCart } from "./CartProvider";
import { ROLES, maxQty, packWord } from "@/data/shop";
import styles from "./CartDrawer.module.css";

const TICKER_MESSAGES = [
  "Free delivery over ₹999",
  "Pure & aromatic Indian spices",
  "Freshly packed in small batches",
  "FSSAI Licence No. 13326009000402",
] as const;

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

  const noun = buyer.quote ? "quote" : "cart";
  const count = cart.lines.length;
  const isEmpty = count === 0;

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
      <div className={styles.panel}>
        <header className={styles.header}>
          <p className={styles.count}>
            <Check size={15} strokeWidth={2.2} className={styles.checkIcon} aria-hidden="true" />
            <span>{count} {count === 1 ? "item" : "items"}</span>
          </p>
          <button
            type="button"
            onClick={cart.close}
            aria-label={`Close ${noun}`}
            className={styles.closeBtn}
          >
            <span>Close</span>
            <X size={17} strokeWidth={1.6} aria-hidden="true" />
          </button>
        </header>

        {isEmpty ? (
          <div className={styles.empty}>
            <p className={styles.emptyText}>Your {noun} is currently empty.</p>
          </div>
        ) : (
          <ul className={styles.list} data-lenis-prevent>
            {cart.lines.map(line => (
              <li key={line.key} className={styles.item}>
                <Link href={`/shop/${line.slug}`} onClick={cart.close} className={styles.thumb}>
                  <Image src={line.image} alt="" fill sizes="78px" className="object-contain p-1.5" />
                </Link>
                <div className={styles.itemBody}>
                  <div className={styles.itemTop}>
                    <div className="min-w-0">
                      <Link href={`/shop/${line.slug}`} onClick={cart.close} className={styles.itemName}>
                        {line.name}
                      </Link>
                      <p className={styles.itemMeta}>{line.variant}</p>
                      {line.discount > 0 && (
                        <p className={styles.itemDiscount}>{Math.round(line.discount * 100)}% volume discount</p>
                      )}
                    </div>
                    <p className={styles.itemPrice}>{money(line.lineTotal)}</p>
                  </div>

                  <div className={styles.itemBottom}>
                    <div className={styles.stepper}>
                      <button
                        type="button"
                        aria-label={`Decrease ${line.name}`}
                        onClick={() => cart.setQty(line.key, line.qty - 1)}
                        className={styles.stepBtn}
                      >
                        <Minus size={13} />
                      </button>
                      <span className={styles.stepVal} aria-live="polite">{line.qty}</span>
                      <button
                        type="button"
                        aria-label={`Increase ${line.name}`}
                        disabled={line.qty >= maxQty(role)}
                        onClick={() => cart.setQty(line.key, line.qty + 1)}
                        className={styles.stepBtn}
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                    <button type="button" onClick={() => cart.remove(line.key)} className={styles.removeBtn}>
                      Remove
                    </button>
                  </div>

                  {line.belowMin && (
                    <p className={styles.minNote}>
                      Minimum {line.min} {packWord(line.pack, line.min)} for this item.{" "}
                      <button type="button" className={styles.minBtn} onClick={() => cart.setQty(line.key, line.min)}>
                        Set to {line.min}
                      </button>
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className={styles.marquee} aria-label="Store highlights">
          <div className={styles.marqueeTrack}>
            {[0, 1].map(copy => (
              <div key={copy} className={styles.marqueeGroup} aria-hidden={copy === 1 || undefined}>
                {TICKER_MESSAGES.map(msg => (
                  <span key={`${copy}-${msg}`} className={styles.marqueeItem}>
                    <span>{msg}</span>
                    <span className={styles.marqueeSep} aria-hidden="true">|</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        <footer className={styles.footer}>
          {!isEmpty && (
            <div className={styles.subtotalBlock}>
              <div className={styles.subtotalRow}>
                <span className={styles.subtotalLabel}>{buyer.quote ? "Indicative total" : "Subtotal"}</span>
                <span className={styles.subtotalValue}>{money(cart.subtotal)}</span>
              </div>
              <p className={styles.taxNote}>
                {role === "customer"
                  ? "MRP, inclusive of all taxes. Delivery calculated at checkout."
                  : buyer.quote
                    ? "Final pricing is confirmed in your quotation."
                    : "Trade prices before GST. Freight is confirmed with your invoice."}
              </p>
            </div>
          )}

          {isEmpty ? (
            <button type="button" disabled className={styles.checkoutDisabled}>
              Checkout
            </button>
          ) : cart.belowMinimum ? (
            <>
              <p className={styles.minAlert}>Raise items to their minimum to continue.</p>
              <button type="button" disabled className={styles.checkoutDisabled}>
                Checkout
              </button>
            </>
          ) : (
            <Link href="/checkout" onClick={cart.close} className={styles.checkoutBtn}>
              <span>{buyer.quote ? "Request a quotation" : `Checkout · ${money(cart.subtotal)}`}</span>
            </Link>
          )}

          {isEmpty ? (
            <Link href="/shop" onClick={cart.close} className={styles.secondaryLink}>
              Browse all spices
            </Link>
          ) : (
            <button type="button" onClick={cart.close} className={styles.secondaryLink}>
              Continue shopping
            </button>
          )}
        </footer>
      </div>
    </dialog>
  );
}
