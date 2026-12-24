"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, ChevronDown, Heart, Leaf, Minus, Plus, ShoppingBag } from "lucide-react";
import { useCart } from "../cart/CartProvider";
import { useFavourites } from "./useFavourites";
import {
  FORMAT_INFO,
  ROLES,
  customerPackId,
  defaultPack,
  findPack,
  lineKey,
  maxQty,
  minQty,
  packPrice,
  packWord,
  pricePerKg,
  priceOf,
  type Pack,
  type PackKind,
} from "@/data/shop";
import { PACK_SIZE_LABEL, SPICE_BY_ID, type PackFormat, type PackSize } from "@/data/spices";
import styles from "./ProductCard.module.css";

const FORMAT_ORDER: PackFormat[] = ["jar", "pouch", "box"];
/** Intrinsic size per pack image family, so next/image keeps the right ratio. */
const NATIVE: Record<PackKind, [number, number]> = { jar: [428, 720], pouch: [422, 662], box: [368, 529], bulk: [541, 900] };

type Props = {
  spiceId: string;
  /** DOM id for the card (used by the category page's hero hand-off). */
  id?: string;
  /** DOM id for the pack image (the hero hand-off flies a pack onto it). */
  packImageId?: string;
  /** Show and add a particular pack family (e.g. from a "Shop by pack" filter). */
  packKind?: PackKind;
  /** Restrict the card's pack picker to one format when a pack filter is active. */
  lockedFormat?: PackFormat;
};

/**
 * The storefront's one product card (shop grid, category pages, rails,
 * related items, favourites). Prices, packs and minimums follow the buyer
 * role; "Add" puts the shown pack in the cart and turns into a stepper bound
 * to that cart line.
 */
export default function ProductCard({ spiceId, id, packImageId, packKind, lockedFormat }: Props) {
  const cart = useCart();
  const favourites = useFavourites();
  const [choice, setChoice] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [tabFormat, setTabFormat] = useState<PackFormat>("jar");
  const wrapRef = useRef<HTMLDivElement>(null);
  const chipRef = useRef<HTMLButtonElement>(null);
  const popId = useId();

  useEffect(() => {
    setChoice(null);
    setOpen(false);
  }, [packKind, lockedFormat]);

  // Close the pack picker on an outside press or Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      chipRef.current?.focus();
    };
    wrapRef.current?.querySelector<HTMLElement>('[role="radio"][aria-checked="true"]')?.focus();
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const spice = SPICE_BY_ID[spiceId];
  if (!spice) return null;

  const { role, money } = cart;
  const buyer = ROLES[role];
  const customer = role === "customer";

  // Customers pick any jar, pouch or box; trade buyers see their default pack.
  const customerDefault = packKind ? defaultPack("customer", spice, packKind).id : packImageId ? "pouch-200g" : "jar";
  const pack: Pack = customer
    ? findPack("customer", spice, choice ?? customerDefault) ?? defaultPack("customer", spice)
    : defaultPack(role, spice, packKind);
  const fmt = pack.fmt as PackKind;
  const price = packPrice(role, spice, pack);
  const min = minQty(role, pack);
  const max = maxQty(role);
  const key = lineKey(spice.id, pack.id);
  const qty = cart.items.find(item => lineKey(item.spiceId, item.packId) === key)?.qty ?? 0;
  const href = `/shop/${spice.slug}`;
  const organic = spice.line === "Organic";
  const saved = favourites.has(spice.id);
  const unit = customer ? `${money(Math.round(price / (pack.kg * 10)))} / 100 g` : `${money(pricePerKg(role, spice, pack))} / kg`;
  const packName = customer
    ? `${pack.size} ${FORMAT_INFO[fmt as PackFormat].short.toLowerCase()}`
    : pack.units > 1 ? pack.size.replace(/ \(.*\)$/, "") : `${pack.word[0].toUpperCase()}${pack.word.slice(1)} · ${pack.size}`;
  const [w, h] = NATIVE[fmt];
  const target = buyer.quote ? "quote" : "cart";

  const openPicker = () => {
    setTabFormat(fmt as PackFormat);
    setOpen(value => !value);
  };
  const pick = (format: PackFormat, size: PackSize) => {
    setChoice(customerPackId(format, size));
    setOpen(false);
    chipRef.current?.focus();
  };

  const add = () => cart.add(spice.id, pack.id, min, { openDrawer: false });
  const increase = () => cart.setQty(key, Math.min(max, qty + 1));
  const decrease = () => (qty - 1 < min ? cart.remove(key) : cart.setQty(key, qty - 1));

  /* Depth on hover: the card itself stays flat (3D-rotated text renders
     soft), while the pack inside lifts and drifts toward the pointer.
     Mouse and pen only; touch keeps the flat card. */
  const tilt = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType === "touch" || open) return;
    const el = event.currentTarget;
    const b = el.getBoundingClientRect();
    const x = (event.clientX - b.left) / b.width - 0.5;
    const y = (event.clientY - b.top) / b.height - 0.5;
    el.style.setProperty("--px", x.toFixed(3));
    el.style.setProperty("--py", y.toFixed(3));
    el.style.setProperty("--gx", `${((x + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty("--gy", `${((y + 0.5) * 100).toFixed(1)}%`);
  };
  const untilt = (event: ReactPointerEvent<HTMLElement>) => {
    const el = event.currentTarget;
    el.style.setProperty("--px", "0");
    el.style.setProperty("--py", "0");
  };

  return (
    <article
      id={id}
      className={`product-card ${styles.card}`}
      data-open={open || undefined}
      style={{ "--tint": spice.colors[0] } as CSSProperties}
      onPointerMove={tilt}
      onPointerLeave={untilt}
    >
      <span className={styles.glare} aria-hidden="true" />
      <div className={styles.tile}>
        <Link href={href} className={styles.stage} aria-label={`${spice.name}, view details`}>
          <span aria-hidden="true" className={styles.floor} data-fmt={fmt} />
          <span className={styles.media} data-fmt={fmt}>
            <Image
              key={pack.img}
              id={packImageId}
              src={pack.img}
              alt={`${spice.name}, ${pack.size} ${pack.label.toLowerCase()}`}
              width={w}
              height={h}
              unoptimized={fmt === "jar"}
              sizes="(max-width: 640px) 34vw, 200px"
              draggable={false}
              className={styles.img}
            />
          </span>
        </Link>
        {organic && (
          <span className={styles.badge}>
            <Leaf size={11} strokeWidth={2} aria-hidden="true" /> Organic
          </span>
        )}
        <button
          type="button"
          className={styles.fav}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${spice.name} from favourites` : `Save ${spice.name} to favourites`}
          onClick={() => favourites.toggle(spice.id)}
        >
          <Heart size={15} strokeWidth={1.8} aria-hidden="true" />
        </button>
      </div>

      <div className={styles.body} data-spice-details>
        <h3 className={styles.name}>
          <Link href={href} draggable={false} title={spice.name}>{spice.name}</Link>
        </h3>

        <div className={styles.metaRow}>
          <p className={styles.meta}>
            <span lang="hi">{spice.hi}</span>
            <span aria-hidden="true" className={styles.dot} />
            {spice.type}
          </p>

          <div className={styles.packRow} ref={wrapRef}>
            {customer ? (
              <>
                <button
                  ref={chipRef}
                  type="button"
                  className={styles.chip}
                  aria-expanded={open}
                  aria-controls={popId}
                  aria-label={`Pack: ${packName}. Change pack`}
                  onClick={openPicker}
                >
                  <span className={styles.chipText}>{packName}</span>
                  <ChevronDown size={13} strokeWidth={2} aria-hidden="true" className={styles.chev} />
                </button>
                {open && (
                  <div id={popId} className={styles.pop} role="group" aria-label={`Choose a pack of ${spice.name}`}>
                    {!lockedFormat && (
                      <div className={styles.seg} role="radiogroup" aria-label="Pack format">
                        {FORMAT_ORDER.map(format => (
                          <button
                            key={format}
                            type="button"
                            role="radio"
                            aria-checked={tabFormat === format}
                            className={styles.segBtn}
                            onClick={() => {
                              setTabFormat(format);
                              if (format === "jar") pick("jar", "200g");
                            }}
                          >
                            {FORMAT_INFO[format].short}
                          </button>
                        ))}
                      </div>
                    )}
                    <div className={styles.sizes} role="radiogroup" aria-label={`${FORMAT_INFO[lockedFormat ?? tabFormat].label} sizes`}>
                      {FORMAT_INFO[lockedFormat ?? tabFormat].sizes.map(size => {
                        const activeFmt = lockedFormat ?? tabFormat;
                        const optionId = customerPackId(activeFmt, size);
                        const current = optionId === pack.id;
                        return (
                          <button
                            key={size}
                            type="button"
                            role="radio"
                            aria-checked={current}
                            className={styles.size}
                            onClick={() => pick(activeFmt, size)}
                          >
                            <span className={styles.sizeName}>{PACK_SIZE_LABEL[size]}</span>
                            <span className={styles.sizePrice}>{money(priceOf(spice, activeFmt, size))}</span>
                            {current && <Check size={12} strokeWidth={2.4} aria-hidden="true" className={styles.sizeCheck} />}
                          </button>
                        );
                      })}
                    </div>
                    <p className={styles.popNote}>{FORMAT_INFO[lockedFormat ?? tabFormat].label}</p>
                  </div>
                )}
              </>
            ) : (
              <p className={styles.trade} title={`${pack.label}, ${pack.size}`}>
                <span className={styles.chipText}>{packName}</span>
                {min > 1 && <span className={styles.min}>Min {min} {packWord(pack, min)}</span>}
              </p>
            )}
          </div>
        </div>

        <div className={styles.buy}>
          <div className={styles.priceBox}>
            <p className={styles.price}>{money(price)}</p>
            <p className={styles.unit}>{buyer.quote ? `Indicative · ${unit}` : unit}</p>
          </div>

          {qty > 0 ? (
            <div className={styles.stepper} role="group" aria-label={`${spice.name}, ${packName} in ${target}`}>
              <button
                type="button"
                className={styles.stepBtn}
                onClick={decrease}
                aria-label={qty - 1 < min ? `Remove ${spice.name} from ${target}` : `Remove one ${pack.word}`}
              >
                <Minus size={14} strokeWidth={2.4} aria-hidden="true" />
              </button>
              <span className={styles.qty} aria-live="polite" aria-atomic="true">
                <span className="sr-only">Quantity </span>{qty}
              </span>
              <button
                type="button"
                className={styles.stepBtn}
                onClick={increase}
                disabled={qty >= max}
                aria-label={`Add one more ${pack.word}`}
              >
                <Plus size={14} strokeWidth={2.4} aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              className={styles.add}
              onClick={add}
              aria-label={`Add ${min > 1 ? `${min} ${packWord(pack, min)} of ` : ""}${spice.name}, ${packName}, to ${target}`}
            >
              <ShoppingBag size={15} strokeWidth={2} aria-hidden="true" />
              <span>Buy Now</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
