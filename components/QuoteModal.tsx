"use client";

import React, { useState, useRef, useEffect } from "react";
import { X, ArrowUpRight, CheckCircle2, ShieldCheck, ChevronDown } from "lucide-react";
import { BRAND, BUYERS, SPICES } from "@/data/spices";

interface QuoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialCommodity?: string;
}

const COMMODITIES = [
  ...SPICES.map((spice) => `${BRAND.name} ${spice.name}`),
  "Full Monarch Flavor spice range",
];

type BuyerKey = "customer" | "retailer" | "wholesaler" | "exporter";

const PACKS: Record<BuyerKey, string[]> = {
  customer: ["Glass jar (200 g)", "Refill pouch (50 g – 1 kg)", "Box (50 g – 1 kg)"],
  retailer: ["Jar cartons (12 × 200 g)", "Pouch cartons (12 pouches)", "Box cartons (12 boxes)"],
  wholesaler: ["Bulk sacks (5, 10 or 25 kg)", "Master cartons (24 pouches)"],
  exporter: ["Export bulk bags (25 kg)", "Export master cartons (40 × 500 g)", "Private-label retail packs"],
};

const VOLUMES: Record<BuyerKey, string[]> = {
  customer: ["1 – 5 packs", "6 – 20 packs", "More than 20 packs"],
  retailer: ["2 cartons (minimum)", "3 – 10 cartons", "More than 10 cartons"],
  wholesaler: ["50 – 100 kg (minimum 50 kg)", "100 – 500 kg", "More than 500 kg"],
  exporter: ["500 kg – 1 tonne (minimum 500 kg)", "1 – 5 tonnes", "More than 5 tonnes"],
};

export default function QuoteModal({
  isOpen,
  onClose,
  initialCommodity = "",
}: QuoteModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    commodity: initialCommodity || COMMODITIES[0],
    buyer: "customer" as BuyerKey,
    pack: PACKS.customer[0],
    volume: VOLUMES.customer[0],
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [prevCommodity, setPrevCommodity] = useState(initialCommodity);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.max(54, textareaRef.current.scrollHeight)}px`;
    }
  }, [formData.message, isOpen]);

  if (initialCommodity !== prevCommodity) {
    setPrevCommodity(initialCommodity);
    setFormData((prev) => ({
      ...prev,
      commodity: initialCommodity || COMMODITIES[0],
    }));
  }

  if (!isOpen) return null;

  const commodityOptions = COMMODITIES.includes(formData.commodity) ? COMMODITIES : [formData.commodity, ...COMMODITIES];
  const selectClass = "w-full h-11 sm:h-12 pl-4 pr-11 rounded-xl border border-stone-200 bg-[#faf8f5]/70 hover:bg-white hover:border-stone-300 text-xs sm:text-sm font-semibold text-stone-900 focus:bg-white focus:border-[#740707] focus:ring-4 focus:ring-[#740707]/10 outline-none transition-all cursor-pointer appearance-none shadow-2xs";
  const chevronClass = "w-4 h-4 text-stone-400 group-hover:text-stone-600 group-focus-within:text-[#740707] pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 transition-colors";
  const setBuyer = (buyer: BuyerKey) => setFormData({ ...formData, buyer, pack: PACKS[buyer][0], volume: VOLUMES[buyer][0] });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
    }, 500);
  };

  const handleResetAndClose = () => {
    setSubmitted(false);
    onClose();
  };

  return (
    <div data-scroll-modal data-lenis-prevent className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-stone-900/50 backdrop-blur-md transition-all">
      {/* Click outside backdrop */}
      <div className="absolute inset-0" onClick={handleResetAndClose} />

      {/* Modal Dialog Card: Spacious, elegant, premium B2B styling */}
      <div className="relative w-full max-w-2xl min-h-[640px] sm:min-h-[670px] bg-white rounded-2xl overflow-hidden shadow-[0_25px_70px_-15px_rgba(0,0,0,0.35)] border border-stone-200/90 z-10 max-h-[96vh] flex flex-col animate-fadeIn">
        
        {/* Centered Themed Header with Signature Accent */}
        <div className="relative px-6 sm:px-10 py-6 bg-white border-b border-stone-100 flex items-center justify-center shrink-0">
          <h3 className="font-sans text-2xl sm:text-[28px] font-extrabold text-stone-900 tracking-tight leading-snug text-center">
            Order Form &amp; Enquiry
          </h3>


          <button
            onClick={handleResetAndClose}
            className="absolute right-5 sm:right-7 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-stone-100/80 hover:bg-stone-200 text-stone-500 hover:text-stone-900 flex items-center justify-center transition-all cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        {/* Modal Body with spacious padding */}
        <div className="flex-1 px-6 sm:px-10 py-6 sm:py-7 overflow-y-auto no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden flex flex-col justify-between">
          {submitted ? (
            /* Success State */
            <div className="text-center py-12 space-y-6 flex-1 flex flex-col justify-center items-center">
              <div className="w-16 h-16 rounded-full bg-[#faeded] text-[#740707] flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div className="space-y-2 max-w-md">
                <h4 className="text-2xl font-extrabold text-stone-900">
                  Enquiry Received!
                </h4>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                  Thank you, <strong className="text-stone-900">{formData.name || "there"}</strong>. Our team has received your request for{" "}
                  <strong className="text-stone-900">{formData.commodity}</strong> ({formData.pack}, {formData.volume}). We will reply by email with availability, pricing and next steps.
                </p>
              </div>

              <div className="pt-3 flex justify-center">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="px-8 py-3 rounded-full bg-[#740707] hover:bg-[#5e0606] text-white font-bold text-xs sm:text-sm shadow-md transition-colors cursor-pointer"
                >
                  Back to Website
                </button>
              </div>
            </div>
          ) : (
            /* Clean, Wide & Spacious Form */
            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-4.5 flex-1 flex flex-col justify-between">
              <div className="space-y-4 sm:space-y-4.5">
                
                {/* Spice & Buyer Type (2 Columns) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-[0.08em] text-stone-700 mb-1.5">
                      Spice
                    </label>
                    <div className="relative group">
                      <select
                        data-lenis-prevent
                        onWheel={(e) => e.stopPropagation()}
                        value={formData.commodity}
                        onChange={(e) => setFormData({ ...formData, commodity: e.target.value })}
                        className={selectClass}
                      >
                        {commodityOptions.map((v) => (
                          <option key={v} value={v}>
                            {v}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className={chevronClass} />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-[0.08em] text-stone-700 mb-1.5">
                      Buying As
                    </label>
                    <div className="relative group">
                      <select
                        data-lenis-prevent
                        onWheel={(e) => e.stopPropagation()}
                        value={formData.buyer}
                        onChange={(e) => setBuyer(e.target.value as BuyerKey)}
                        className={selectClass}
                      >
                        {BUYERS.map((v) => (
                          <option key={v.key} value={v.key}>
                            {`${v.name} · ${v.moq}`}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className={chevronClass} />
                    </div>
                  </div>
                </div>

                {/* Name & Company (2 Columns) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-[0.08em] text-stone-700 mb-1.5">
                      Your Full Name <span className="text-[#740707] font-bold">*</span>
                    </label>
                    <input
                      required
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. Priya Sharma"
                      className="w-full h-11 sm:h-12 px-4 rounded-xl border border-stone-200 bg-[#faf8f5]/70 hover:bg-white hover:border-stone-300 text-xs sm:text-sm text-stone-900 placeholder:text-stone-400 focus:bg-white focus:border-[#740707] focus:ring-4 focus:ring-[#740707]/10 outline-none transition-all shadow-2xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-[0.08em] text-stone-700 mb-1.5">
                      Company / Shop Name <span className="text-stone-400 font-semibold normal-case tracking-normal">(optional)</span>
                    </label>
                    <input
                      type="text"
                      value={formData.company}
                      onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                      placeholder="e.g. Sharma General Store"
                      className="w-full h-11 sm:h-12 px-4 rounded-xl border border-stone-200 bg-[#faf8f5]/70 hover:bg-white hover:border-stone-300 text-xs sm:text-sm text-stone-900 placeholder:text-stone-400 focus:bg-white focus:border-[#740707] focus:ring-4 focus:ring-[#740707]/10 outline-none transition-all shadow-2xs"
                    />
                  </div>
                </div>

                {/* Work Email & Phone / WhatsApp (2 Columns) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-[0.08em] text-stone-700 mb-1.5">
                      Email <span className="text-[#740707] font-bold">*</span>
                    </label>
                    <input
                      required
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="you@example.com"
                      className="w-full h-11 sm:h-12 px-4 rounded-xl border border-stone-200 bg-[#faf8f5]/70 hover:bg-white hover:border-stone-300 text-xs sm:text-sm text-stone-900 placeholder:text-stone-400 focus:bg-white focus:border-[#740707] focus:ring-4 focus:ring-[#740707]/10 outline-none transition-all shadow-2xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-[0.08em] text-stone-700 mb-1.5">
                      Phone / WhatsApp <span className="text-[#740707] font-bold">*</span>
                    </label>
                    <input
                      required
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="10-digit mobile or +country code"
                      className="w-full h-11 sm:h-12 px-4 rounded-xl border border-stone-200 bg-[#faf8f5]/70 hover:bg-white hover:border-stone-300 text-xs sm:text-sm text-stone-900 placeholder:text-stone-400 focus:bg-white focus:border-[#740707] focus:ring-4 focus:ring-[#740707]/10 outline-none transition-all shadow-2xs"
                    />
                  </div>
                </div>

                {/* Pack Format & Quantity (2 Columns) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-[0.08em] text-stone-700 mb-1.5">
                      Pack Format
                    </label>
                    <div className="relative group">
                      <select
                        data-lenis-prevent
                        onWheel={(e) => e.stopPropagation()}
                        value={formData.pack}
                        onChange={(e) => setFormData({ ...formData, pack: e.target.value })}
                        className={selectClass}
                      >
                        {PACKS[formData.buyer].map((v) => (
                          <option key={v} value={v}>
                            {v}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className={chevronClass} />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-[0.08em] text-stone-700 mb-1.5">
                      Quantity
                    </label>
                    <div className="relative group">
                      <select
                        data-lenis-prevent
                        onWheel={(e) => e.stopPropagation()}
                        value={formData.volume}
                        onChange={(e) => setFormData({ ...formData, volume: e.target.value })}
                        className={selectClass}
                      >
                        {VOLUMES[formData.buyer].map((v) => (
                          <option key={v} value={v}>
                            {v}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className={chevronClass} />
                    </div>
                  </div>
                </div>

                {/* Delivery & Notes */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-[0.08em] text-stone-700 mb-1.5">
                    Delivery City / Country &amp; Notes
                  </label>
                  <textarea
                    ref={textareaRef}
                    rows={2}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="e.g. Delivery to Jaipur, sizes needed, GSTIN for invoice, export destination, private-label artwork..."
                    className="w-full min-h-[56px] py-2.5 px-4 rounded-xl border border-stone-200 bg-[#faf8f5]/70 hover:bg-white hover:border-stone-300 text-xs sm:text-sm text-stone-900 placeholder:text-stone-400 focus:bg-white focus:border-[#740707] focus:ring-4 focus:ring-[#740707]/10 outline-none transition-all resize-none overflow-hidden shadow-2xs"
                  />
                </div>
              </div>

              {/* Bottom Actions Area */}
              <div className="pt-5 sm:pt-6 space-y-3">
                <div className="flex justify-center">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full sm:w-auto min-w-[280px] h-12 px-10 rounded-full bg-gradient-to-r from-[#740707] via-[#941334] to-[#740707] hover:from-[#630606] hover:via-[#740707] hover:to-[#630606] text-white font-bold text-xs sm:text-sm uppercase tracking-wider shadow-md hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer flex items-center justify-center gap-2.5 group disabled:opacity-70"
                  >
                    <span>{isSubmitting ? "Submitting..." : "Send Enquiry"}</span>
                    <ArrowUpRight className="w-4 h-4 stroke-[2.5] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </button>
                </div>

                {/* Trust Reassurance */}
                <div className="flex items-center justify-center gap-1.5 text-[11px] text-stone-400 text-center">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#740707]" />
                  <span>FSSAI Registered · We reply by email with availability and pricing</span>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
