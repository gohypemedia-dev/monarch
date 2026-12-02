"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import type { CommodityProduct } from "@/data/commodityData";
import { SPICE_BY_ID, PACK_SIZES, PACK_SIZE_LABEL, retailPrice, formatINR } from "@/data/spices";

interface ProductDetailModalProps {
  product: CommodityProduct | null;
  onClose: () => void;
  onRequestQuote: (quoteName: string) => void;
}

export default function ProductDetailModal({
  product,
  onClose,
  onRequestQuote,
}: ProductDetailModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (product) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [product, onClose]);

  if (!product) return null;

  const spice = SPICE_BY_ID[product.id];
  const views = [
    { src: product.bowlImg, alt: product.bowlAlt || `${product.name} glass jar` },
    { src: product.packImg, alt: product.packAlt || `${product.name} refill pouch` },
    { src: product.boxImg, alt: `${product.name} box` },
  ].filter((v) => Boolean(v.src));
  const priceRows = spice
    ? [
        { label: "Glass jar", price: `200 g ${formatINR(retailPrice(spice, "jar"))}` },
        { label: "Refill pouch", price: PACK_SIZES.map((z) => `${PACK_SIZE_LABEL[z]} ${formatINR(retailPrice(spice, "pouch", z))}`).join(" · ") },
        { label: "Box", price: PACK_SIZES.map((z) => `${PACK_SIZE_LABEL[z]} ${formatINR(retailPrice(spice, "box", z))}`).join(" · ") },
      ]
    : [];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 md:p-6 animate-in fade-in duration-200"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-detail-modal-title"
    >
      <div
        className="relative w-full max-w-[95vw] lg:max-w-4xl xl:max-w-5xl bg-[#FAF9F6] rounded-2xl sm:rounded-3xl border border-[#dfd5c6] shadow-2xl p-4 sm:p-6 lg:p-8 max-h-[96vh] overflow-y-auto sm:overflow-hidden no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 sm:top-5 sm:right-5 p-2 rounded-full text-neutral-400 hover:text-neutral-800 hover:bg-neutral-200/50 transition-colors cursor-pointer z-10"
          aria-label="Close details"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_1.4fr] gap-6 lg:gap-10 items-start">
          {/* Left Column: Visual pack, Title, Tagline & CTA */}
          <div className="flex flex-col items-center text-center md:items-start md:text-left space-y-4">
            <div className="relative w-full h-44 sm:h-52 flex items-end justify-center md:justify-start gap-2">
              {views.map((v) => (
                <Image
                  key={v.src}
                  src={v.src}
                  alt={v.alt}
                  width={180}
                  height={230}
                  unoptimized={Boolean(v.src?.startsWith("data:"))}
                  className="max-h-40 sm:max-h-48 w-auto max-w-[32%] object-contain drop-shadow-md"
                />
              ))}
            </div>

            <div>
              {product.kicker ? (
                <span className="text-[11px] font-sans font-medium uppercase tracking-[0.18em] text-[#740707] block">
                  {product.kicker}
                </span>
              ) : null}
              <h3
                id="product-detail-modal-title"
                className="font-serif text-xl sm:text-2xl lg:text-3xl font-bold text-[#262820] tracking-tight leading-snug mt-1"
              >
                {product.name}
                {product.hi ? <span className="block text-base sm:text-lg font-semibold text-[#740707] mt-1">{product.hi}</span> : null}
              </h3>
              <p className="text-xs sm:text-sm text-[#6b5d52] leading-relaxed mt-2">
                {product.tagline}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                const qName = product.quoteName || product.name;
                onClose();
                onRequestQuote(qName);
              }}
              className="w-full py-3 px-6 rounded-full text-xs sm:text-sm font-bold text-white bg-[#740707] hover:bg-[#5e0606] active:bg-[#4a0404] shadow-md transition-all cursor-pointer hover:scale-[1.02]"
            >
              Request Quote for this Product
            </button>
          </div>

          {/* Right Column: Specs, Packaging Formats, Highlights */}
          <div className="space-y-5">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2.5">
                Product specifications
              </h4>
              <div className="grid grid-cols-2 gap-2.5 text-left">
                {product.specs.map((sp) => (
                  <div
                    key={sp.label}
                    className="p-3 rounded-xl bg-white border border-[#dfd5c6]/70 shadow-2xs"
                  >
                    <p className="text-[10px] uppercase tracking-wider text-[#6b5d52] font-semibold truncate">
                      {sp.label}
                    </p>
                    <p className="text-xs sm:text-sm font-bold text-[#262820] mt-0.5">
                      {sp.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Packaging Availability */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-white border border-[#dfd5c6]/70">
                <span className="font-bold text-xs uppercase tracking-wider text-[#740707] block mb-1">
                  Retail Packs &amp; Prices
                </span>
                {priceRows.length ? (
                  <ul className="text-xs text-[#6b5d52] space-y-1">
                    {priceRows.map((row) => (
                      <li key={row.label}>
                        <b className="text-[#262820]">{row.label}:</b> {row.price}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-[#6b5d52]">{product.retailSizes.join(", ")}</p>
                )}
              </div>
              <div className="p-3.5 rounded-xl bg-white border border-[#dfd5c6]/70">
                <span className="font-bold text-xs uppercase tracking-wider text-[#262820] block mb-1">
                  Wholesale &amp; Bulk
                </span>
                <p className="text-xs text-[#6b5d52]">
                  {product.bulkSizes.join(", ")}
                </p>
                <p className="text-[11px] text-[#6b5d52] mt-2">Retailers: min. 2 cartons per item · Wholesalers: min. 50 kg · Exporters: min. 500 kg, priced by quotation.</p>
              </div>
            </div>

            {/* Highlights */}
            {product.keyHighlights && product.keyHighlights.length > 0 && (
              <div className="p-3.5 rounded-xl bg-white/70 border border-[#dfd5c6]/70">
                <span className="font-bold text-[11px] uppercase tracking-wider text-neutral-500 block mb-2">
                  Why you will love it
                </span>
                <ul className="text-xs text-[#6b5d52] space-y-1.5">
                  {product.keyHighlights.map((hl) => (
                    <li key={hl} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#740707] shrink-0" />
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
