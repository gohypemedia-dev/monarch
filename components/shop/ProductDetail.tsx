"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import ProductCard from "./ProductCard";
import ProductHero from "./ProductHero";
import { getProductById } from "@/data/commodityData";
import { SPICES, SPICE_BY_ID, SPICE_CATEGORIES } from "@/data/spices";

export default function ProductDetail({ spiceId }: { spiceId: string }) {
  const spice = SPICE_BY_ID[spiceId];
  const product = getProductById(spiceId);
  const category = SPICE_CATEGORIES[spice.category];
  const related = SPICES.filter(s => s.category === spice.category && s.id !== spice.id).slice(0, 4);

  return (
    <>
      <ProductHero spiceId={spiceId} />

      {product && (
        <section className="section-space bg-white border-t border-[#e4e0db]" aria-labelledby="details-heading">
          <div className="site-container grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-10 lg:gap-20">
            <div>
              <h2 id="details-heading" className="section-title">Why you&apos;ll <em>love it.</em></h2>
              <ul className="mt-6 space-y-3">
                {product.keyHighlights.map(point => (
                  <li key={point} className="flex gap-3 text-[15px] text-[#5d5148] leading-relaxed">
                    <Check size={18} className="text-[#812b44] shrink-0 mt-0.5" />
                    {point}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <dl className="mt-2 divide-y divide-[#ebe7e1] rounded-[var(--radius-lg)] border border-[#ebe7e1] bg-[#fdfcfa] px-5 sm:px-6 text-[15px] shadow-[var(--shadow-xs)]">
                {product.specs.map(spec => (
                  <div key={spec.label} className="flex justify-between gap-6 py-3.5">
                    <dt className="text-[#75675d]">{spec.label}</dt>
                    <dd className="text-[#30241e] text-right">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="section-space bg-[var(--bg-paper)]" aria-labelledby="related-heading">
          <div className="site-container">
            <div className="section-header">
              <div>
                <h2 id="related-heading" className="section-title">You may <em>also like.</em></h2>
              </div>
              <Link href={`/shop?category=${spice.category}`} className="px-5 py-2.5 rounded-[var(--radius)] border border-[#d9d4cc] bg-white hover:border-[#812b44] text-sm font-semibold text-[#262820] hover:text-[#812b44] transition-colors">
                View all {category.navName.toLowerCase()}
              </Link>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
              {related.map(item => <ProductCard key={item.id} spiceId={item.id} />)}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
