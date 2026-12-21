"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import GuideSelect from "./GuideSelect";
import { spiceMethods, methodProducts, suggestPouches } from "@/data/categoryGuides";
import { categoryEditorial } from "@/data/categoryEditorial";
import { getProductById } from "@/data/commodityData";
import { SPICE_CATEGORIES, spicesInCategory, retailPrice, formatINR, type PackFormat, type SpiceCategoryKey } from "@/data/spices";
import s from "./SpiceGuide.module.css";
import c from "./CategoryGuide.module.css";

export type GuideCategory = SpiceCategoryKey;

const formats: { key: PackFormat; label: string }[] = [
  { key: "pouch", label: "Refill pouch" },
  { key: "box", label: "Box" },
  { key: "jar", label: "Glass jar" },
];
const USES = {
  Powder: "Curries, gravies, marinades and dry masalas",
  Whole: "Tempering, dry roasting, pickles and grinding",
  Blend: "Finishing curries, chaats, snacks and dals",
  Capsule: "Easy-to-carry travel seasoning for fruits, chaats, pasta and snacks",
  Sprinkler: "Instant tabletop seasoning for pizzas, pastas, salads and street food",
} as const;

export default function CategoryGuide({ category, onQuote }: { category: GuideCategory; onQuote: (name?: string) => void }) {
  const content = categoryEditorial[category];
  const spices = spicesInCategory(category);
  const root = useRef<HTMLDivElement>(null);
  const [selection, setSelection] = useState(0);
  const [format, setFormat] = useState<PackFormat>("pouch");
  const [calcChoice, setCalcChoice] = useState(0);
  const [amount, setAmount] = useState("750");
  const numeric = Number(amount);
  const valid = amount.trim() !== "" && Number.isFinite(numeric) && numeric > 0 && numeric <= 10000;
  const selected = spiceMethods[selection];
  const product = getProductById(methodProducts[category][selected.n]);
  const pack = product?.packImg ?? content.pack;
  const packName = product?.name ?? content.packName;
  const rows = spices.map(x => ({ name: `${x.name} (${x.hi})`, description: x.note, detail: `${x.line === "Organic" ? "Organic" : "Regal Heritage"} · ${x.type}`, use: USES[x.type] }));
  const prices = spices.map(x => ({ n: x.name, p: retailPrice(x, format, "200g") }));
  const maxPrice = Math.max(...prices.map(x => x.p));
  const calcSpice = spices[Math.min(calcChoice, spices.length - 1)];
  const plan = valid ? suggestPouches(calcSpice, numeric) : null;
  const result: [string, string, string][] = [
    ["Refill pouches", plan ? plan.label : "—", ""],
    ["Total weight", plan ? plan.grams.toLocaleString("en-IN") : "—", "g"],
    ["Pouch price", plan ? formatINR(plan.cost) : "—", ""],
    ["Per 100 g", plan ? formatINR(plan.per100) : "—", ""],
  ];

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const animations = new Set<Animation>();
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      if (motion.matches) return;
      const animation = entry.target.animate([{ opacity: 0, transform: "translateY(26px)" }, { opacity: 1, transform: "translateY(0)" }], { duration: 750, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" });
      animations.add(animation);
      animation.onfinish = () => animations.delete(animation);
    }), { threshold: .08 });
    element.querySelectorAll(`header, article, .${s.story}, .${s.recipe}, .${s.calculator}, .${s.faq}`).forEach(node => observer.observe(node));
    const cancel = () => { if (motion.matches) { animations.forEach(a => a.cancel()); animations.clear(); } };
    motion.addEventListener("change", cancel);
    return () => { observer.disconnect(); animations.forEach(a => a.cancel()); motion.removeEventListener("change", cancel); };
  }, []);

  return <div ref={root} className={s.guide}>
    <section className={s.section}><header className={s.heading}><h2>{content.title}<br /><em>{content.emphasis}</em></h2><p>{content.intro}</p></header><div className={s.basics}>{content.basics.map(([title, text]) => <article key={title}><h3>{title}</h3><p>{text}</p></article>)}</div><div className={s.story}><div className={s.storyImage}><Image src={content.image} alt={content.imageAlt} fill sizes="(max-width:760px) 100vw, 45vw" /></div><div><h2>{content.storyTitle}<br /><em>{content.storyEmphasis}</em></h2><p>{content.story}</p><p>{content.storyEnd}</p><button type="button" className={s.button} onClick={() => onQuote()}>Find your spice ↗</button></div></div></section>

    <section className={`${s.section} ${s.tinted}`}><header className={s.heading}><h2>Know your spice.<br /><em>Find your favourite.</em></h2><p>{`Every spice in our ${SPICE_CATEGORIES[category].navName.toLowerCase()} collection, with its Hindi name, character and the dishes it suits best.`}</p></header><div className={s.varieties}>{rows.map(row => <article key={row.name}><h3>{row.name}</h3><p>{row.description}</p><dl><dt>Collection & form</dt><dd>{row.detail}</dd><dt>Works well in</dt><dd>{row.use}</dd></dl></article>)}</div></section>

    <section className={`${s.section} ${s.split}`}><header className={s.heading}><h2>Three ways to buy.<br /><em>One regal standard.</em></h2><p>Compare indicative retail prices for a 200 g pack in each format. Refill pouches are the value choice; glass jars are made to stay on your shelf.</p></header><div>
      <div className={s.filters} aria-label="Select pack format">{formats.map(f => <button key={f.key} type="button" aria-pressed={format === f.key} onClick={() => setFormat(f.key)}>{f.label}</button>)}</div>
      <div className={s.chart} aria-live="polite">{prices.map(row => <div key={row.n}><div className={s.chartLabel}><span>{row.n}</span><strong>{formatINR(row.p)}</strong></div><div className={s.track}><span style={{ width: `${row.p / maxPrice * 100}%` }} /></div></div>)}</div>
      <p className={s.note}>Indicative retail prices in India, 200 g pack.</p>
    </div></section>

    <section className={`${s.section} ${s.cooking}`}><header className={s.heading}><h2>Cook with spice.<br /><em>Bring out every note.</em></h2><p>Simple techniques from Indian kitchens. Choose a method, then follow your recipe and the guidance on the pack.</p></header><div className={s.filters} aria-label="Choose cooking method">{spiceMethods.map((method, i) => <button key={method.n} type="button" aria-pressed={selection === i} onClick={() => setSelection(i)}>{method.n}</button>)}</div><div className={s.recipe} aria-live="polite"><div className={s.cookingVisual} key={`${pack}-${selection}`}><Image src={pack} alt={packName} width={400} height={500} sizes="(max-width:760px) 75vw, 25vw" /><p>From our collection: {packName}</p></div><div className={s.cookingDetails} key={selected.n}><h3>{selected.n}</h3><p>{selected.blurb}</p><dl><dt>Spices</dt><dd>{selected.a}</dd><dt>Preparation</dt><dd>{selected.b}</dd></dl></div><ol>{selected.steps.map(step => <li key={step}>{step}</li>)}</ol></div></section>

    <section className={`${s.section} ${s.split}`}><header className={s.heading}><h2>Just the right amount.<br /><em>Simply measured.</em></h2><p>Tell us how much spice you need and we will suggest the refill pouches that cover it, with an indicative retail price.</p></header><form className={s.calculator} onSubmit={e => e.preventDefault()} aria-label={`${SPICE_CATEGORIES[category].navName} pack calculator`}><div className={s.fields}>
      <GuideSelect id={`${category}-choice`} label="Spice" value={calcChoice} onChange={setCalcChoice} options={spices.map(item => item.name)} />
      <label htmlFor={`${category}-amount`}>Quantity needed (g)<input id={`${category}-amount`} type="number" min="1" max="10000" step="any" value={amount} onChange={e => setAmount(e.target.value)} aria-invalid={!valid} aria-describedby={!valid ? `${category}-error` : undefined} /></label></div>{!valid && <p className={s.fieldError} id={`${category}-error`}>Enter an amount greater than 0 and no more than 10,000 g.</p>}<div className={s.resultPanel} aria-live="polite" aria-atomic="true"><div className={`${s.results} ${c.fourResults}`}>{result.map(([label, value, unit]) => <div key={label}><span>{label}</span><strong>{value}{unit && <small> {unit}</small>}</strong></div>)}</div></div><p className={s.note}>Rounded up to the nearest 50 g using our 50 g, 100 g, 200 g, 500 g and 1 kg refill pouches. Indicative retail prices.</p></form></section>

    <section className={`${s.section} ${s.tinted}`}><header className={s.heading}><h2>Store with care.<br /><em>Keep the aroma.</em></h2></header><div className={s.basics}>{content.storage.map(([title, text]) => <article key={title}><h3>{title}</h3><p>{text}</p></article>)}</div></section>
    <section className={`${s.section} ${s.split}`}><header className={s.heading}><h2>A few questions.<br /><em>Clear answers.</em></h2></header><div className={s.faq}>{content.faqs.map(([question, answer]) => <details key={question}><summary>{question}<span aria-hidden="true">+</span></summary><p>{answer}</p></details>)}</div></section>
  </div>;
}
