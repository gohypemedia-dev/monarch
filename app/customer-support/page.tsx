"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Headphones, Mail, Phone, Clock, MessageSquare, HelpCircle, ArrowUpRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import QuoteModal from "@/components/QuoteModal";
import { BRAND, FAQ } from "@/data/spices";

const FAQS = FAQ;

export default function CustomerSupportPage() {
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const [selectedCommodity, setSelectedCommodity] = useState("Full Monarch Flavor spice range");

  const handleOpenQuoteModal = (productName?: string) => {
    setSelectedCommodity(productName || "Full Monarch Flavor spice range");
    setIsQuoteModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f5f0] text-[#30241e] selection:bg-[#812b44] selection:text-white">
      {/* 1. Global Navigation */}
      <Navbar onOpenQuoteModal={handleOpenQuoteModal} immersiveHero={false} />

      {/* 2. Main Content */}
      <main className="site-sections flex-1 py-14 sm:py-20">
        <div className="max-w-4xl mx-auto px-6">
          {/* Breadcrumb / Back Link */}
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#812b44] hover:text-[#500505] transition-colors mb-8 group min-h-11 py-2"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            <span>Back to Home</span>
          </Link>

          {/* Page Header */}
          <header className="mb-12 border-b border-[#e1ddd7] pb-8">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-medium tracking-tight text-[#30241e] leading-tight">
              Customer Support
            </h1>
            <p className="mt-4 text-base sm:text-lg text-[#554740] leading-relaxed max-w-2xl">
              Ask about our spices, pack formats, orders and deliveries, or explore the frequently asked questions below.
            </p>
          </header>

          {/* Direct Support Channels Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-14">
            <div className="p-6 rounded-[var(--radius-lg)] bg-white border border-[#e4e1dc] shadow-[var(--shadow-card)] flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-[var(--radius)] bg-[#812b44]/10 flex items-center justify-center text-[#812b44]">
                  <Phone className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-lg text-[#30241e]">Phone &amp; WhatsApp</h3>
                <p className="text-xs sm:text-sm text-[#665750] leading-relaxed">
                  A dedicated phone and WhatsApp line is coming soon. Until then, please email us.
                </p>
              </div>
              <span className="text-sm font-semibold text-[#812b44] inline-flex items-center gap-1">
                To be added
              </span>
            </div>

            <div className="p-6 rounded-[var(--radius-lg)] bg-white border border-[#e4e1dc] shadow-[var(--shadow-card)] flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-[var(--radius)] bg-[#812b44]/10 flex items-center justify-center text-[#812b44]">
                  <Mail className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-lg text-[#30241e]">Email</h3>
                <p className="text-xs sm:text-sm text-[#665750] leading-relaxed">
                  Orders, deliveries, returns and product questions.
                </p>
              </div>
              <a
                href={`mailto:${BRAND.email}`}
                className="text-sm font-semibold text-[#812b44] hover:underline inline-flex items-center gap-1 break-all"
              >
                {BRAND.email} <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="p-6 rounded-[var(--radius-lg)] bg-white border border-[#e4e1dc] shadow-[var(--shadow-card)] flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-[var(--radius)] bg-[#812b44]/10 flex items-center justify-center text-[#812b44]">
                  <Clock className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-lg text-[#30241e]">Based In</h3>
                <p className="text-xs sm:text-sm text-[#665750] leading-relaxed">
                  {BRAND.legalName}, {BRAND.city}. We reply to every enquiry by email.
                </p>
              </div>
              <span className="text-xs font-semibold text-[#8a7a72]">
                {BRAND.compliance}
              </span>
            </div>
          </div>

          {/* FAQ Section */}
          <section className="mb-14">
            <div className="flex items-center gap-2.5 mb-6 text-[#812b44]">
              <HelpCircle className="w-6 h-6" />
              <h2 className="text-2xl sm:text-3xl font-serif font-medium text-[#30241e]">
                Frequently Asked Questions
              </h2>
            </div>
            <div className="space-y-4">
              {FAQS.map((faq, idx) => (
                <div
                  key={idx}
                  className="bg-white p-6 sm:p-7 rounded-[var(--radius-lg)] border border-[#e4e1dc] shadow-sm space-y-2"
                >
                  <h3 className="text-base sm:text-lg font-semibold text-[#30241e]">
                    {faq.q}
                  </h3>
                  <p className="text-sm sm:text-base text-[#554740] leading-relaxed">
                    {faq.a}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Action CTA Block */}
          <div className="p-8 sm:p-10 rounded-[var(--radius-lg)] bg-[#812b44] text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
            <div>
              <h3 className="text-xl sm:text-2xl font-semibold">Need help with an order or enquiry?</h3>
              <p className="mt-2 text-white/80 text-sm max-w-md">
                Write to us with your order number or question and our team will reply with next steps.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/shop"
                className="px-6 py-3 rounded-full bg-white text-[#812b44] font-semibold text-sm hover:bg-[#f0eeeb] transition-colors shadow-md"
              >
                Shop the spices
              </Link>
              <Link
                href="/contact"
                className="px-6 py-3 rounded-[var(--radius)] border border-white/30 text-white font-semibold text-sm hover:bg-white/10 transition-colors inline-flex items-center gap-1.5"
              >
                <span>Full Contact Page</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* 3. Global Footer */}
      <Footer onOpenQuoteModal={handleOpenQuoteModal} />

      {/* 4. Interactive Quote Modal */}
      <QuoteModal
        isOpen={isQuoteModalOpen}
        onClose={() => setIsQuoteModalOpen(false)}
        initialCommodity={selectedCommodity}
      />
    </div>
  );
}
