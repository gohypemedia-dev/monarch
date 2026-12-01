"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import QuoteModal from "@/components/QuoteModal";
import AboutHeroBrandStory from "@/components/AboutHeroBrandStory";
import AboutHeroSection from "@/components/AboutHeroSection";
import styles from "./AboutPage.module.css";
import { ABOUT, PILLARS, PROMISE, spiceImg } from "@/data/spices";


const PARTNER_PILLARS = [
  {
    id: "quality",
    label: "Quality",
    title: "Quality First",
    description: PROMISE[0].copy,
    image: spiceImg.plate("quality"),
    alt: "Spices inspected for aroma, colour and texture",
  },
  {
    id: "purity",
    label: "Purity",
    title: "Purity You Can Trust",
    description: PROMISE[1].copy,
    image: spiceImg.plate("clean"),
    alt: "Whole spices sorted and cleaned of impurities",
  },
  {
    id: "freshness",
    label: "Freshness",
    title: "Freshness Preserved",
    description: PROMISE[3].copy,
    image: spiceImg.plate("pack"),
    alt: "Spices packed fresh into jars, refill pouches and boxes",
  },
  {
    id: "everyone",
    label: "Every customer",
    title: "For Every Customer",
    description: PROMISE[4].copy,
    image: spiceImg.plate("source"),
    alt: "Selected, traceable spice raw material at source",
  },
];

const JOURNEY_STAGES = [
  { id: "vision", title: "A simple vision.", label: "Our story", description: ABOUT.story[0], image: spiceImg.plate("dry"), alt: "Spices drying to the right moisture before milling" },
  { id: "quality", title: "Care in every detail.", label: "Quality", description: PILLARS[2].copy, image: spiceImg.plate("test"), alt: "Spice batch checked for purity, colour and safety" },
  { id: "preservation", title: "Freshness, protected.", label: "Packaging", description: PROMISE[3].copy, image: spiceImg.plate("pack"), alt: "Monarch Flavor spices sealed in jars, pouches and boxes" },
  { id: "reach", title: "Home to export.", label: "Who we serve", description: PROMISE[4].copy, image: spiceImg.plate("governance"), alt: "Records and governance from sourcing to dispatch" },
];

export default function AboutUsPage() {
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const [selectedProductForQuote, setSelectedProductForQuote] = useState("Full Monarch Flavor spice range");
  const journeySectionRef = useRef<HTMLElement>(null);

  // IntersectionObserver scroll reveal animation (shared with the home page About section)
  useEffect(() => {
    const section = journeySectionRef.current;
    if (!section || !("IntersectionObserver" in window)) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const animations = new Set<Animation>();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          observer.unobserve(entry.target);
          if (reduced.matches) return;

          const elements = entry.target.querySelectorAll(
            "[data-reveal-line], [data-reveal-card], p, h3, h2, li, a, :scope > svg"
          );
          elements.forEach((element, index) => {
            const isLine = element.hasAttribute("data-reveal-line");
            const isCard = element.hasAttribute("data-reveal-card");
            const isIcon = element.tagName.toLowerCase() === "svg";

            const animation = element.animate(
              [
                {
                  opacity: 0,
                  transform: isIcon
                    ? "translateY(14px) scale(.75) rotate(-12deg)"
                    : `translateY(${isLine ? 50 : (isCard ? 36 : 24)}px)`,
                  filter: "blur(3px)",
                },
                {
                  opacity: 1,
                  transform: "translateY(0) scale(1) rotate(0)",
                  filter: "blur(0px)",
                },
              ],
              {
                duration: isLine ? 1050 : 800,
                delay: Math.min(index * 90, 600),
                easing: "cubic-bezier(.22, 1, .36, 1)",
                fill: "backwards",
              }
            );
            animations.add(animation);
            animation.onfinish = () => animations.delete(animation);
          });
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -32px 0px" }
    );

    section.querySelectorAll("[data-about-reveal]").forEach((el) => observer.observe(el));

    const stop = () => {
      if (reduced.matches) {
        animations.forEach((a) => a.cancel());
        animations.clear();
      }
    };
    reduced.addEventListener("change", stop);

    return () => {
      observer.disconnect();
      animations.forEach((a) => a.cancel());
      reduced.removeEventListener("change", stop);
    };
  }, []);

  const handleOpenQuoteModal = (productName?: string) => {
    setSelectedProductForQuote(productName || "Full Monarch Flavor spice range");
    setIsQuoteModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-neutral-900 selection:bg-[#740707] selection:text-white">
      {/* 3D Floating CSS Keyframes */}
      <style>{`
        @keyframes float3D {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(-6px) rotate(1deg);
          }
        }
        .animate-float {
          animation: float3D 4s ease-in-out infinite;
        }
      `}</style>

      {/* 1. Navbar */}
      <Navbar onOpenQuoteModal={handleOpenQuoteModal} glassEffect />

      <main className="site-sections flex-1">
        {/* ========================================================
            BRAND FOUNDATION STORY: ABOUT MONARCH FLAVOR & THE CREST
            Top of Page: Who we are, our story and the regal crest
            ======================================================== */}
        <AboutHeroBrandStory onOpenQuoteModal={handleOpenQuoteModal} />

        {/* ========================================================
            PAGE HERO & PRODUCT SHOWCASE: ABOUT MONARCH FLAVOR
            Matching Second Screenshot Design
            ======================================================== */}
        <AboutHeroSection onOpenQuoteModal={handleOpenQuoteModal} />

        {/* ========================================================
            THE MONARCH FLAVOR STORY
            Editorial presentation with scroll reveal
            ======================================================== */}
        <section
          ref={journeySectionRef}
          className={styles.journey}
        >
          <div className={styles.journeyInner}>
            <header className={styles.journeyHeading} data-about-reveal>
              <h2>Rooted in Heritage.<br /><span>Defined by Excellence.</span></h2>
              <p>India’s centuries-old spice heritage.<br />Modern standards of quality, hygiene and packaging.</p>
            </header>
            <article className={styles.originFeature} data-about-reveal>
              <div className={styles.originVisual} data-reveal-card>
                <Image src={JOURNEY_STAGES[0].image} alt={JOURNEY_STAGES[0].alt} fill sizes="(max-width: 767px) 100vw, 1200px" />
              </div>
              <div className={styles.originStory}>
                <span className={styles.storyLabel}>{JOURNEY_STAGES[0].label}</span>
                <h3>{JOURNEY_STAGES[0].title}</h3>
                <p>{JOURNEY_STAGES[0].description}</p>
              </div>
            </article>
            {/* ========================================================
                THE MONARCH FLAVOR PROMISE
                Image cards matching second screenshot content
                ======================================================== */}
            <div data-about-reveal className="mt-16 sm:mt-24 pt-2">
              <header className="mb-10 sm:mb-14 text-center">
                <h2 className="font-serif font-bold text-[28px] sm:text-[38px] text-black tracking-tight leading-tight">
                  The Monarch Flavor <span className="text-[#740707]">Promise</span>
                </h2>
              </header>

              <div className={styles.storyGrid}>
                {PARTNER_PILLARS.map((pillar) => (
                  <article key={pillar.id} className={styles.storyCard} data-about-reveal>
                    <div className={styles.storyVisual} data-reveal-card>
                      <Image
                        src={pillar.image}
                        alt={pillar.alt}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 300px"
                      />
                    </div>
                    <div className={styles.storyCopy}>
                      <span className={styles.storyLabel}>{pillar.label}</span>
                      <h3>{pillar.title}</h3>
                      <p>{pillar.description}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

      </main>

      {/* Footer */}
      <Footer onOpenQuoteModal={handleOpenQuoteModal} />

      {/* Quote Modal */}
      <QuoteModal
        isOpen={isQuoteModalOpen}
        onClose={() => setIsQuoteModalOpen(false)}
        initialCommodity={selectedProductForQuote}
      />
    </div>
  );
}
