"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, BadgeCheck, Boxes, Check, ClipboardCheck, Globe2, Home, Ship, Store, Truck } from "lucide-react";
import { useCart } from "../cart/CartProvider";
import { PAY_METHODS, ROLES, ROLE_ORDER, type Role } from "@/data/shop";
import { BRAND, FORMATS, PILLARS, spiceImg } from "@/data/spices";
import FssaiMark from "@/components/FssaiMark";
import SplitReveal from "@/components/motion/SplitReveal";
import RevealWords from "@/components/motion/RevealWords";
import Rise from "@/components/motion/Rise";
import Sparkles from "@/components/motion/Sparkles";

/* ---------------- Trust strip ---------------- */

const TRUST = [
  { icon: BadgeCheck, title: "FSSAI Registered", copy: BRAND.fssaiLicence ? `Lic. No. ${BRAND.fssaiLicence}` : "Food-safety compliant production", fssai: true },
  { icon: ClipboardCheck, title: "Batch quality checks", copy: "Purity, colour and aroma verified" },
  { icon: Boxes, title: "Three pack formats", copy: "Glass jar, refill pouch and box" },
  { icon: Ship, title: "Retail to export", copy: "Cartons, bulk and private label" },
];

export function TrustStrip() {
  return (
    <section aria-label="Why Monarch Flavor" className="relative z-10 bg-white">
      {/* Gold hairlines frame the band */}
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#2b0711]/50 to-transparent" />
      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#2b0711]/50 to-transparent" />
      <div className="site-container">
        <ul className="grid grid-cols-2 lg:grid-cols-4">
          {TRUST.map(({ icon: Icon, title, copy, fssai }, index) => (
            <li
              key={title}
              className="relative flex min-w-0 flex-col items-center gap-2 px-3 py-4 text-center sm:py-5 lg:flex-row lg:gap-3 lg:px-4 lg:text-left lg:first:pl-0 lg:last:pr-0"
            >
              {/* Fading gold divider between items */}
              {index > 0 && (
                <span aria-hidden="true" className={`absolute left-0 top-1/2 -translate-y-1/2 h-10 w-px bg-gradient-to-b from-transparent via-[#2b0711]/45 to-transparent ${index === 2 ? "hidden lg:block" : ""}`} />
              )}
              {index > 1 && (
                <span aria-hidden="true" className="lg:hidden absolute top-0 left-1/2 -translate-x-1/2 w-2/3 h-px bg-gradient-to-r from-transparent via-[#2b0711]/45 to-transparent" />
              )}

              {/* Medallion: maroon disc with an icon; FSSAI shows its official logo instead */}
              {fssai ? (
                <FssaiMark height={30} className="h-9 sm:h-10" />
              ) : (
                <span className="relative grid place-items-center size-9 shrink-0 rounded-full bg-gradient-to-b from-[#7d0b0b] to-[#3a0b19] text-[#faf8f5] ring-1 ring-[#2b0711]/55 ring-offset-2 ring-offset-white sm:size-10">
                  <Icon size={18} strokeWidth={1.6} aria-hidden="true" />
                </span>
              )}

              <span className="min-w-0">
                <b className="block font-serif text-[17px] font-semibold leading-tight text-[var(--ink)] sm:text-lg">{title}</b>
                <small className="mt-1 block text-xs leading-snug text-[var(--ink-muted)]">{copy}</small>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------------- Packaging ---------------- */

const FORMAT_POINTS: Record<string, string[]> = {
  jar: ["200 g glass jar", "Gold-finish lid", "Label in English with the Hindi spice name"],
  pouch: ["50 g to 1 kg", "Refills the glass jar", "Light and easy to carry"],
  box: ["50 g to 1 kg", "Shelf-ready carton", "Strong shelf presence"],
};

export function PackagingSection() {
  return (
    <section id="packaging" className="section-space bg-[var(--bg-cream)]" aria-labelledby="packaging-heading">
      <div className="site-container">
        <header className="max-w-[720px] mx-auto text-center mb-[var(--header-gap)]">
          <SplitReveal as="h2" id="packaging-heading" className="section-title">Our packaging</SplitReveal>
          <RevealWords className="section-lead mx-auto">Every Monarch Flavor spice is available in a glass jar, a refill pouch and a box, each finished to the same regal standard.</RevealWords>
        </header>

        <div className="flex md:grid md:grid-cols-3 gap-4 sm:gap-6 overflow-x-auto md:overflow-visible snap-x snap-mandatory no-scrollbar -mx-[var(--gutter)] px-[var(--gutter)] md:mx-0 md:px-0 pb-2 md:pb-0">
          {FORMATS.map((format, i) => {
            const featured = format.key === "pouch";
            return (
              <Rise as="article" index={i} key={format.key} className={`group flex flex-col shrink-0 w-[80%] sm:w-[60%] md:w-auto snap-center overflow-hidden rounded-[28px] border transition-[box-shadow,translate] duration-500 hover:-translate-y-1 ${featured ? "bg-[#3a0b19] border-[#3a0b19] text-[#efede9] shadow-[0_30px_60px_-30px_rgba(60,5,15,0.7)]" : "bg-white border-[#e4e0db] hover:shadow-[0_24px_48px_-24px_rgba(70,30,20,0.3)]"}`}>
                <div className={`relative aspect-[4/3] ${featured ? "bg-[radial-gradient(circle_at_50%_45%,rgba(250,248,245,0.35),transparent_65%)]" : "bg-[radial-gradient(circle_at_50%_45%,#f0eeeb,#efede9_70%)]"}`}>
                  <Image src={format.img} alt={`${BRAND.name} ${format.name.toLowerCase()}`} fill sizes="(max-width: 768px) 90vw, 30vw" unoptimized={format.key === "jar"} className="object-contain p-8 drop-shadow-[0_20px_24px_rgba(40,14,8,0.3)] transition-transform duration-700 group-hover:scale-[1.04]" />
                  {featured && <span className="absolute top-4 right-4 px-3 py-1 rounded-full bg-[#faf8f5] text-[#1a040a] text-[10px] font-bold uppercase tracking-[0.14em]">Refill sachets</span>}
                </div>
                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <h3 className={`font-serif text-[28px] leading-tight ${featured ? "text-[#f9f6f2]" : "text-[#1f1a16]"}`}>{format.name}</h3>
                  <p className={`mt-2 text-sm leading-relaxed ${featured ? "text-[#efede9]/75" : "text-[#5d5148]"}`}>{format.blurb}</p>
                  <ul className="mt-4 space-y-2 text-sm">
                    {FORMAT_POINTS[format.key].map(point => (
                      <li key={point} className="flex items-center gap-2.5"><Check size={15} className={featured ? "text-[#faf8f5]" : "text-[#2b0711]"} />{point}</li>
                    ))}
                  </ul>
                  <Link href={`/shop?pack=${format.key}`} className={`mt-auto pt-6 inline-flex items-center gap-2 text-sm font-semibold ${featured ? "text-[#faf8f5]" : "text-[#2b0711]"} hover:gap-3 transition-[gap]`}>
                    Shop {format.name.toLowerCase()}{format.key === "box" ? "es" : "s"} <ArrowRight size={16} />
                  </Link>
                </div>
              </Rise>
            );
          })}
        </div>

      </div>
    </section>
  );
}

/* ---------------- Who we serve ---------------- */

const ROLE_ICON: Record<Role, typeof Home> = { customer: Home, retailer: Store, wholesaler: Truck, exporter: Globe2 };

export function WhoWeServe({ onOpenQuoteModal }: { onOpenQuoteModal: (name?: string) => void }) {
  const { role: currentRole, setRole } = useCart();
  const router = useRouter();
  const [active, setActive] = useState<Role>("customer");
  const buyer = ROLES[active];

  return (
    <section id="who-we-serve" className="relative overflow-hidden section-space text-[#efede9]" style={{ background: "radial-gradient(ellipse at 82% 30%, rgba(250,248,245,0.18), transparent 55%), linear-gradient(150deg, #3a0b19 0%, #24060e 75%, #1a040a 100%)" }} aria-labelledby="buyers-heading">
      <Sparkles tone="dark" density={0.3} />
      <div className="site-container relative z-[1]">
        <header className="max-w-[720px] mx-auto text-center mb-[var(--header-gap)]">
          <SplitReveal as="h2" id="buyers-heading" className="section-title !text-[#f9f6f2]">Who we serve</SplitReveal>
          <RevealWords className="section-lead mx-auto !text-[#faf8f5]">Choose how you buy. Packs, minimums, pricing and payment options adapt to you.</RevealWords>
        </header>

        <div className="grid lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] gap-8 lg:gap-12 items-stretch">
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-2.5" role="tablist" aria-label="Buyer types">
            {ROLE_ORDER.map(option => {
              const Icon = ROLE_ICON[option];
              const selected = active === option;
              return (
                <button
                  key={option}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls="buyer-panel"
                  onClick={() => setActive(option)}
                  className={`flex items-center gap-3.5 text-left border p-4 transition-colors cursor-pointer ${selected ? "bg-[#f9f6f2] border-[#faf8f5]" : "bg-white/5 border-white/12 hover:bg-white/10"}`}
                >
                  <span className={`grid place-items-center shrink-0 w-11 h-11 ${selected ? "bg-[#2b0711] text-white" : "bg-white/10 text-[#faf8f5]"}`}><Icon size={20} strokeWidth={1.7} /></span>
                  <span>
                    <b className={`block text-[15px] font-semibold ${selected ? "text-[#1f1a16]" : "text-[#f9f6f2]"}`}>{ROLES[option].plural}</b>
                    <small className={`block text-[13px] ${selected ? "text-[#75675d]" : "text-[#faf8f5]/75"}`}>{ROLES[option].tagline}</small>
                  </span>
                </button>
              );
            })}
          </div>

          <div id="buyer-panel" role="tabpanel" className="relative border-t lg:border-t-0 lg:border-l border-white/12 pt-8 lg:pt-0 lg:pl-12 grid md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] gap-8 items-center">
            <div key={active} className="animate-fadeInScale">
              <h3 className="font-serif text-[clamp(32px,3.4vw,48px)] leading-tight text-[#f9f6f2]">{buyer.plural}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-[#efede9]/80 max-w-[460px]">{buyer.blurb}</p>
              <ul className="mt-5 space-y-2.5 text-sm">
                {[buyer.packs, buyer.moq, buyer.delivery, buyer.quote ? "Priced by quotation, paid by bank transfer" : buyer.pay.map(method => PAY_METHODS[method].label.split(" (")[0]).join(", ")].map(point => (
                  <li key={point} className="flex items-start gap-2.5"><Check size={16} className="mt-0.5 shrink-0 text-[#faf8f5]" />{point}</li>
                ))}
              </ul>
              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => { setRole(active); router.push("/shop"); }}
                  className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-gradient-to-b from-[#faf8f5] to-[#2b0711] text-[#1a040a] text-sm font-semibold cursor-pointer"
                >
                  {currentRole === active ? "Shop now" : `Shop as ${buyer.name}`} <ArrowRight size={16} />
                </button>
                <button type="button" onClick={() => onOpenQuoteModal("Monarch Flavor Spices")} className="h-11 px-5 rounded-full border border-white/25 text-sm font-semibold hover:bg-white/10 transition-colors cursor-pointer">
                  Bulk order
                </button>
              </div>
            </div>
            <div className="relative">
              <div className="relative aspect-square max-w-[320px] mx-auto">
                <Image key={buyer.image} src={buyer.image} alt="" fill sizes="320px" unoptimized className="object-contain drop-shadow-[0_24px_30px_rgba(0,0,0,0.45)] animate-fadeInScale" />
              </div>
              <div className="mt-4 mx-auto w-fit rounded-2xl bg-white/10 border border-white/15 px-5 py-3 text-center backdrop-blur">
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#faf8f5]">Minimum order</p>
                <p className="text-sm font-semibold">{buyer.moq}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Quality ---------------- */

export function QualitySection() {
  return (
    <section id="quality" className="bg-[var(--bg-paper)] py-14 md:py-20" aria-labelledby="quality-heading">
      <div className="site-container">
        <header className="mb-8">
          <h2 id="quality-heading" className="section-title">Quality and compliance</h2>
          <p className="section-lead">How we track, check and pack our spices.</p>
        </header>

        <ul className="grid gap-x-10 gap-y-6 md:grid-cols-3">
          {PILLARS.map(({ title, copy }) => (
            <li key={title} className="border-t border-[var(--line)] pt-4">
              <h3 className="text-lg font-semibold leading-snug text-[var(--ink)]">{title}</h3>
              <p className="mt-2 max-w-[36ch] text-[15px] leading-relaxed text-[var(--ink-muted)]">{copy}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------------- Partner CTA ---------------- */

export function PartnerCta({ onOpenQuoteModal }: { onOpenQuoteModal: (name?: string) => void }) {
  return (
    <section className="relative overflow-hidden section-space" style={{ background: "linear-gradient(120deg, #eeece9 0%, #faf8f5 55%, #faf8f5 100%)" }} aria-labelledby="partner-heading">
      <div className="site-container">
        <div className="grid md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] items-center gap-6">
          <div>
            <SplitReveal as="h2" id="partner-heading" className="section-title">Partner with us</SplitReveal>
            <RevealWords className="mt-4 max-w-[480px] text-[15px] leading-relaxed text-[#5d4a33]">Tell us what you need, from a few cartons for your shop to private-label supply for export. Our team replies with availability, pricing and next steps.</RevealWords>
            <div className="mt-7 flex flex-wrap gap-3" data-section-reveal>
              <button type="button" onClick={() => onOpenQuoteModal("Monarch Flavor Spices")} className="h-12 px-6 rounded-full bg-[#2b0711] hover:bg-[#1f050c] text-white text-sm font-semibold transition-colors cursor-pointer">Place your order</button>
              <Link href="/shop" className="inline-flex items-center h-12 px-6 rounded-full border border-[#2b0711]/40 text-[#2b0711] text-sm font-semibold hover:bg-white/40 transition-colors">Explore spices</Link>
            </div>
          </div>
          <div className="relative h-[260px] sm:h-[320px]" aria-hidden="true" data-section-reveal>
            <Image src={spiceImg.box("m05", "500g")} alt="" width={260} height={320} className="absolute right-[2%] bottom-0 h-[78%] w-auto object-contain drop-shadow-[0_20px_24px_rgba(70,30,10,0.35)]" />
            <Image src={spiceImg.pouch("m02", "500g")} alt="" width={260} height={340} className="absolute left-[6%] bottom-0 h-[82%] w-auto object-contain -rotate-6 drop-shadow-[0_20px_24px_rgba(70,30,10,0.35)]" />
            <Image src={spiceImg.jar("m01")} alt="" width={300} height={400} unoptimized className="absolute left-1/2 -translate-x-1/2 bottom-0 h-full w-auto object-contain drop-shadow-[0_24px_30px_rgba(70,30,10,0.45)]" />
          </div>
        </div>
      </div>
    </section>
  );
}
