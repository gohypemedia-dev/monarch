"use client";

import { useState } from "react";
import Navbar from "./Navbar";
import Hero from "./Hero";
import SpiceHeroTransition from "./SpiceHeroTransition";
import Footer from "./Footer";
import QuoteModal from "./QuoteModal";
import Link from "next/link";
import ProductCard from "./shop/ProductCard";
import CategoryGuide, { type GuideCategory } from "./CategoryGuide";
import type { CommodityProduct } from "@/data/commodityData";
import { SPICE_CATEGORIES } from "@/data/spices";
import s from "./SpiceGuide.module.css";

const categoryNames: Record<GuideCategory, string> = {
  capsule: SPICE_CATEGORIES.capsule.navName,
  ground: SPICE_CATEGORIES.ground.navName,
  whole: SPICE_CATEGORIES.whole.navName,
  blends: SPICE_CATEGORIES.blends.navName,
  organic: SPICE_CATEGORIES.organic.navName,
  sprinkler: SPICE_CATEGORIES.sprinkler.navName,
};

export default function PremiumCommodityPage({
  category,
  products,
}: {
  category: GuideCategory;
  products: CommodityProduct[];
}) {
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [quoteProduct, setQuoteProduct] = useState("");

  const openQuote = (productName?: string) => {
    setQuoteProduct(
      productName || products[0]?.quoteName || categoryNames[category]
    );
    setQuoteOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f5f0] selection:bg-[#2b0711] selection:text-white">
      <Navbar onOpenQuoteModal={openQuote} />

      <main className="site-sections flex-1">
        {products[0] && (
          <SpiceHeroTransition
            key={`${category}-transition`}
            heroPackId={`${category}-hero-pack`}
            targetPackId={`${category}-target-pack`}
            targetCardId={`${category}-target-card`}
            targetBowlId={`${category}-target-bowl`}
            packSrc={products[0].packImg}
          />
        )}

        <Hero
          key={`${category}-hero`}
          filterProduct={category}
          onOpenQuoteModal={openQuote}
        />

        {/* ========================================================
            CATEGORY PRODUCT COLLECTION
            3-column spice card layout
            ======================================================== */}
        <section id="category-collection" className="section-space bg-[#f8f5f0]">
          <div className="site-container">
            <header className="section-header">
              <div>
                <h2 className="section-title">{categoryNames[category]}, <em>chosen with care.</em></h2>
              </div>
              <Link href="/shop" className="px-5 py-2.5 rounded-full border border-[#d9d4cc] bg-white hover:border-[#2b0711] text-sm font-semibold text-[#262820] hover:text-[#2b0711] transition-colors">
                Shop all spices
              </Link>
            </header>

            {/* 3-Column Catalogue Cards Grid - Matching screenshot */}
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
              {products.map((product, index) => (
                <ProductCard
                  key={product.id}
                  spiceId={product.id}
                  id={index === 0 ? `${category}-target-card` : product.id}
                  packImageId={index === 0 ? `${category}-target-pack` : undefined}
                />
              ))}
            </div>
          </div>
        </section>

        <div className={s.guide}>
          <CategoryGuide key={`${category}-guide`} category={category} onQuote={openQuote} />
        </div>
      </main>

      <Footer onOpenQuoteModal={openQuote} />

      <QuoteModal
        isOpen={quoteOpen}
        onClose={() => setQuoteOpen(false)}
        initialCommodity={quoteProduct}
      />
    </div>
  );
}
