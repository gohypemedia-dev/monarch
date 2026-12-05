"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import ProductCard from "./shop/ProductCard";
import { SPICES } from "@/data/spices";

interface ProductShowcaseProps {
  /** Kept for callers; products are now bought through the cart. */
  onOpenQuoteModal?: (productName?: string) => void;
}


export default function ProductShowcase(_props: ProductShowcaseProps) {
  const [activeTab, setActiveTab] = useState<"Heritage" | "Organic">("Heritage");

  const tabs = (["Heritage", "Organic"] as const).map(line => ({
    id: line,
    label: `${line} collection`,
    count: SPICES.filter(spice => spice.line === line).length,
  }));

  const visible = SPICES.filter(spice => spice.line === activeTab).slice(0, 8).map(spice => spice.id);

  return (
    <section id="collection" className="section-space relative bg-[#f8f5f0] z-10" aria-labelledby="showcase-heading">
      <div className="site-container">
        <div className="section-header" data-section-reveal>
          <div>
            <h2 id="showcase-heading" className="section-title">
              The Monarch <em>collection.</em>
            </h2>
          </div>

          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#d9d4cc] bg-white hover:border-[#740707] text-sm font-semibold text-[#262820] hover:text-[#740707] transition-colors whitespace-nowrap shadow-2xs"
          >
            <span>Shop all {SPICES.length} spices</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-8 sm:mb-10" role="tablist" aria-label="Spice collections">
          {tabs.map(tab => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors duration-200 cursor-pointer inline-flex items-center gap-2 ${
                  isActive
                    ? "bg-[#740707] text-white"
                    : "bg-white text-[#3d342d] border border-[#d9d4cc] hover:border-[#740707]/50 hover:text-[#740707]"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full tabular-nums ${
                    isActive ? "bg-white/20 text-white" : "bg-[#f7f4ef] text-[#740707] border border-[#dedad3]"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
          {visible.map(id => (
            <ProductCard key={id} spiceId={id} />
          ))}
        </div>
      </div>
    </section>
  );
}
