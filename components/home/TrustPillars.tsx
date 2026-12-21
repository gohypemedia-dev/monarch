"use client";

import Image from "next/image";
import { ShieldCheck } from "lucide-react";
import FssaiMark from "@/components/FssaiMark";
import { BRAND, spiceImg, type ProcessPlate } from "@/data/spices";

const TRUST_PILLARS: {
  key: ProcessPlate;
  num: string;
  title: string;
  copy: string;
  alt: string;
}[] = [
  {
    key: "governance",
    num: "01",
    title: "Governance",
    copy: "Clear records for every batch, from our suppliers through to final dispatch.",
    alt: "Monarch Flavor batch governance and sourcing records",
  },
  {
    key: "compliance",
    num: "02",
    title: "Compliance",
    copy: "FSSAI Registered, following strict labelling, hygiene and documentation rules.",
    alt: "Monarch Flavor food safety compliance standards",
  },
  {
    key: "quality",
    num: "03",
    title: "Quality",
    copy: "Every batch checked for moisture, purity, colour, aroma and safety before packing.",
    alt: "Turmeric on a brass spoon beside black peppercorns for batch quality checks",
  },
];

export default function TrustPillars() {
  return (
    <section
      id="trust"
      aria-labelledby="trust-heading"
      className="py-[clamp(56px,7vw,96px)] bg-[#f7f2ea]"
    >
      <div className="site-container">
        <header className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
          <h2 id="trust-heading" className="section-title">
            Trust made <em>visible.</em>
          </h2>
          <p className="section-lead mx-auto">
            {BRAND.compliance}, the {BRAND.tm} trademark, and our three pillars of Governance, Compliance and Quality.
          </p>
        </header>

        {/* FSSAI Registered & Trademark strip */}
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-3.5 px-5 py-3 rounded-full bg-white border border-[#2b0711]/10 shadow-[0_8px_24px_-16px_rgba(43,7,17,0.28)]">
            <FssaiMark height={24} />
            <span className="h-5 w-px bg-[#2b0711]/12" aria-hidden="true" />
            <span className="text-left leading-tight">
              <span className="block text-[13px] font-semibold text-[#241015]">
                {BRAND.compliance}
              </span>
              <span className="block text-[11.5px] text-[#75675d]">
                {BRAND.legalName}
              </span>
            </span>
          </div>

          <div className="inline-flex items-center gap-3 px-5 py-3 rounded-full bg-white border border-[#2b0711]/10 shadow-[0_8px_24px_-16px_rgba(43,7,17,0.28)]">
            <span className="grid place-items-center w-8 h-8 rounded-full bg-[#2b0711] text-[#e3bd78] shrink-0">
              <ShieldCheck size={16} strokeWidth={1.9} aria-hidden="true" />
            </span>
            <span className="text-left leading-tight">
              <span className="block text-[13px] font-semibold text-[#241015]">
                {BRAND.tm}
              </span>
              <span className="block text-[11.5px] text-[#75675d]">
                Protected trademark · {BRAND.city}
              </span>
            </span>
          </div>
        </div>

        {/* Three pillars: Governance, Compliance and Quality */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          {TRUST_PILLARS.map((pillar) => (
            <article
              key={pillar.key}
              className="group overflow-hidden rounded-[14px] bg-white border border-[#2b0711]/[0.07] shadow-[0_12px_30px_-20px_rgba(43,7,17,0.3)] transition-transform duration-500 hover:-translate-y-1"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-[#2b0711]">
                <Image
                  src={spiceImg.plate(pillar.key)}
                  alt={pillar.alt}
                  fill
                  sizes="(max-width: 767px) 92vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#24060e]/65 via-transparent to-transparent"
                />
                <span className="absolute top-3.5 left-3.5 inline-flex items-center justify-center px-2.5 py-1 rounded-full bg-[#24060e]/75 backdrop-blur-sm text-[11px] font-semibold tracking-[0.12em] text-[#e3bd78]">
                  {pillar.num}
                </span>
              </div>
              <div className="p-5 sm:p-6">
                <h3 className="font-serif text-[24px] leading-tight text-[#241015] mb-2">
                  {pillar.title}
                </h3>
                <p className="text-[14px] leading-relaxed text-[#6b5d53]">
                  {pillar.copy}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
