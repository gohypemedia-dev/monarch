"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Sprout, Check, FlaskConical, Package, ArrowRight } from "lucide-react";
import { BRAND, spiceImg } from "@/data/spices";
import styles from "./AboutHeroSection.module.css";

interface AboutHeroSectionProps {
  onOpenQuoteModal?: (productName?: string) => void;
}

const PRODUCTS = [
  { name: "Ground spices", background: "#e7e4df", image: spiceImg.jar("m01"), description: "Turmeric, red chilli, Kashmiri chilli, coriander and cumin powders, finely milled for colour and aroma.", details: ["Powders", "Jar · Pouch · Box", "Retail & bulk"] },
  { name: "Whole spices", background: "#e7e4e0", image: spiceImg.jar("m06"), description: "Cumin, black pepper, mustard, fenugreek, carom, fennel and coriander seeds for tempering and grinding.", details: ["Whole seeds", "Jar · Pouch · Box", "Retail & bulk"] },
  { name: "Masala blends", background: "#e8e5e0", image: spiceImg.jar("m05"), description: "Garam masala, chaat masala and asafoetida, blended to time-honoured regional recipes.", details: ["Signature blends", "Jar · Pouch · Box", "Retail & bulk"] },
  { name: "Organic spices", background: "#e6efdb", image: spiceImg.jar("w06"), description: "Naturally cultivated turmeric, cumin, pepper, chilli, amchur, cardamom, cinnamon and clove.", details: ["Organic range", "Jar · Pouch · Box", "Retail & bulk"] },
];
const PROCESS_STEPS = [
  { step: "01", title: "Source", image: spiceImg.plate("source"), alt: "Selected, traceable spice raw material", desc: "Selected, traceable raw material.", icon: Sprout },
  { step: "02", title: "Clean & grind", image: spiceImg.plate("clean"), alt: "Spices sorted and cleaned of impurities", desc: "Sorted, dried and milled for aroma and colour.", icon: Check },
  { step: "03", title: "Test", image: spiceImg.plate("test"), alt: "Spice batch checked for purity, colour and safety", desc: "Purity, colour and safety checked.", icon: FlaskConical },
  { step: "04", title: "Pack", image: spiceImg.plate("pack"), alt: "Spices sealed in jars, refill pouches and boxes", desc: "Sealed in jars, pouches and boxes.", icon: Package },
];

export default function AboutHeroSection({ onOpenQuoteModal }: AboutHeroSectionProps) {
  const root = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLElement>(null);
  const [activeProduct, setActiveProduct] = useState(0);
  const showcase = useRef<HTMLDivElement>(null);
  const [connector, setConnector] = useState("");

  useEffect(() => {
    const container = showcase.current;
    if (!container) return;
    const update = () => {
      const box = container.querySelector<HTMLElement>("[data-detail-box]");
      const pack = container.querySelector<HTMLElement>(`[data-product-index="${activeProduct}"] [data-pack-image]`);
      if (!box || !pack) return;
      const bounds = container.getBoundingClientRect();
      const start = box.getBoundingClientRect();
      const end = pack.getBoundingClientRect();
      const x1 = start.left + start.width / 2 - bounds.left;
      const y1 = start.bottom - bounds.top;
      const x2 = end.left + end.width / 2 - bounds.left;
      const y2 = end.top - bounds.top + 8;
      const middle = y1 + (y2 - y1) * .5;
      setConnector(`M ${x1} ${y1} C ${x1} ${middle}, ${x2} ${middle}, ${x2} ${y2}`);
    };
    const observer = new ResizeObserver(update);
    observer.observe(container);
    const box = container.querySelector<HTMLElement>("[data-detail-box]");
    if (box) observer.observe(box);
    update();
    return () => observer.disconnect();
  }, [activeProduct]);
  const approach = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = root.current;
    const section = hero.current;
    if (!element || !section) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const animations = new Set<Animation>();
    let frame = 0;
    let smoothProgress: number | undefined;
    let lastPaint = 0;
    const paint = () => {
      frame = 0;
      const process = approach.current;
      if (process) {
        const steps = Array.from(process.querySelectorAll<HTMLElement>("[data-process-step]"));
        const first = steps[0]?.getBoundingClientRect();
        const last = steps[steps.length - 1]?.getBoundingClientRect();
        if (first && last) {
          process.style.setProperty("--track-length", `${last.top - first.top}px`);
          const progress = Math.max(0, Math.min(1, (window.innerHeight * .52 - first.top - 30) / Math.max(1, last.top - first.top)));
          const now = performance.now();
          const elapsed = lastPaint ? Math.min(64, now - lastPaint) : 16;
          lastPaint = now;
          if (smoothProgress === undefined || motion.matches) smoothProgress = progress;
          else smoothProgress += (progress - smoothProgress) * (1 - Math.exp(-elapsed / 160));
          if (Math.abs(progress - smoothProgress) < .0001) smoothProgress = progress;
          const position = smoothProgress * (steps.length - 1);
          const active = Math.round(position);
          process.style.setProperty("--process-progress", String(motion.matches ? 1 : smoothProgress));
          steps.forEach((step, index) => {
            step.dataset.active = String(motion.matches || index <= active);
            step.setAttribute("aria-current", index === active ? "step" : "false");
          });
          process.querySelectorAll<HTMLElement>("[data-process-image]").forEach((image, index) => {
            const incoming = Math.max(0, Math.min(1, position - index + 1));
            const reveal = incoming * incoming * (3 - 2 * incoming);
            image.style.zIndex = String(index);
            image.style.opacity = motion.matches ? (index === active ? "1" : "0") : "1";
            image.style.visibility = "visible";
            image.style.transform = motion.matches ? "none" : `translateY(${index === 0 ? 0 : (1 - reveal) * 100}%)`;
            image.dataset.visible = String(index === active);
            image.setAttribute("aria-hidden", String(index !== active));
          });
          if (smoothProgress !== progress && !motion.matches) frame = requestAnimationFrame(paint);
        }
      }
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(paint); };
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        if (motion.matches) return;
        const animation = entry.target.animate([
          { opacity: 0, transform: "translateY(36px)" },
          { opacity: 1, transform: "translateY(0)" },
        ], { duration: 950, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" });
        animations.add(animation);
        animation.onfinish = () => animations.delete(animation);
      });
    }, { threshold: .12 });
    element.querySelectorAll("[data-about-enter]").forEach(item => observer.observe(item));
    const reset = () => { animations.forEach(animation => animation.cancel()); animations.clear(); paint(); };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    motion.addEventListener("change", reset);
    paint();
    return () => {
      observer.disconnect();
      animations.forEach(animation => animation.cancel());
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motion.removeEventListener("change", reset);
    };
  }, []);

  return (
    <div ref={root} className={styles.about}>
      <section ref={hero} className={styles.hero} aria-labelledby="about-heading">
        <div className={styles.heading} data-about-enter>
          <h1 id="about-heading">Pure spices<br /><span>Regal standards</span></h1>
          <div className={styles.intro}>
            <p>For every kitchen, every shelf and every shipment</p>
          </div>
        </div>
        <div ref={showcase} className={styles.productShowcase}>
          <svg className={styles.productConnector} aria-hidden="true"><path key={connector} d={connector} pathLength={1} /></svg>
          <div data-detail-box id="about-product-details" className={styles.hoverDetails} aria-live="polite" aria-atomic="true">
            <h2 key={`title-${activeProduct}`} className={styles.detailTitle}>{PRODUCTS[activeProduct].name}</h2>
            <p key={`description-${activeProduct}`} className={styles.detailDescription}>{PRODUCTS[activeProduct].description}</p>
          </div>
          <div className={styles.productRow} role="group" aria-label="Choose a product to view its details">
            {PRODUCTS.map((product, index) => (
              <button key={product.name} data-product-index={index} type="button" className={styles.productChoice}
                aria-pressed={activeProduct === index} aria-controls="about-product-details"
                onPointerEnter={event => { if (event.pointerType === "mouse") setActiveProduct(index); }}
                onFocus={() => setActiveProduct(index)} onClick={() => setActiveProduct(index)}>
                <span data-pack-image className={styles.choiceImage}><Image src={product.image} alt="" fill sizes="(max-width: 600px) 40vw, 22vw" preload={index === 0} /></span>
                <span className={styles.choiceName}>{product.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* ========================================================
            OUR MISSION & OUR VISION
            Directly below the product row showcase
            ======================================================== */}
        <div
          data-about-enter
          className="max-w-[1240px] mx-auto mt-16 sm:mt-24 mb-6 sm:mb-10 text-left"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16">
            {/* Our Mission */}
            <div>
              <h2 className="font-serif font-medium text-2xl sm:text-3xl lg:text-[34px] text-[#2b0711] tracking-tight">
                Our mission
              </h2>
              <div className="w-full h-[2px] bg-[#2b0711] mt-2.5 mb-4" />
              <p className="font-sans text-[15px] sm:text-base lg:text-[17px] text-[#262820] leading-[1.85]">
                To make the timeless richness of Indian spices accessible in every kitchen, from everyday homes to professional kitchens and international markets, with pure, aromatic and naturally coloured spices packed fresh.
              </p>
            </div>

            {/* Our Vision */}
            <div>
              <h2 className="font-serif font-medium text-2xl sm:text-3xl lg:text-[34px] text-[#2b0711] tracking-tight">
                Our vision
              </h2>
              <div className="w-full h-[2px] bg-[#2b0711] mt-2.5 mb-4" />
              <p className="font-sans text-[15px] sm:text-base lg:text-[17px] text-[#262820] leading-[1.85]">
                To combine India’s centuries-old spice heritage with modern standards of quality, hygiene and packaging, so that each meal carries the authentic taste of Bharat, wherever {BRAND.name} is served.
              </p>
            </div>
          </div>
        </div>
      </section>
      <section id="about-source" className={styles.foundation}>
        <div ref={approach} className={styles.approach}>
          <header className={styles.approachHeader}>
            <h2>From source<br /><span className={styles.approachAccent}>to shelf.</span></h2>
            <div className={styles.processGallery}>
              {PROCESS_STEPS.map((step, index) => (
                <figure key={step.step} data-process-image data-visible={index === 0} aria-hidden={index !== 0} className={styles.processImage}>
                  <div className={styles.processPhoto} role="img" aria-label={step.alt} style={{ backgroundImage: `url(${step.image})`, backgroundSize: "cover", backgroundPosition: "center" }} />
                </figure>
              ))}
            </div>
          </header>
          <ol className={styles.processSteps}>
            {PROCESS_STEPS.map(step => {
              const Icon = step.icon;
              return (
                <li key={step.step} data-process-step className={styles.processStep}>
                  <div className={styles.stepMarker}><Icon size={21} aria-hidden="true" /></div>
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                  <div className={styles.mobileProcessImage}><div className={styles.processPhoto} role="img" aria-label={step.alt} style={{ backgroundImage: `url(${step.image})`, backgroundSize: "cover", backgroundPosition: "center" }} /></div>
                </li>
              );
            })}
          </ol>
        </div>
        <div className={styles.content}>
          <div className={styles.quoteStrip}>
            <div>
              <h2>Stock the taste of Bharat.</h2>
              <p>From a few cartons for your shop to private-label supply for export.</p>
            </div>
            <button type="button" onClick={() => onOpenQuoteModal?.("Full Monarch Flavor spice range")}>
              Place your order <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
