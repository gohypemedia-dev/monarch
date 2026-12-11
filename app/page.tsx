"use client";

import React, { useState } from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import ScrollMarquee from "@/components/ScrollMarquee";
import PromiseReveal from "@/components/PromiseReveal";
import FreshZoomReveal from "@/components/FreshZoomReveal";
import CompanyPhilosophy from "@/components/CompanyPhilosophy";
import SpiceStory from "@/components/home/SpiceStory";
import { PackagingSection, PartnerCta, QualitySection, WhoWeServe } from "@/components/home/HomeSections";
import CategoryDoors from "@/components/storefront/CategoryDoors";
import ProductRail from "@/components/storefront/ProductRail";
import StarterBundles from "@/components/storefront/StarterBundles";
import SpiceRoute from "@/components/storefront/SpiceRoute";
import SpiceAtlas from "@/components/storefront/SpiceAtlas";
import CookWith from "@/components/storefront/CookWith";
import HomeFAQ from "@/components/HomeFAQ";
import Testimonials from "@/components/Testimonials";
import Footer from "@/components/Footer";
import VideoModal from "@/components/VideoModal";
import QuoteModal from "@/components/QuoteModal";
import { useSectionReveal } from "@/components/useSectionReveal";

export default function Home() {
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const [selectedCommodityForQuote, setSelectedCommodityForQuote] = useState("");
  useSectionReveal();

  const handleOpenQuoteModal = (productName?: string) => {
    setSelectedCommodityForQuote(productName || "Monarch Flavor Spices");
    setIsQuoteModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f5f0] selection:bg-[#2b0711] selection:text-white">
      {/* Top Navbar */}
      <Navbar onOpenQuoteModal={handleOpenQuoteModal} />

      {/* Scroll-driven spice showcase */}
      <main className="site-sections flex-1">
        {/* 1. Arrive: the pinned 3D product hero */}
        <Hero
          onOpenVideoModal={() => setIsVideoModalOpen(true)}
          onOpenQuoteModal={handleOpenQuoteModal}
        />

        {/* 2. Shop: categories, the collection */}
        <CategoryDoors />
        <ProductRail />

        <ScrollMarquee />

        {/* 3. Story: the spice route through history (dark, cinematic) */}
        <SpiceRoute />

        {/* 4. Learn: know your spice, then cook with it */}
        <SpiceAtlas />
        <CookWith />

        {/* 5. Trust: the promise and how it is packed */}
        <PromiseReveal />
        <PackagingSection />

        {/* 6. Shop again: ready-made spice kits */}
        <StarterBundles />

        {/* 7. Farm to jar, and the organic range */}
        <SpiceStory />
        <FreshZoomReveal />

        {/* 8. Business buyers, quality, founders */}
        <WhoWeServe onOpenQuoteModal={handleOpenQuoteModal} />
        <QualitySection />
        <CompanyPhilosophy />

        <Testimonials />
        <HomeFAQ />
        <PartnerCta onOpenQuoteModal={handleOpenQuoteModal} />
      </main>

      {/* Premium Footer */}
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
