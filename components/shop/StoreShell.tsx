"use client";

import { useState, type ReactNode } from "react";
import Navbar from "../Navbar";
import Footer from "../Footer";
import QuoteModal from "../QuoteModal";

/** Navbar, footer and the trade-enquiry form shared by the shop pages. */
export default function StoreShell({ children }: { children: ReactNode }) {
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [quoteProduct, setQuoteProduct] = useState("Monarch Flavor Spices");

  const openQuote = (productName?: string) => {
    setQuoteProduct(productName || "Monarch Flavor Spices");
    setQuoteOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f5f0] selection:bg-[#740707] selection:text-white">
      <Navbar onOpenQuoteModal={openQuote} />
      <main className="site-sections flex-1">{children}</main>
      <Footer onOpenQuoteModal={openQuote} />
      <QuoteModal isOpen={quoteOpen} onClose={() => setQuoteOpen(false)} initialCommodity={quoteProduct} />
    </div>
  );
}
