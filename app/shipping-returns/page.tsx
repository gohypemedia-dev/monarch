"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Truck, Package, ShieldCheck, Clock, FileText, RefreshCw, ArrowUpRight } from "lucide-react";
import { BRAND } from "@/data/spices";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import QuoteModal from "@/components/QuoteModal";

export default function ShippingReturnsPage() {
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
              Shipping &amp; Returns Policy
            </h1>
            <p className="mt-4 text-base sm:text-lg text-[#554740] leading-relaxed max-w-2xl">
              How Monarch Flavor spices reach home kitchens, retail shelves, warehouses and export markets, and what to do if something is not right with your order.
            </p>
          </header>

          {/* Quick Highlight Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
            <div className="p-5 rounded-[var(--radius-lg)] bg-white border border-[#e4e1dc] shadow-[var(--shadow-card)] flex flex-col gap-2">
              <Truck className="w-6 h-6 text-[#2b0711]" />
              <h3 className="font-semibold text-[#30241e] text-base">Home Delivery</h3>
              <p className="text-xs sm:text-sm text-[#665750] leading-relaxed">
                Standard (3 to 6 working days) or Express (1 to 3 working days) across India.
              </p>
            </div>
            <div className="p-5 rounded-[var(--radius-lg)] bg-white border border-[#e4e1dc] shadow-[var(--shadow-card)] flex flex-col gap-2">
              <ShieldCheck className="w-6 h-6 text-[#2b0711]" />
              <h3 className="font-semibold text-[#30241e] text-base">Packed Fresh</h3>
              <p className="text-xs sm:text-sm text-[#665750] leading-relaxed">
                Every batch is checked for moisture, purity, colour and aroma before it is sealed.
              </p>
            </div>
            <div className="p-5 rounded-[var(--radius-lg)] bg-white border border-[#e4e1dc] shadow-[var(--shadow-card)] flex flex-col gap-2">
              <RefreshCw className="w-6 h-6 text-[#2b0711]" />
              <h3 className="font-semibold text-[#30241e] text-base">Order Issues</h3>
              <p className="text-xs sm:text-sm text-[#665750] leading-relaxed">
                Damaged, leaking or incorrect packs are replaced or refunded after we review your report.
              </p>
            </div>
          </div>

          {/* Detailed Policy Sections */}
          <div className="space-y-10 text-sm sm:text-base leading-relaxed text-[#40342e]">
            {/* 1. Customer delivery */}
            <section className="bg-white p-7 sm:p-9 rounded-[var(--radius-lg)] border border-[#e4e1dc] shadow-sm space-y-4">
              <div className="flex items-center gap-3 text-[#2b0711]">
                <Package className="w-5 h-5 shrink-0" />
                <h2 className="text-xl sm:text-2xl font-serif font-medium text-[#30241e]">Delivery for Home Customers</h2>
              </div>
              <p>
                Glass jars, refill pouches and boxes are packed to protect both the pack and the spice inside, then sent to your door anywhere we deliver in India.
              </p>
              <ul className="list-disc pl-5 space-y-2 text-[#554740]">
                <li><strong>Standard delivery:</strong> 3 to 6 working days, ₹60. Free on orders of ₹999 and above.</li>
                <li><strong>Express delivery:</strong> 1 to 3 working days, ₹140.</li>
                <li><strong>Payment:</strong> UPI, credit or debit card, net banking, or cash on delivery for customer orders.</li>
                <li><strong>Order updates:</strong> We email you when your order is confirmed and when it is dispatched.</li>
              </ul>
            </section>

            {/* 2. Trade, wholesale and export */}
            <section className="bg-white p-7 sm:p-9 rounded-[var(--radius-lg)] border border-[#e4e1dc] shadow-sm space-y-4">
              <div className="flex items-center gap-3 text-[#2b0711]">
                <FileText className="w-5 h-5 shrink-0" />
                <h2 className="text-xl sm:text-2xl font-serif font-medium text-[#30241e]">Retail, Wholesale &amp; Export Orders</h2>
              </div>
              <p>
                Trade orders are packed to the format you choose and dispatched with the paperwork your business needs:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-[#554740]">
                <li><strong>Retailers:</strong> Cartons of 12 jars, pouches or boxes (minimum 2 cartons per item), invoiced with GST.</li>
                <li><strong>Wholesalers:</strong> 5, 10 and 25 kg bulk sacks or master cartons of 24 pouches (minimum 50 kg per item). Freight is confirmed with your order.</li>
                <li><strong>Exporters:</strong> 25 kg bulk bags, export master cartons of 40 × 500 g, or private-label retail packs (minimum 500 kg per item), priced by quotation on terms such as FOB, CFR, CIF, CIP, DAP or EXW.</li>
                <li><strong>Export documents:</strong> Commercial invoice, packing list, bill of lading or airway bill, certificate of origin and certificate of analysis, plus phytosanitary, fumigation or organic certificates where your market requires them.</li>
              </ul>
            </section>

            {/* 3. Returns */}
            <section className="bg-white p-7 sm:p-9 rounded-[var(--radius-lg)] border border-[#e4e1dc] shadow-sm space-y-4">
              <div className="flex items-center gap-3 text-[#2b0711]">
                <RefreshCw className="w-5 h-5 shrink-0" />
                <h2 className="text-xl sm:text-2xl font-serif font-medium text-[#30241e]">Returns, Replacements &amp; Quality Concerns</h2>
              </div>
              <p>
                Spices are food products, so for hygiene and safety we cannot accept returns of opened packs. If something is wrong with your order, we will make it right:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-[#554740]">
                <li><strong>Damaged or incorrect items:</strong> Email us as soon as possible after delivery with your order number and photos of the pack and outer box.</li>
                <li><strong>Quality concerns:</strong> Tell us the spice, pack size and batch details printed on the pack, and keep the pack until we reply.</li>
                <li><strong>Resolution:</strong> After review we arrange a replacement, a refund to your original payment method, or, for trade orders, a credit note as agreed on your invoice.</li>
              </ul>
            </section>

            {/* 4. Contact */}
            <section className="bg-white p-7 sm:p-9 rounded-[var(--radius-lg)] border border-[#e4e1dc] shadow-sm space-y-4">
              <div className="flex items-center gap-3 text-[#2b0711]">
                <Clock className="w-5 h-5 shrink-0" />
                <h2 className="text-xl sm:text-2xl font-serif font-medium text-[#30241e]">Questions About an Order</h2>
              </div>
              <p>
                Write to <a href={`mailto:${BRAND.email}`} className="font-semibold text-[#2b0711] hover:underline">{BRAND.email}</a> with your order number and our team will reply by email. Phone and WhatsApp support will be added soon.
              </p>
            </section>
          </div>

          {/* Action CTA Block */}
          <div className="mt-14 p-8 sm:p-10 rounded-[var(--radius-lg)] bg-[#2b0711] text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
            <div>
              <h3 className="text-xl sm:text-2xl font-semibold">Ready to order?</h3>
              <p className="mt-2 text-white/80 text-sm max-w-md">
                Use the order form for home, retail, wholesale or export orders, and we will confirm availability, pricing and delivery.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                onClick={() => handleOpenQuoteModal("Full Monarch Flavor spice range")}
                className="px-6 py-3 rounded-full bg-white text-[#2b0711] font-semibold text-sm hover:bg-[#f0eeeb] transition-colors shadow-md"
              >
                Open Order Form
              </button>
              <Link
                href="/contact"
                className="px-6 py-3 rounded-[var(--radius)] border border-white/30 text-white font-semibold text-sm hover:bg-white/10 transition-colors inline-flex items-center gap-1.5"
              >
                <span>Contact Us</span>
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
