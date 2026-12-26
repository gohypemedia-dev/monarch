"use client";

import React from "react";
import { X } from "lucide-react";
import { spiceImg } from "@/data/spices";

interface VideoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function VideoModal({ isOpen, onClose }: VideoModalProps) {
  if (!isOpen) return null;

  return (
    <div data-scroll-modal data-lenis-prevent className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      {/* Click outside to close */}
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative w-full max-w-4xl bg-[#0e2439] rounded-[var(--radius-lg)] overflow-hidden shadow-2xl border border-white/20 z-10">
        {/* Top Header */}
        <div className="px-6 py-4 flex items-center justify-between border-b border-white/10 text-white">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <span className="w-2.5 h-2.5 rounded-full bg-[#902d50] animate-ping" />
            <span>Monarch Flavor · From Source to Shelf</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Video Player */}
        <div className="relative aspect-video w-full bg-black">
          <img
            className="w-full h-full object-cover"
            src={spiceImg.plate("grind")}
            alt="Freshly milled spice, checked for aroma and colour before packing"
          />
        </div>

        {/* Bottom Details */}
        <div className="p-6 bg-[#0a1a29] text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h4 className="text-base font-semibold text-white">
              Source • Clean • Dry • Grind • Test • Pack
            </h4>
            <p className="text-xs text-stone-400 mt-1">
              Every batch is cleaned, dried to the right moisture, milled for aroma and colour, and checked for purity before it is sealed in glass jars, refill pouches and boxes.
            </p>
          </div>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-full bg-[#902d50] text-white text-xs font-semibold hover:bg-[#72213e] shrink-0"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
