"use client";

import React, { useState } from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import ScrollMarquee from "@/components/ScrollMarquee";
import PromiseReveal from "@/components/PromiseReveal";
import FreshZoomReveal from "@/components/FreshZoomReveal";
import CompanyPhilosophy from "@/components/CompanyPhilosophy";
import SpiceStory from "@/components/home/SpiceStory";
import { PackagingSection, PartnerCta, QualitySection, TrustStrip, WhoWeServe } from "@/components/home/HomeSections";
import ProductShowcase from "@/components/ProductShowcase";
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
        <Hero
          onOpenVideoModal={() => setIsVideoModalOpen(true)}
          onOpenQuoteModal={handleOpenQuoteModal}
        />

        <TrustStrip />

        {/* Spice & brand ribbon, gliding continuously */}
        <ScrollMarquee />

        {/* The Promise: scroll-scrubbed text reveal */}
        <PromiseReveal />

        {/* Packaging: jar, pouch, box */}
        <PackagingSection />

        {/* Our story: a sideways scroll through the brand's journey */}
        <SpiceStory />

        {/* The Monarch collection */}
        <ProductShowcase onOpenQuoteModal={handleOpenQuoteModal} />

        {/* ORGANIC: letters cut out over the spice video */}
        <FreshZoomReveal />

        {/* Who we serve */}
        <WhoWeServe onOpenQuoteModal={handleOpenQuoteModal} />

        {/* Governance, compliance and quality */}
        <QualitySection />

        {/* Founders' note */}
        <CompanyPhilosophy />

        {/* Customer voices */}
        <Testimonials />

        {/* FAQ */}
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
