"use client";

import { type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { MotionConfig, motion } from "framer-motion";
import { ArrowRight, BadgeCheck, Boxes, Check, ClipboardCheck, Truck } from "lucide-react";
import { BRAND, FORMATS, PILLARS, spiceImg } from "@/data/spices";
import FssaiMark from "@/components/FssaiMark";
import Rise from "@/components/motion/Rise";
import Sparkles from "@/components/motion/Sparkles";
import Parallax from "@/components/depth/Parallax";
import Tilt from "@/components/depth/Tilt";
import quality from "./Quality.module.css";

/* ---------------- Trust strip ---------------- */

const TRUST = [
  { icon: BadgeCheck, title: "FSSAI Registered", copy: BRAND.fssaiLicence ? `Lic. No. ${BRAND.fssaiLicence}` : "Food-safety compliant production", fssai: true },
  { icon: ClipboardCheck, title: "Batch quality checks", copy: "Purity, colour and aroma verified" },
  { icon: Boxes, title: "Three pack formats", copy: "Glass jar, refill pouch and box" },
  { icon: Truck, title: "Pan-India delivery", copy: "Sealed fresh and shipped to your door" },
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
                <span className="relative grid place-items-center size-9 shrink-0 rounded-full bg-gradient-to-b from-[#7d0b0b] to-[#3a0b19] text-[#fdfcfa] ring-1 ring-[#2b0711]/55 ring-offset-2 ring-offset-white sm:size-10">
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

/** Where each pack stands on the stage (left %, height %, depth px, parallax speed px). */
const STAGE: Record<string, { left: string; height: string; depth: string; speed: number; tilt: number }> = {
  jar: { left: "16.6%", height: "70%", depth: "46px", speed: 46, tilt: -4 },
  pouch: { left: "50%", height: "86%", depth: "90px", speed: 84, tilt: 0 },
  box: { left: "83.4%", height: "72%", depth: "46px", speed: 30, tilt: 4 },
};

const depth = (value: string) => ({ "--depth": value }) as CSSProperties;

export function PackagingSection() {
  return (
    <section id="packaging" className="relative overflow-hidden section-space bg-[var(--bg-cream)]" aria-labelledby="packaging-heading">
      <div className="site-container">
        <header className="max-w-[720px] mx-auto text-center mb-[var(--header-gap)]" data-section-reveal>
          <h2 id="packaging-heading" className="section-title">Our packaging</h2>
          <p className="section-lead mx-auto">Every Monarch Flavor spice comes in a glass jar, a refill pouch and a box, each finished to the same regal standard.</p>
        </header>

        {/* The trio on one stage: each pack sits at its own depth and drifts at
            its own speed, and the whole stage turns under the pointer. */}
        <Tilt max={5} perspective={1600} className="relative rounded-[var(--radius-lg)]" glare={false}>
          <div aria-hidden="true" className="relative h-[clamp(300px,42vw,560px)] select-none">
            {/* Backdrop: warm spotlight and a floor line */}
            <div className="absolute inset-0 overflow-hidden rounded-[var(--radius-lg)] shadow-[var(--shadow-card)] ring-1 ring-[#2b0711]/[0.05] bg-[radial-gradient(60%_70%_at_50%_38%,#ffffff_0%,#f4eee6_55%,#ece3d6_100%)]">
              <span className="absolute inset-x-[6%] bottom-[13%] h-px bg-gradient-to-r from-transparent via-[#2b0711]/20 to-transparent" />
              <Parallax speed={-40} className="absolute inset-0">
                <span className="absolute left-1/2 top-[8%] -translate-x-1/2 font-serif text-[clamp(84px,16vw,240px)] font-normal leading-none whitespace-nowrap text-[#2b0711]/[0.045]">Bharat</span>
              </Parallax>
            </div>

            {FORMATS.map(format => {
              const place = STAGE[format.key];
              return (
                <div
                  key={format.key}
                  data-depth
                  style={{ ...depth(place.depth), left: place.left, height: place.height }}
                  className="absolute bottom-[9%] w-[30%] -translate-x-1/2"
                >
                  <Parallax speed={place.speed} rotate={place.tilt} className="relative h-full">
                    <span className="absolute left-1/2 bottom-[2%] h-[7%] w-[62%] -translate-x-1/2 rounded-[50%] bg-[#2a0e06]/30 blur-[14px]" />
                    <Image
                      src={format.img}
                      alt=""
                      fill
                      sizes="(max-width: 768px) 32vw, 26vw"
                      unoptimized={format.key === "jar"}
                      className="object-contain object-bottom drop-shadow-[0_26px_26px_rgba(40,14,8,0.32)]"
                    />
                  </Parallax>
                </div>
              );
            })}

            {/* Spice piles in front of the packs (near plane) */}
            <div data-depth style={depth("80px")} className="absolute -left-[1.5%] bottom-[3%] w-[13%] max-w-[190px]">
              <Parallax speed={60} rotate={8}>
                <Image src={spiceImg.ingredient("m01", "left")} alt="" width={420} height={420} sizes="300px" className="w-full h-auto" />
              </Parallax>
            </div>
            <div data-depth style={depth("80px")} className="absolute -right-[1%] bottom-[3%] w-[14%] max-w-[200px]">
              <Parallax speed={48} rotate={-8}>
                <Image src={spiceImg.ingredient("m02", "right")} alt="" width={420} height={420} sizes="260px" className="w-full h-auto" />
              </Parallax>
            </div>
          </div>
        </Tilt>

        {/* Specs line up under their pack */}
        <div className="relative z-[2] grid md:grid-cols-3 bg-[var(--bg-cream)] border-t border-[var(--line)] md:divide-x divide-[var(--line)]">
          {FORMATS.map((format, i) => (
            <Rise as="article" index={i} key={format.key} className="flex flex-col py-6 md:py-9 md:px-8 lg:px-10 md:first:pl-0 md:last:pr-0 border-b md:border-b-0 border-[var(--line)]">
              <h3 className="font-serif text-[clamp(24px,2.2vw,30px)] leading-tight font-medium text-[var(--ink)]">{format.name}</h3>
              <p className="mt-1 text-sm font-medium text-[var(--gold-deep,#9c6d26)]">{format.sizes}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-[var(--ink-muted)] max-w-[40ch]">{format.blurb}</p>
              <ul className="mt-4 space-y-2 text-sm text-[#4a3f37] hidden md:block">
                {FORMAT_POINTS[format.key].map(point => (
                  <li key={point} className="flex items-center gap-2.5"><Check size={15} aria-hidden="true" className="shrink-0 text-[#2b0711]" />{point}</li>
                ))}
              </ul>
              <Link href={`/shop?pack=${format.key}`} className="group mt-auto pt-4 md:pt-6 inline-flex w-fit items-center gap-2 text-sm font-semibold text-[#2b0711] underline decoration-[#2b0711]/25 underline-offset-[6px] hover:decoration-[#2b0711] transition-colors">
                Shop {format.key === "box" ? "boxes" : format.key === "jar" ? "glass jars" : "refill pouches"}
                <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
              </Link>
            </Rise>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Quality ---------------- */

const EASE = [0.22, 1, 0.36, 1] as const;

const CHECKS = ["Moisture", "Purity", "Colour", "Aroma", "Safety"];

export function QualitySection() {
  const inView = { once: true, margin: "0px 0px -12% 0px" } as const;
  return (
    <section id="quality" className={quality.section} aria-labelledby="quality-heading">
      <MotionConfig reducedMotion="user">
        <div className={`site-container ${quality.grid}`}>
          {/* Media: the batch-check photo, the FSSAI registration and the checklist */}
          <motion.div
            className={quality.media}
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={inView}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <div className={quality.photo}>
              <Image src={spiceImg.plate("quality")} alt="Turmeric on a brass spoon beside black peppercorns" fill sizes="(max-width: 1023px) 92vw, 620px" />
              <span aria-hidden="true" className={quality.photoShade} />
              <div className={quality.badge}>
                <FssaiMark height={24} />
                <p className={quality.badgeText}><strong>Registered</strong><span>{BRAND.city}</span></p>
              </div>
            </div>

            <div className={quality.checklist}>
              <div className={quality.checklistHead}>
                <span className={quality.checklistIcon}><ClipboardCheck size={17} strokeWidth={1.8} aria-hidden="true" /></span>
                <div>
                  <p className={quality.checklistTitle}>Before every batch is packed</p>
                  <p className={quality.checklistSub}>Each batch is checked for</p>
                </div>
              </div>
              <ul className={quality.checks}>
                {CHECKS.map((check, i) => (
                  <motion.li
                    key={check}
                    initial={{ opacity: 0, x: -8 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={inView}
                    transition={{ duration: 0.5, ease: EASE, delay: 0.35 + i * 0.08 }}
                  >
                    {check}
                    <span className={quality.tick}><Check size={12} strokeWidth={2.6} aria-hidden="true" /></span>
                  </motion.li>
                ))}
              </ul>
            </div>
          </motion.div>

          {/* Copy and the three steps */}
          <div>
            <header data-section-reveal>
              <h2 id="quality-heading" className="section-title">Checked batch <em>by batch.</em></h2>
              <p className="section-lead">How we track, check and pack our spices, from supplier to sealed pack.</p>
            </header>

            <ol className={quality.steps}>
              {PILLARS.map(({ title, copy }, i) => (
                <motion.li
                  key={title}
                  className={quality.step}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={inView}
                  transition={{ duration: 0.65, ease: EASE, delay: i * 0.12 }}
                >
                  {i < PILLARS.length - 1 && (
                    <motion.span
                      aria-hidden="true"
                      className={quality.line}
                      initial={{ scaleY: 0 }}
                      whileInView={{ scaleY: 1 }}
                      viewport={inView}
                      transition={{ duration: 0.7, ease: EASE, delay: 0.3 + i * 0.12 }}
                    />
                  )}
                  <span aria-hidden="true" className={quality.marker}>{i + 1}</span>
                  <div className={quality.card}>
                    <h3 className={quality.cardTitle}>{title}</h3>
                    <p className={quality.cardCopy}>{copy}</p>
                  </div>
                </motion.li>
              ))}
            </ol>
          </div>
        </div>
      </MotionConfig>
    </section>
  );
}
