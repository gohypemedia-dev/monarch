"use client";

import React, { useState } from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import ScrollMarquee from "@/components/ScrollMarquee";
import PromiseReveal from "@/components/PromiseReveal";
import FreshZoomReveal from "@/components/FreshZoomReveal";
import ProductShowcase from "@/components/ProductShowcase";
import CategorySection from "@/components/CategorySection";
import CompanyPhilosophy from "@/components/CompanyPhilosophy";
import HomeFAQ from "@/components/HomeFAQ";
import WholesaleCalculator from "@/components/WholesaleCalculator";
import Testimonials from "@/components/Testimonials";
import Footer from "@/components/Footer";
import VideoModal from "@/components/VideoModal";
import QuoteModal from "@/components/QuoteModal";

export default function Home() {
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const [selectedCommodityForQuote, setSelectedCommodityForQuote] = useState("");

  const handleOpenQuoteModal = (productName?: string) => {
    setSelectedCommodityForQuote(productName || "Monarch Flavor Spices");
    setIsQuoteModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white selection:bg-[#740707] selection:text-white">
      {/* 1. Top Navbar */}
      <Navbar onOpenQuoteModal={handleOpenQuoteModal} />

      {/* 2. Scroll-driven spice showcase */}
      <main className="site-sections flex-1">
        <Hero
          onOpenVideoModal={() => setIsVideoModalOpen(true)}
          onOpenQuoteModal={handleOpenQuoteModal}
        />

        {/* Scroll-driven spice & brand marquee */}
        <ScrollMarquee />

        {/* Scroll-scrubbed word & product pill reveal */}
        <PromiseReveal />

        {/* 3. Spice collections (Ground, Whole, Blends, Organic) */}
        <CategorySection
          onOpenQuoteModal={handleOpenQuoteModal}
        />

        {/* Scroll-zoomed FRESH spice portal */}
        <FreshZoomReveal />

        {/* 4. Monarch Flavor product catalogue cards */}
        <ProductShowcase onOpenQuoteModal={handleOpenQuoteModal} />

        {/* 5. Founders' note and source-to-shelf journey */}
        <CompanyPhilosophy />

        {/* 6. Buyer testimonials */}
        <Testimonials />

        {/* 7. Retail, wholesale and export estimator */}
        <WholesaleCalculator onOpenQuoteModal={handleOpenQuoteModal} />

        <HomeFAQ />
      </main>

      {/* 10. Premium Footer */}
      <Footer onOpenQuoteModal={handleOpenQuoteModal} />

      {/* Interactive Modals */}
      <VideoModal
        isOpen={isVideoModalOpen}
        onClose={() => setIsVideoModalOpen(false)}
      />

      <QuoteModal
        isOpen={isQuoteModalOpen}
        onClose={() => setIsQuoteModalOpen(false)}
        initialCommodity={selectedCommodityForQuote}
      />
    </div>
  );
}
