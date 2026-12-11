"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Shield, Lock, FileCheck, Eye, Mail } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import QuoteModal from "@/components/QuoteModal";

export default function PrivacyPolicyPage() {
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const [selectedCommodity, setSelectedCommodity] = useState("Full Monarch Flavor spice range");

  const handleOpenQuoteModal = (productName?: string) => {
    setSelectedCommodity(productName || "Full Monarch Flavor spice range");
    setIsQuoteModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f5f0] text-[#30241e] selection:bg-[#2b0711] selection:text-white">
      {/* 1. Global Navigation */}
      <Navbar onOpenQuoteModal={handleOpenQuoteModal} immersiveHero={false} />

      {/* 2. Main Content */}
      <main className="site-sections flex-1 py-14 sm:py-20">
        <div className="max-w-4xl mx-auto px-6">
          {/* Breadcrumb / Back Link */}
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#2b0711] hover:text-[#500505] transition-colors mb-8 group min-h-11 py-2"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            <span>Back to Home</span>
          </Link>

          {/* Page Header */}
          <header className="mb-12 border-b border-[#e1ddd7] pb-8">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-medium tracking-tight text-[#30241e] leading-tight">
              Privacy Policy
            </h1>
            <p className="mt-4 text-base sm:text-lg text-[#554740] leading-relaxed max-w-2xl">
              Monarch Flavor Private Limited respects the privacy of everyone who buys from us or contacts us: home customers, retailers, wholesalers, exporters and site visitors. This policy explains what we collect, why, and how we protect it.
            </p>
            <p className="mt-2 text-xs text-[#8a7a72]">
              Last updated: November 2026
            </p>
          </header>

          {/* Quick Highlight Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
            <div className="p-5 rounded-[var(--radius-lg)] bg-white border border-[#e4e1dc] shadow-[var(--shadow-card)] flex flex-col gap-2">
              <Lock className="w-6 h-6 text-[#2b0711]" />
              <h3 className="font-semibold text-[#30241e] text-base">Only What We Need</h3>
              <p className="text-xs sm:text-sm text-[#665750] leading-relaxed">
                We collect just enough to answer your enquiry, deliver your order and invoice it correctly.
              </p>
            </div>
            <div className="p-5 rounded-[var(--radius-lg)] bg-white border border-[#e4e1dc] shadow-[var(--shadow-card)] flex flex-col gap-2">
              <Eye className="w-6 h-6 text-[#2b0711]" />
              <h3 className="font-semibold text-[#30241e] text-base">Zero Data Selling</h3>
              <p className="text-xs sm:text-sm text-[#665750] leading-relaxed">
                We never sell, rent or trade your personal information to marketing brokers.
              </p>
            </div>
            <div className="p-5 rounded-[var(--radius-lg)] bg-white border border-[#e4e1dc] shadow-[var(--shadow-card)] flex flex-col gap-2">
              <FileCheck className="w-6 h-6 text-[#2b0711]" />
              <h3 className="font-semibold text-[#30241e] text-base">Regulatory Compliance</h3>
              <p className="text-xs sm:text-sm text-[#665750] leading-relaxed">
                We handle personal data in line with applicable Indian law and the rules of the markets we serve.
              </p>
            </div>
          </div>

          {/* Policy Sections */}
          <div className="space-y-10 text-sm sm:text-base leading-relaxed text-[#40342e]">
            {/* 1. Information Collection */}
            <section className="bg-white p-7 sm:p-9 rounded-[var(--radius-lg)] border border-[#e4e1dc] shadow-sm space-y-4">
              <div className="flex items-center gap-3 text-[#2b0711]">
                <Shield className="w-5 h-5 shrink-0" />
                <h2 className="text-xl sm:text-2xl font-serif font-medium text-[#30241e]">Information We Collect</h2>
              </div>
              <p>
                When you browse the Monarch Flavor website, send an enquiry or place an order, we collect the information needed to serve you:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-[#554740]">
                <li><strong>Contact Details:</strong> Name, email address, phone or WhatsApp number, and, for trade buyers, company or shop name and GSTIN.</li>
                <li><strong>Enquiries &amp; Orders:</strong> The spices, pack formats (glass jar, refill pouch, box, bulk or private label), quantities and buyer type you choose, plus your delivery address or export destination.</li>
                <li><strong>Transaction Records:</strong> Invoices, payment confirmations, delivery records, export documents and our correspondence with you.</li>
                <li><strong>Technical Data:</strong> Anonymized browser information, device specifications, and standard web server traffic logs for security and performance optimization.</li>
              </ul>
            </section>

            {/* 2. How We Use Information */}
            <section className="bg-white p-7 sm:p-9 rounded-[var(--radius-lg)] border border-[#e4e1dc] shadow-sm space-y-4">
              <div className="flex items-center gap-3 text-[#2b0711]">
                <FileCheck className="w-5 h-5 shrink-0" />
                <h2 className="text-xl sm:text-2xl font-serif font-medium text-[#30241e]">How We Use Your Information</h2>
              </div>
              <p>
                We use your information only to serve you and run our business:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-[#554740]">
                <li>Replying to enquiries with availability, pricing and next steps.</li>
                <li>Processing, invoicing and delivering orders, and preparing export documents where needed.</li>
                <li>Sending order confirmations, dispatch updates and, if you subscribe, news about our spices.</li>
                <li>Meeting our tax, food-safety (FSSAI) and customs record-keeping obligations.</li>
              </ul>
            </section>

            {/* 3. Data Protection & Storage */}
            <section className="bg-white p-7 sm:p-9 rounded-[var(--radius-lg)] border border-[#e4e1dc] shadow-sm space-y-4">
              <div className="flex items-center gap-3 text-[#2b0711]">
                <Lock className="w-5 h-5 shrink-0" />
                <h2 className="text-xl sm:text-2xl font-serif font-medium text-[#30241e]">Data Security &amp; Storage</h2>
              </div>
              <p>
                We use encrypted connections, restricted access and reputable service providers to protect your information from unauthorised access, alteration or disclosure, and we keep it only as long as needed for the purposes above or as the law requires.
              </p>
            </section>

            {/* 4. Cookies & Web Tracking */}
            <section className="bg-white p-7 sm:p-9 rounded-[var(--radius-lg)] border border-[#e4e1dc] shadow-sm space-y-4">
              <div className="flex items-center gap-3 text-[#2b0711]">
                <Eye className="w-5 h-5 shrink-0" />
                <h2 className="text-xl sm:text-2xl font-serif font-medium text-[#30241e]">Functional Cookies</h2>
              </div>
              <p>
                Our website uses essential cookies and local storage for core navigation, enquiry forms and interface preferences. We do not use intrusive third-party behavioural advertising trackers.
              </p>
            </section>

            {/* 5. Contacting Our Data Officer */}
            <section className="bg-white p-7 sm:p-9 rounded-[var(--radius-lg)] border border-[#e4e1dc] shadow-sm space-y-4">
              <div className="flex items-center gap-3 text-[#2b0711]">
                <Mail className="w-5 h-5 shrink-0" />
                <h2 className="text-xl sm:text-2xl font-serif font-medium text-[#30241e]">Data Rights &amp; Privacy Contact</h2>
              </div>
              <p>
                You may ask to access, correct or delete the personal information Monarch Flavor holds about you. For privacy questions or requests, contact us:
              </p>
              <div className="p-4 rounded-[var(--radius)] bg-[#fdfcfa] border border-[#e4e1dc] inline-block">
                <p className="font-semibold text-[#30241e]">Monarch Flavor Private Limited, New Delhi</p>
                <a
                  href="mailto:info@monarchflavor.com"
                  className="text-[#2b0711] font-semibold hover:underline"
                >
                  info@monarchflavor.com
                </a>
              </div>
            </section>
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
