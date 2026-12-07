"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Check, ShoppingBag } from "lucide-react";
import { useCart } from "../cart/CartProvider";
import { ROLES, defaultPack, fromPrice, minQty, packPrice, packWord, type PackKind } from "@/data/shop";
import { SPICE_BY_ID, spiceImg } from "@/data/spices";

export default function ProductCard({ spiceId, id, packImageId, packKind }: { spiceId: string; id?: string; packImageId?: string; packKind?: PackKind }) {
  const cart = useCart();
  const [added, setAdded] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const spice = SPICE_BY_ID[spiceId];
  if (!spice) return null;

  const { role, money } = cart;
  const buyer = ROLES[role];
  const pack = defaultPack(role, spice, packKind);
  const price = packKind ? packPrice(role, spice, pack) : fromPrice(spice, role);
  const min = minQty(role, pack);
  const href = `/shop/${spice.slug}`;
  const organic = spice.line === "Organic";
  const note =
    role === "customer"
      ? packKind ? `${pack.size} ${pack.label.toLowerCase()}` : "Jar, pouch or box"
      : `per ${pack.word}${min > 1 ? ` · min ${min} ${packWord(pack, min)}` : ""}`;

  const add = () => {
    cart.add(spice.id, pack.id, min);
    setAdded(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAdded(false), 1400);
  };

  return (
    <article
      id={id}
      className="product-card group relative flex flex-col bg-white border border-[#e4e0db] transition-[transform,box-shadow,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:border-[#d9c7ab] hover:shadow-[0_28px_50px_-26px_rgba(70,24,14,0.45)]"
    >
      {/* Gold line sweeps across the top on hover */}
      <span aria-hidden="true" className="absolute inset-x-0 top-0 z-20 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-[#2b0711] via-[#faf8f5] to-[#2b0711] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100" />

      {/* Product stage: off-white backdrop with pouch, jar and box */}
      <Link href={href} aria-label={`${spice.name}, view pack sizes and prices`} className="relative block aspect-[5/4] overflow-hidden">
        <span aria-hidden="true" className="absolute inset-0 transition-opacity duration-700 opacity-80 group-hover:opacity-100" style={{ background: "radial-gradient(120% 90% at 50% 30%, #ffffff 0%, #f6f3ef 55%, #ece8e2 100%)" }} />
        {/* Soft floor shadow */}
        <span aria-hidden="true" className="absolute left-1/2 bottom-[9%] h-[7%] w-[62%] -translate-x-1/2 rounded-full bg-[#3a1a10]/25 blur-md transition-[width,opacity] duration-700 group-hover:w-[70%] group-hover:opacity-80" />

        <Image
          id={packImageId}
          src={spiceImg.pouch(spice.id, "200g")}
          alt=""
          width={240}
          height={340}
          sizes="140px"
          className="absolute left-[9%] bottom-[12%] z-[1] h-[58%] w-auto object-contain -rotate-[7deg] drop-shadow-[0_12px_14px_rgba(40,14,8,0.28)] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-x-[6%] group-hover:-rotate-[12deg]"
        />
        <Image
          src={spiceImg.box(spice.id, "200g")}
          alt=""
          width={240}
          height={320}
          sizes="140px"
          className="absolute right-[8%] bottom-[12%] z-[1] h-[54%] w-auto object-contain rotate-[7deg] drop-shadow-[0_12px_14px_rgba(40,14,8,0.28)] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[6%] group-hover:rotate-[12deg]"
        />
        <Image
          src={spiceImg.jar(spice.id)}
          alt={`${spice.name} glass jar`}
          width={360}
          height={480}
          unoptimized
          sizes="(max-width: 640px) 60vw, 240px"
          className="absolute left-1/2 bottom-[10%] z-[2] h-[78%] w-auto -translate-x-1/2 object-contain drop-shadow-[0_22px_22px_rgba(40,14,8,0.35)] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-[4%] group-hover:scale-[1.04]"
        />

        {organic && (
          <span className="absolute top-2 left-2 sm:top-3.5 sm:left-3.5 z-10 rounded-full bg-[#2b0711] px-2 sm:px-2.5 py-0.5 sm:py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white">Organic</span>
        )}

        {/* Details bar slides up on hover */}
        <span className="absolute inset-x-0 bottom-0 z-10 hidden [@media(hover:hover)]:flex items-center justify-center gap-1.5 bg-[#2b0711]/90 py-2.5 text-[12px] font-semibold uppercase tracking-[0.16em] text-[#efede9] translate-y-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0">
          View details <ArrowUpRight size={14} />
        </span>
      </Link>

      {/* Details */}
      <div className="flex flex-1 flex-col border-t border-[#eae7e2] px-3 pt-3.5 pb-3 sm:px-5 sm:pt-5 sm:pb-5">
        <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] sm:tracking-[0.2em] text-[#2b0711] truncate">
          {organic ? "Organic" : "Heritage"} · {spice.type}
        </p>
        <h3 className="mt-1.5 sm:mt-2 font-serif text-[18px] sm:text-[25px] leading-[1.12] font-semibold text-[#2a0c10]">
          <Link href={href} className="transition-colors hover:text-[#2b0711]">{spice.name}</Link>
        </h3>
        <p className="mt-0.5 sm:mt-1 text-[12.5px] sm:text-[14px] text-[#8b7a6c]">({spice.hi})</p>

        <div className="mt-auto pt-3 sm:pt-5 flex items-end justify-between gap-2 sm:gap-3">
          <div className="min-w-0">
            <p className="text-[11px] sm:text-[12px] text-[#8b7a6c]">{buyer.quote ? "Indicative, from" : packKind ? "Price" : "From"}</p>
            <p className="font-serif text-[22px] sm:text-[30px] leading-none font-semibold text-[#2a0c10] tabular-nums lining-nums">{money(price)}</p>
            <p className="mt-1 sm:mt-1.5 truncate text-[11px] sm:text-[11.5px] text-[#8b7a6c]" title={note}>{note}</p>
          </div>
          <button
            type="button"
            onClick={add}
            aria-label={`Add ${min > 1 ? `${min} ${packWord(pack, min)} of ` : ""}${spice.name}, ${pack.label} ${pack.size}, to ${buyer.quote ? "quote" : "cart"}`}
            className={`shrink-0 inline-flex items-center justify-center gap-2 h-11 w-11 sm:w-auto sm:pl-4 sm:pr-5 rounded-full text-sm font-semibold text-white shadow-[0_10px_20px_-10px_rgba(43, 7, 17,0.8)] transition-[background-color,transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_24px_-10px_rgba(43, 7, 17,0.9)] active:translate-y-0 active:scale-[0.97] cursor-pointer ${added ? "bg-[#2b0711]" : "bg-[#5a0a14] hover:bg-[#2b0711]"}`}
          >
            {added ? <Check size={16} strokeWidth={2.4} /> : <ShoppingBag size={16} strokeWidth={2} />}
            <span className="sr-only sm:not-sr-only">{added ? "Added" : "Add"}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
