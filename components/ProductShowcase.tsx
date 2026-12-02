"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PRODUCTS, type CommodityProduct } from "@/data/commodityData";
import { CATEGORY_ORDER, SPICE_CATEGORIES } from "@/data/spices";
import ProductDetailModal from "./ProductDetailModal";

interface ProductShowcaseProps {
  onOpenQuoteModal: (productName?: string) => void;
}

const FEATURED_IDS = ["m01", "m02", "m05", "m06", "m09", "w06"];
const FEATURED_PRODUCTS = FEATURED_IDS
  .map((id) => PRODUCTS.find((p) => p.id === id))
  .filter((p): p is CommodityProduct => Boolean(p));

export default function ProductShowcase({ onOpenQuoteModal }: ProductShowcaseProps) {
  const [activeTab, setActiveTab] = useState<string>("featured");
  const [selectedProduct, setSelectedProduct] = useState<CommodityProduct | null>(null);

  const tabs = [
    { id: "featured", label: "Featured Spices", count: FEATURED_PRODUCTS.length },
    ...CATEGORY_ORDER.map((key) => ({
      id: key,
      label: SPICE_CATEGORIES[key].navName,
      count: PRODUCTS.filter((p) => p.categoryKey === key).length,
    })),
  ];

  const visibleProducts =
    activeTab === "featured"
      ? FEATURED_PRODUCTS
      : PRODUCTS.filter((p) => p.categoryKey === activeTab);

  return (
    <section
      id="products"
      className="relative bg-[#faf6ee] py-16 sm:py-24 border-b border-[#e6dccb] z-10"
      aria-labelledby="showcase-heading"
    >
      <div className="w-full max-w-[1380px] mx-auto px-5 sm:px-8">
        {/* Eyebrow + Headline + View All link */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div>
            <p className="flex items-center gap-3 text-[11px] font-sans font-medium uppercase tracking-[0.18em] text-[#6b5e54] mb-4">
              <span className="text-[#740707] tabular-nums">04</span>
              <span className="w-7 h-px bg-[#c7b8a6]" aria-hidden="true" />
              <span>Our Products</span>
            </p>
            <h2
              id="showcase-heading"
              style={{ fontFamily: 'var(--font-serif), "Cormorant Garamond", Georgia, serif' }}
              className="text-3xl sm:text-5xl font-medium text-[#18231e] tracking-tight leading-[1.08]"
            >
              Signature spices,{" "}
              <em className="text-[#740707] italic font-semibold">freshly packed.</em>
            </h2>
          </div>

          <Link
            href="/categories"
            className="inline-flex items-center gap-2 self-start lg:self-auto px-5 py-2.5 rounded-full border border-[#dfd5c6] bg-white hover:border-[#740707] text-xs sm:text-sm font-bold text-[#262820] hover:text-[#740707] transition-colors whitespace-nowrap shadow-2xs"
          >
            <span>View all {PRODUCTS.length} spices</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2 mb-10">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold tracking-wide transition-all duration-200 cursor-pointer inline-flex items-center gap-2 ${
                  isActive
                    ? "bg-[#740707] text-white shadow-sm shadow-[#740707]/25"
                    : "bg-white text-[#3d342d] border border-[#dfd5c6] hover:border-[#740707]/50 hover:text-[#740707]"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold tabular-nums ${
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-[#faf5ec] text-[#740707] border border-[#e6dccb]"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* 3-Column Product Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {visibleProducts.map((product) => (
            <article
              key={product.id}
              className="group flex flex-col justify-between bg-white rounded-3xl p-5 sm:p-7 border border-[#e4dacb] hover:border-[#740707] shadow-xs hover:shadow-xl transition-all duration-300 ease-out hover:-translate-y-1.5"
            >
              {/* Product Visual Stage */}
              <div
                onClick={() => setSelectedProduct(product)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedProduct(product);
                  }
                }}
                title={`View ${product.name} details & pack sizes`}
                className="relative w-full h-56 sm:h-64 rounded-2xl bg-gradient-to-b from-[#fbf7ef] to-[#f4ebdc] border border-[#efe5d5] flex items-end justify-center gap-1.5 px-4 pb-4 pt-6 mb-6 cursor-pointer overflow-hidden"
              >
                <Image
                  src={product.boxImg}
                  alt={`${product.name} retail box`}
                  width={150}
                  height={210}
                  className="max-h-[145px] sm:max-h-[168px] w-auto max-w-[30%] object-contain drop-shadow-md transition-transform duration-500 ease-out group-hover:-translate-x-1 group-hover:scale-105"
                  sizes="140px"
                />
                <Image
                  src={product.bowlImg}
                  alt={product.bowlAlt || `${product.name} glass jar`}
                  width={180}
                  height={260}
                  unoptimized
                  className="max-h-[175px] sm:max-h-[200px] w-auto max-w-[36%] object-contain drop-shadow-lg transition-transform duration-500 ease-out group-hover:scale-108 z-10"
                  sizes="170px"
                />
                <Image
                  src={product.packImg}
                  alt={product.packAlt || `${product.name} refill pouch`}
                  width={150}
                  height={220}
                  className="max-h-[152px] sm:max-h-[176px] w-auto max-w-[30%] object-contain drop-shadow-md transition-transform duration-500 ease-out group-hover:translate-x-1 group-hover:scale-105"
                  sizes="140px"
                />
              </div>

              {/* Product Meta & Copy */}
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[11px] font-sans font-medium uppercase tracking-[0.18em] text-[#740707]">
                      {product.kicker}
                    </span>
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#faf5ec] text-[#5e4d41] border border-[#e6dccb]">
                      From {product.fromPrice}
                    </span>
                  </div>

                  <h3
                    onClick={() => setSelectedProduct(product)}
                    style={{ fontFamily: 'var(--font-serif), "Cormorant Garamond", Georgia, serif' }}
                    className="text-xl sm:text-2xl font-semibold text-[#18231e] group-hover:text-[#740707] transition-colors tracking-tight leading-snug cursor-pointer"
                  >
                    {product.name}{" "}
                    <span className="text-base sm:text-lg font-medium text-[#8b6d5b]">
                      · {product.hi}
                    </span>
                  </h3>

                  <p className="text-xs sm:text-sm text-[#5d5148] leading-relaxed mt-2.5 line-clamp-2">
                    {product.keyHighlights[0] || product.description}
                  </p>
                </div>

                {/* Card Footer Actions */}
                <div className="mt-6 pt-4 border-t border-[#efe6d8] flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(product)}
                    className="text-xs sm:text-sm font-bold text-[#262820] hover:text-[#740707] transition-colors cursor-pointer"
                  >
                    View details →
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenQuoteModal(product.quoteName)}
                    className="px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-[#740707] hover:bg-[#5e0606] active:bg-[#4a0404] shadow-xs hover:shadow-md transition-all duration-200 cursor-pointer whitespace-nowrap"
                  >
                    Request Quote
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onRequestQuote={onOpenQuoteModal}
      />
    </section>
  );
}
