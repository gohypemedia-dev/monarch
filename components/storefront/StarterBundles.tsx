"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { useInView } from "framer-motion";
import { Check, ShoppingBag } from "lucide-react";
import Tilt from "../depth/Tilt";
import { useCart } from "../cart/CartProvider";
import { FORMAT_INFO, ROLES, defaultPack, minQty, packPrice, packWord, type Pack } from "@/data/shop";
import { SPICE_BY_ID, type PackFormat, type Spice } from "@/data/spices";
import { RECIPES } from "@/data/spiceKnowledge";
import styles from "./StarterBundles.module.css";

type Kit = {
  key: string;
  name: string;
  blurb: string;
  spices: string[];
  /** Recipe from data/spiceKnowledge the kit cooks, if any. */
  recipe?: string;
  tone: string;
};

const recipe = (key: string) => RECIPES.find(item => item.key === key);

const KITS: Kit[] = [
  {
    key: "tadka",
    name: "Everyday tadka",
    blurb: recipe("dal-tadka")?.blurb ?? "",
    spices: ["m01", "m02", "m04", "m07", "m11"],
    recipe: "dal-tadka",
    tone: "#e0a21b",
  },
  {
    key: "chai",
    name: "Chai & sweets",
    blurb: recipe("masala-chai")?.blurb ?? "",
    spices: ["w06", "w07", "w08", "m06"],
    recipe: "masala-chai",
    tone: "#6f9f55",
  },
  {
    key: "dabba",
    name: "Masala dabba",
    blurb: "Six staples to fill a round steel masala dabba, from turmeric and chilli to a finishing garam masala.",
    spices: ["m01", "m02", "m03", "m04", "m05", "m07"],
    tone: "#c8692c",
  },
];

const KIT_FORMATS: PackFormat[] = ["jar", "pouch", "box"];
const FORMAT_PLURAL: Record<PackFormat, string> = { jar: "Glass jars", pouch: "Refill pouches", box: "Boxes" };

type Line = { spice: Spice; pack: Pack; qty: number; total: number };

/**
 * "Build your spice box": three starter kits made of catalogue spices. Each
 * kit is priced as the plain sum of its packs for the current buyer role (no
 * bundle discount) and adds every spice to the cart in one go.
 */
export default function StarterBundles({ defaultFormat = "jar" }: { defaultFormat?: PackFormat }) {
  const { role } = useCart();
  const [format, setFormat] = useState<PackFormat>(defaultFormat);
  const customer = role === "customer";

  return (
    <section id="bundles" aria-labelledby="bundles-title" className={`section-space ${styles.section}`}>
      <span aria-hidden="true" className={styles.glow} />
      <div className="site-container relative">
        <header className={styles.header}>
          <div>
            <h2 id="bundles-title" className={`section-title ${styles.title}`}>
              Build your <em>spice box</em>
            </h2>
            <p className={styles.lead}>
              Three ready-made sets of spices from the collection. The price is simply the sum of the packs inside, and every pack can be changed in your cart.
            </p>
          </div>
          {customer && (
            <div className={styles.formatPick}>
              <span className={styles.formatLabel} id="bundles-format">Pack each kit in</span>
              <div className={styles.formats} role="group" aria-labelledby="bundles-format">
                {KIT_FORMATS.map(key => (
                  <button key={key} type="button" aria-pressed={format === key} onClick={() => setFormat(key)} className={styles.format} title={FORMAT_INFO[key].blurb}>
                    {FORMAT_PLURAL[key]}
                  </button>
                ))}
              </div>
            </div>
          )}
        </header>

        <ul className={styles.kits}>
          {KITS.map(kit => (
            <li key={kit.key} className={styles.kitItem}>
              <KitCard kit={kit} format={format} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function KitCard({ kit, format }: { kit: Kit; format: PackFormat }) {
  const cart = useCart();
  const { role, money } = cart;
  const buyer = ROLES[role];
  const customer = role === "customer";
  const stageRef = useRef<HTMLDivElement>(null);
  const inView = useInView(stageRef, { amount: 0.55 });
  const [added, setAdded] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const lines: Line[] = kit.spices
    .map(id => SPICE_BY_ID[id])
    .filter(Boolean)
    .map(spice => {
      const pack = customer ? defaultPack(role, spice, format) : defaultPack(role, spice);
      const qty = minQty(role, pack);
      return { spice, pack, qty, total: packPrice(role, spice, pack) * qty };
    });
  const total = lines.reduce((sum, line) => sum + line.total, 0);
  const cooks = kit.recipe ? recipe(kit.recipe) : undefined;
  const n = lines.length;

  const addKit = () => {
    for (const line of lines) cart.add(line.spice.id, line.pack.id, line.qty, { openDrawer: false });
    cart.open();
    setAdded(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAdded(false), 1800);
  };

  return (
    <article className={styles.kit} style={{ "--tone": kit.tone } as CSSProperties}>
      <div ref={stageRef} className={styles.stageWrap} data-fanned={inView || undefined} style={{ "--spread": `${Math.round((125 / Math.max(1, (n - 1) / 2)))}%` } as CSSProperties}>
        <Tilt max={6} className={styles.tilt}>
          <div className={styles.stage}>
            <span aria-hidden="true" className={styles.stageBg} />
            {lines.map((line, i) => {
              const k = i - (n - 1) / 2;
              return (
                <span
                  key={line.spice.id}
                  className={styles.jar}
                  data-depth
                  style={{ "--depth": `${Math.round(36 - Math.abs(k) * 12)}px`, "--k": k, "--ak": Math.abs(k), zIndex: 10 - Math.round(Math.abs(k) * 2) } as CSSProperties}
                >
                  <Image
                    key={line.pack.img}
                    src={line.pack.img}
                    alt=""
                    width={428}
                    height={720}
                    unoptimized
                    sizes="120px"
                    className={styles.jarImg}
                  />
                </span>
              );
            })}
            <span aria-hidden="true" className={styles.floor} />
          </div>
        </Tilt>
      </div>

      <div className={styles.body}>
        <h3 className={styles.kitName}>{kit.name}</h3>
        <p className={styles.blurb}>{kit.blurb}</p>
        {cooks && (
          <p className={styles.cooks}>
            Cooks <b>{cooks.dish}</b> <span lang="hi">{cooks.hi}</span> · {cooks.time}
          </p>
        )}

        <ul className={styles.lines} aria-label={`What is in the ${kit.name} kit`}>
          {lines.map(line => (
            <li key={line.spice.id} className={styles.line}>
              <span className={styles.dot} style={{ background: line.spice.colors[0] } as CSSProperties} aria-hidden="true" />
              <span className={styles.lineName}>
                <Link href={`/shop/${line.spice.slug}`}>{line.spice.name.replace(/ – .*$/, "")}</Link>
                <small>
                  {line.qty > 1 ? `${line.qty} ${packWord(line.pack, line.qty)} · ` : ""}
                  {line.pack.size} {customer ? line.pack.label.toLowerCase() : `· ${line.pack.label}`}
                </small>
              </span>
              <span className={styles.linePrice}>{money(line.total)}</span>
            </li>
          ))}
        </ul>

        <div className={styles.foot}>
          <div>
            <p className={styles.totalLabel}>{buyer.quote ? "Indicative total" : `${n} items, total`}</p>
            <p className={styles.total}>{money(total)}</p>
          </div>
          <button
            type="button"
            onClick={addKit}
            data-added={added || undefined}
            className={styles.add}
            aria-label={`Add the ${kit.name} kit, ${n} spices, to ${buyer.quote ? "quote" : "cart"}`}
          >
            {added ? <Check size={16} strokeWidth={2.4} aria-hidden="true" /> : <ShoppingBag size={16} strokeWidth={1.9} aria-hidden="true" />}
            <span>{added ? "Kit added" : buyer.quote ? "Add kit to quote" : "Add kit to cart"}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
